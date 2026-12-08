import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client, escapeIdentifier } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { validateDatabaseUrl } from "../../src/lib/server/environment";
import { readPublicProject } from "../../src/lib/server/cms-lifecycle";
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
    await expect(owner.query("update content_items set kind='profile' where id=$1", [id]))
      .rejects.toMatchObject({ code: "23514", constraint: "content_items_supported_kind" });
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
      await owner.query("alter table content_items add constraint content_items_supported_kind check (kind in ('project', 'profile'))");
      const { rows: [profile] } = await owner.query<{ id: string }>("insert into content_items(kind) values ('profile') returning id");
      await expect(project(owner, profile.id)).rejects.toMatchObject({ code: "23503", constraint: "projects_matching_root_fk" });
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
      "lock_version", "publication_status", "published_at", "slug", "title", "trashed_at", "updated_at", "visibility",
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
