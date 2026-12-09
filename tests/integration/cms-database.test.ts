import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { readPublicProject } from "../../src/lib/server/cms-lifecycle";
import type { CmsTransaction } from "../../src/lib/server/cms-draft";
import { isWithinCmsReplayWindow, runCmsMutation } from "../../src/lib/server/cms-idempotency";
import { contentItems, projects } from "../../src/db/schema";
import { cmsKey } from "../poc/cms-key";
import { disposablePostgres } from "../poc/postgres";

vi.mock("server-only", () => ({}));

const pgBin = process.env.TASK010_PG_BIN;
const disposableCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!pgBin && !disposableCI)("TASK-016 PostgreSQL root/subtype constraints", () => {
  let cluster: Awaited<ReturnType<typeof disposablePostgres>> | undefined;
  let owner: Client;
  let runtime: Client;
  let concurrent: Client;
  let runtimeRole: string;

  beforeAll(async () => {
    if (pgBin) {
      cluster = await disposablePostgres(pgBin);
      const fixture = await cluster.provision("test");
      owner = fixture.owner;
      runtime = fixture.login();
      concurrent = fixture.login();
      runtimeRole = fixture.runtime;
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      const grants = await readFile("scripts/cms-runtime-grants.sql", "utf8");
      await owner.query(grants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
      const projectGrants = await readFile("scripts/project-runtime-grants.sql", "utf8");
      await owner.query(projectGrants.replaceAll(':"runtime_role"', escapeIdentifier(runtimeRole)));
    } else {
      if (process.env.VERCEL_ENV) throw new Error("Cloud targets disabled");
      for (const key of ["APP_ENV", "DATABASE_URL", "DATABASE_RUNTIME_URL"]) delete process.env[key];
      process.loadEnvFile(".env.test.local");
      expect(process.env.APP_ENV).toBe("test");
      owner = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_URL, "test") });
      const connectionString = validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, "test", "runtime");
      runtime = new Client({ connectionString });
      concurrent = new Client({ connectionString });
      runtimeRole = "davidatha_test_runtime";
      await owner.connect();
    }
    await Promise.all([runtime.connect(), concurrent.connect()]);
    await Promise.all([owner, runtime, concurrent].map((client) => client.query("SET statement_timeout = '8s'")));
  }, 60_000);

  afterAll(async () => {
    await Promise.allSettled([owner, runtime, concurrent].filter(Boolean).map((client) => client.end()));
    await cluster?.close();
  });

  async function runtimeRoot(client: Client, slug: string | null = null): Promise<string> {
    const { rows: [root] } = await client.query<{ id: string }>(
      "insert into content_items (kind, slug) values ('project', $1) returning id", [slug],
    );
    return root.id;
  }

  async function project(client: Client, id: string) {
    await client.query("insert into projects(id) values ($1)", [id]);
  }

  async function writeFixtureProject(tx: CmsTransaction, slug: string) {
    // PostgreSQL defaults fill the other root fields under the narrow INSERT grant.
    const { rows: [root] } = await tx.execute<{ id: string }>(
      sql`insert into ${contentItems}(kind, slug) values ('project', ${slug}) returning id`,
    );
    await tx.insert(projects).values({ id: root.id });
    return { id: root.id, lockVersion: 0 };
  }

  it("deduplicates concurrent writes, a lost response, and a fresh instance with the same key", async () => {
    const active = randomBytes(32).toString("hex");
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_KEY", active);
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_VERIFY_KEY", undefined);
    try {
      const slug = randomUUID();
      const identity = { operation: "draft.create" as const, key: cmsKey(), actorRef: "synthetic-admin", input: { slug, title: null } };
      const write = (tx: CmsTransaction) => writeFixtureProject(tx, slug);
      // Discard the first response, then retry with a different connection and object field order.
      await runCmsMutation(drizzle(runtime), identity, write);
      const reused = { ...identity, input: { title: null, slug } };
      const [a, b] = await Promise.all([
        runCmsMutation(drizzle(runtime), reused, write), runCmsMutation(drizzle(concurrent), identity, write),
      ]);
      expect(a).toEqual(b);
      expect((await owner.query("select id from content_items where slug=$1", [slug])).rows).toEqual([{ id: a.id }]);
      vi.resetModules();
      const restarted = await import("../../src/lib/server/cms-idempotency");
      vi.stubEnv("CMS_IDEMPOTENCY_HMAC_KEY", randomBytes(32).toString("hex"));
      vi.stubEnv("CMS_IDEMPOTENCY_HMAC_VERIFY_KEY", active);
      expect(await restarted.runCmsMutation(drizzle(concurrent), reused, write)).toEqual(a);
      vi.stubEnv("CMS_IDEMPOTENCY_HMAC_VERIFY_KEY", undefined);
      await expect(restarted.runCmsMutation(drizzle(concurrent), reused, write)).rejects.toMatchObject({ code: "CONFLICT" });
      vi.stubEnv("CMS_IDEMPOTENCY_HMAC_KEY", active);
      await expect(runCmsMutation(drizzle(runtime), { ...identity, actorRef: "other-actor" }, write)).rejects.toMatchObject({ code: "CONFLICT" });
      await expect(runCmsMutation(drizzle(runtime), { ...identity, input: { slug: "other-target" } }, write)).rejects.toMatchObject({ code: "CONFLICT" });
      expect(await runCmsMutation(drizzle(runtime), { ...identity, operation: "draft.update" }, async () => ({ id: a.id, lockVersion: 1 })))
        .toEqual({ id: a.id, lockVersion: 1 });

      const secondSlug = randomUUID();
      const race = { ...identity, key: cmsKey(), input: { slug: secondSlug } };
      const secondWrite = (tx: CmsTransaction) => writeFixtureProject(tx, secondSlug);
      const duplicates = await Promise.all([
        runCmsMutation(drizzle(runtime), race, secondWrite), runCmsMutation(drizzle(concurrent), race, secondWrite),
      ]);
      expect(duplicates[0]).toEqual(duplicates[1]);
      expect((await owner.query("select id from content_items where slug=$1", [secondSlug])).rowCount).toBe(1);
    } finally { vi.unstubAllEnvs(); }
  });

  it("rolls back an incomplete mutation and rejects expired keys even after cleanup", async () => {
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_KEY", randomBytes(32).toString("hex"));
    vi.stubEnv("CMS_IDEMPOTENCY_HMAC_VERIFY_KEY", undefined);
    try {
      const slug = randomUUID();
      const key = cmsKey();
      const identity = { key, operation: "draft.create" as const, actorRef: "synthetic-admin", input: { slug } };
      const noRetry = async () => { throw new Error("Mutation must not run"); };
      await expect(runCmsMutation(drizzle(runtime), identity, async (tx) => {
        const { rows: [root] } = await tx.execute<{ id: string }>(
          sql`insert into ${contentItems}(kind, slug) values ('project', ${slug}) returning id`,
        );
        return { id: root.id, lockVersion: 0 }; // Deferred FK aborts the commit and the ledger insert.
      })).rejects.toMatchObject({ cause: { code: "23503", constraint: "content_items_project_required_fk" } });
      expect((await owner.query("select id from content_items where slug=$1", [slug])).rowCount).toBe(0);
      expect((await owner.query("select result_id from cms_mutation_results where key_digest=$1", [
        createHash("sha256").update(key).digest("hex"),
      ])).rowCount).toBe(0);
      const result = await runCmsMutation(drizzle(runtime), identity, (tx) => writeFixtureProject(tx, slug));
      expect(result.lockVersion).toBe(0);
      const now = Date.now();
      expect(isWithinCmsReplayWindow(now - 86_399_999, now)).toBe(true);
      expect(isWithinCmsReplayWindow(now - 86_400_000, now)).toBe(false);
      expect(isWithinCmsReplayWindow(now + 300_000, now)).toBe(true);
      expect(isWithinCmsReplayWindow(now + 300_001, now)).toBe(false);
      const expired = cmsKey(now - 31 * 86_400_000);
      const digest = createHash("sha256").update(expired).digest("hex");
      await owner.query(`insert into cms_mutation_results
        (operation,key_digest,actor_ref,fingerprint,result_id,result_version,issued_at,created_at)
        values ('draft.create',$1,'synthetic-admin',$1,$2,0,now()-interval '31 days',now()-interval '31 days')`, [digest, result.id]);
      await expect(runCmsMutation(drizzle(runtime), { ...identity, key: expired }, noRetry)).rejects.toMatchObject({ code: "INVALID_INPUT" });
      await owner.query("delete from cms_mutation_results where key_digest=$1", [digest]);
      for (const invalid of [expired, cmsKey(now + 360_000), `${key}\n`, "invalid"]) {
        await expect(runCmsMutation(drizzle(runtime), { ...identity, key: invalid }, noRetry)).rejects.toMatchObject({ code: "INVALID_INPUT" });
      }
      for (const sql of [
        "delete from cms_mutation_results where false", "update cms_mutation_results set result_version=1 where false",
        "truncate cms_mutation_results", "alter table cms_mutation_results disable trigger all",
      ]) await expect(runtime.query(sql)).rejects.toMatchObject({ code: "42501" });
    } finally { vi.unstubAllEnvs(); }
  });

  it("requires a subtype at commit and persists an incomplete Draft with defaults", async () => {
    await runtime.query("BEGIN");
    const incompleteRoot = await runtimeRoot(runtime);
    await expect(runtime.query("COMMIT")).rejects.toMatchObject({ code: "23503", constraint: "content_items_project_required_fk" });
    expect((await owner.query("select id from content_items where id=$1", [incompleteRoot])).rowCount).toBe(0);
    await runtime.query("BEGIN");
    const completePair = await runtimeRoot(runtime);
    await project(runtime, completePair);
    await runtime.query("COMMIT");
    expect((await owner.query(
      "select publication_status, visibility, lock_version, title, summary, contribution from content_items join projects using (id) where id=$1",
      [completePair],
    )).rows[0]).toEqual({ publication_status: "draft", visibility: "private", lock_version: 0, title: null, summary: null, contribution: null });
  });

  it("rejects orphan and duplicate subtypes and rolls back a subtype failure", async () => {
    await expect(project(runtime, randomUUID())).rejects.toMatchObject({ code: "23503", constraint: "projects_matching_root_fk" });
    await runtime.query("BEGIN");
    const id = await runtimeRoot(runtime);
    await project(runtime, id);
    await expect(project(runtime, id)).rejects.toMatchObject({ code: "23505" });
    await runtime.query("ROLLBACK");
    expect((await owner.query("select id from content_items where id=$1", [id])).rowCount).toBe(0);
  });

  it("enforces kind, identity and subtype stability on UPDATE and DELETE", async () => {
    await owner.query("BEGIN");
    const id = await runtimeRoot(owner);
    await project(owner, id);
    await owner.query("COMMIT");
    await expect(owner.query("update content_items set kind='unsupported_kind' where id=$1", [id]))
      .rejects.toMatchObject({ code: "23514", constraint: "content_items_supported_kind" });
    await expect(owner.query("update content_items set kind='profile' where id=$1", [id]))
      .rejects.toMatchObject({ code: "23001", constraint: "projects_matching_root_fk" });
    await expect(owner.query("update content_items set id=$2 where id=$1", [id, randomUUID()]))
      .rejects.toMatchObject({ code: "23001", constraint: "projects_matching_root_fk" });
    await expect(owner.query("update projects set id=$2 where id=$1", [id, randomUUID()]))
      .rejects.toMatchObject({ code: "23503", constraint: "projects_matching_root_fk" });
    await expect(owner.query("delete from content_items where id=$1", [id]))
      .rejects.toMatchObject({ code: "23001", constraint: "projects_matching_root_fk" });
    await owner.query("BEGIN");
    const newId = await runtimeRoot(owner);
    await owner.query("update projects set id=$2 where id=$1", [id, newId]);
    await expect(owner.query("COMMIT")).rejects.toMatchObject({ code: "23503", constraint: "content_items_project_required_fk" });
    expect((await owner.query("select id from projects where id=$1", [id])).rowCount).toBe(1);
    expect((await owner.query("select id from content_items where id=$1", [newId])).rowCount).toBe(0);
    await owner.query("BEGIN");
    await owner.query("delete from projects where id=$1", [id]);
    await expect(owner.query("COMMIT")).rejects.toMatchObject({ code: "23503", constraint: "content_items_project_required_fk" });
    // The owner may remove a pair within one transaction; there is no runtime delete path for it.
    await owner.query("BEGIN");
    await owner.query("delete from projects where id=$1", [id]);
    await owner.query("delete from content_items where id=$1", [id]);
    await owner.query("COMMIT");
    expect((await owner.query("select id from projects where id=$1", [id])).rowCount).toBe(0);
  });

  it("still rejects a wrong subtype when another kind is admitted in a disposable transaction", async () => {
    await owner.query("BEGIN");
    try {
      await owner.query("alter table content_items drop constraint content_items_supported_kind");
      await owner.query("alter table content_items add constraint content_items_supported_kind check (kind in ('project', 'profile', 'now_activity', 'faq_item'))");
      const { rows: [extra] } = await owner.query<{ id: string }>("insert into content_items(kind) values ('faq_item') returning id");
      await expect(project(owner, extra.id)).rejects.toMatchObject({ code: "23503", constraint: "projects_matching_root_fk" });
    } finally {
      await owner.query("ROLLBACK");
    }
  });

  it("keeps one valid pair when two transactions contend for the same scoped slug", async () => {
    const slug = randomUUID();
    await Promise.all([runtime.query("BEGIN"), concurrent.query("BEGIN")]);
    try {
      const winner = await runtimeRoot(runtime, slug);
      await project(runtime, winner);
      const rejected = expect(runtimeRoot(concurrent, slug)).rejects.toMatchObject({ code: "23505", constraint: "content_items_kind_slug_unique" });
      await runtime.query("COMMIT");
      await rejected;
      await concurrent.query("ROLLBACK");
      expect((await owner.query(
        "select content_items.id, projects.id as subtype from content_items left join projects using (id) where slug=$1", [slug],
      )).rows).toEqual([{ id: winner, subtype: winner }]);
    } finally {
      await Promise.all([runtime.query("ROLLBACK"), concurrent.query("ROLLBACK")]);
    }
  });

  it("cannot complete one root/subtype pair across two transactions", async () => {
    await Promise.all([runtime.query("BEGIN"), concurrent.query("BEGIN")]);
    try {
      const id = await runtimeRoot(runtime);
      const secondWrite = expect(project(concurrent, id)).rejects.toMatchObject({
        code: "23503", constraint: "projects_matching_root_fk",
      });
      await expect(runtime.query("COMMIT")).rejects.toMatchObject({
        code: "23503", constraint: "content_items_project_required_fk",
      });
      await secondWrite;
      expect((await owner.query("select id from content_items where id=$1", [id])).rowCount).toBe(0);
    } finally {
      await Promise.all([runtime.query("ROLLBACK"), concurrent.query("ROLLBACK")]);
    }
  });

  it("opens only eligible Project rows for each public channel", async () => {
    const slug = randomUUID();
    const visibilityValues = ["public", "unlisted", "private"] as const;
    const statuses = ["draft", "published", "archived", "trash", "scheduled"] as const;
    await owner.query("BEGIN");
    try {
      const id = await runtimeRoot(owner, slug);
      await project(owner, id);
      await owner.query("update projects set summary='Project excerpt', contribution='Contribution' where id=$1", [id]);
      const reader = drizzle(owner);
      for (const status of statuses) {
        for (const visibility of visibilityValues) {
          await owner.query(`update content_items set title='Visible title', publication_status=$2, visibility=$3,
            published_at=now(), trashed_at=now(), scheduled_at=now() where id=$1`, [id, status, visibility]);
          const direct = await readPublicProject(reader, slug, "direct");
          const discovery = await readPublicProject(reader, slug, "search");
          expect(direct.status, `${status}/${visibility} direct`).toBe(status === "published" && visibility !== "private" ? 200 : 404);
          expect(discovery.status, `${status}/${visibility} search`).toBe(status === "published" && visibility === "public" ? 200 : 404);
          expect(direct.headers.get("cache-control")).toContain("no-store");
        }
      }
    } finally {
      await owner.query("ROLLBACK");
    }
  });

  it("restricts runtime to approved DML and rejects dangling taxonomy relations", async () => {
    expect((await runtime.query("select current_user as role")).rows[0]).toEqual({ role: runtimeRole });
    expect((await runtime.query("select has_parameter_privilege(current_user, 'session_replication_role', 'SET') as bypass")).rows[0]).toEqual({ bypass: false });
    expect((await runtime.query(`
      select array_agg(column_name::text order by column_name) as writable
      from information_schema.columns
      where table_schema='public' and table_name='content_items'
        and has_column_privilege(current_user, 'public.content_items', column_name::text, 'UPDATE')
    `)).rows[0].writable).toEqual([
      "body", "lock_version", "publication_status", "published_at", "slug", "title", "trashed_at", "updated_at", "visibility",
    ]);
    for (const statement of [
      "create table public.cms_privilege_probe(id int)",
      "create temporary table cms_privilege_probe(id int)",
      "truncate public.projects",
      "alter table public.projects disable trigger all",
      "update public.content_items set kind='project' where false",
      "update public.content_items set id=gen_random_uuid() where false",
      "insert into public.content_items(kind, visibility) values ('project','public')",
      "delete from public.projects where false",
    ]) {
      await expect(runtime.query(statement)).rejects.toMatchObject({ code: "42501" });
    }
    await runtime.query("BEGIN");
    try {
      const id = await runtimeRoot(runtime);
      await project(runtime, id);
      await expect(runtime.query(
        "insert into content_tags(content_id, tag_id) values ($1,$2)", [id, randomUUID()],
      )).rejects.toMatchObject({ code: "23503" });
    } finally {
      await runtime.query("ROLLBACK");
    }
  });
});
