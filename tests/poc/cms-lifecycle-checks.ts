import { randomUUID } from "node:crypto";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { escapeIdentifier, type Client } from "pg";
import { expect } from "vitest";
import type { AuthConfig } from "../../src/lib/server/auth-policy";
import { createDraft, updateDraft } from "../../src/lib/server/cms-draft";
import { mutateProjectLifecycle, previewProject, readPublicProject } from "../../src/lib/server/cms-lifecycle";
import type { Visibility } from "../../src/lib/server/content-policy";
import { cmsKey } from "./cms-key";

type Fixture = {
  db: NodePgDatabase;
  concurrent: NodePgDatabase;
  owner: Client;
  config: AuthConfig;
  request: (cookie?: string, origin?: string) => Request;
  fullCookie: string;
  actorId: string;
  runtimeRole: string;
};

export async function verifyProjectLifecycle(fixture: Fixture) {
  const { db, concurrent, owner, config, request, fullCookie, actorId, runtimeRole } = fixture;
  const admin = request(fullCookie);
  const slug = "lifecycle-fixture";
  const category = randomUUID();
  await owner.query("insert into categories(id,name,domain) values($1,'Lifecycle','portfolio')", [category]);
  const created = await createDraft(admin, db, config, { kind: "project", domainFields: { slug, categoryIds: [category] }, idempotencyKey: cmsKey() });
  if (!created.ok) throw new Error("Expected saved Draft");
  const { id } = created;
  const confirm = (action: string, lockVersion: number, visibility: Visibility) => ({ id, action, lockVersion, visibility, confirmed: true });
  const run = (action: string, lockVersion: number, extra: Record<string, unknown> = {}, currentDb = db) =>
    mutateProjectLifecycle(admin, currentDb, config, { id, action, lockVersion, idempotencyKey: cmsKey(), ...extra });
  const publicStatus = async (channel = "direct" as const) => (await readPublicProject(db, slug, channel)).status;

  expect(await publicStatus()).toBe(404);
  const preview = await previewProject(admin, db, config, id);
  expect(preview.status).toBe(200);
  expect(preview.headers.get("cache-control")).toContain("no-store");
  expect(await preview.json()).toMatchObject({ lockVersion: 0, publicationStatus: "draft", visibility: "private" });
  const denied = await previewProject(request(), db, config, id);
  expect(denied.status).toBe(401);
  expect(denied.headers.get("cache-control")).toContain("no-store");
  expect(await mutateProjectLifecycle(request(), db, config, { id, action: "trash", lockVersion: 0 }))
    .toEqual({ ok: false, code: "UNAUTHENTICATED" });
  expect(await mutateProjectLifecycle(request(fullCookie, "https://untrusted.invalid"), db, config, { id, action: "trash", lockVersion: 0 }))
    .toEqual({ ok: false, code: "INVALID_ORIGIN" });
  expect(await run("archive", 0)).toEqual({ ok: false, code: "INVALID_INPUT" });
  expect(await run("publish", 0)).toEqual({ ok: false, code: "FORBIDDEN" });
  expect(await run("publish", 0, { confirmation: confirm("publish", 0, "private") }))
    .toEqual({ ok: false, code: "INVALID_INPUT" });
  expect(await updateDraft(admin, db, config, { id, lockVersion: 0, patch: { publicationStatus: "published" } }))
    .toEqual({ ok: false, code: "INVALID_INPUT" });
  expect(await updateDraft(admin, db, config, { id, lockVersion: 0, idempotencyKey: cmsKey(), patch: {
    title: "Project", summary: "Public summary", contribution: "Author contribution",
  } })).toEqual({ ok: true, id, lockVersion: 1 });
  expect(await run("visibility", 1, { visibility: "public" })).toEqual({ ok: true, id, lockVersion: 2 });
  expect(await publicStatus()).toBe(404);
  for (const invalid of [
    confirm("publish", 0, "public"),
    confirm("publish", 2, "private"),
    confirm("visibility", 2, "public"),
    { ...confirm("publish", 2, "public"), id: randomUUID() },
    { ...confirm("publish", 2, "public"), confirmed: false },
  ]) {
    expect(await run("publish", 2, { confirmation: invalid })).toEqual({ ok: false, code: "FORBIDDEN" });
  }
  const publish = { confirmation: confirm("publish", 2, "public"), idempotencyKey: cmsKey() };
  expect(await run("publish", 2, publish)).toEqual({ ok: true, id, lockVersion: 3 });
  expect(await run("publish", 2, publish, concurrent)).toEqual({ ok: true, id, lockVersion: 3 });
  const published = await readPublicProject(db, slug, "discovery");
  expect(published.status).toBe(200);
  expect(published.headers.get("cache-control")).toContain("no-store");
  expect(await published.json()).toEqual({
    kind: "project", slug, title: "Project", summary: "Public summary", publishedAt: expect.any(String),
  });
  expect(await publicStatus()).toBe(200);
  expect((await readPublicProject(db, id, "direct")).status).toBe(404);
  expect((await owner.query(`
    select actor_ref, target_ref, metadata from audit_logs
    where action='cms.lifecycle' and target_ref=$1 and metadata->>'operation'='publish'`, [id])).rows).toEqual([{
    actor_ref: actorId, target_ref: id, metadata: expect.objectContaining({
      operation: "publish", sourceVersion: 2, resultVersion: 3, toVisibility: "public",
      distributionConfirmed: true, confirmedAt: expect.any(String),
    }),
  }]);

  expect(await run("visibility", 3, { visibility: "unlisted" })).toEqual({ ok: true, id, lockVersion: 4 });
  expect(await publicStatus()).toBe(200);
  for (const channel of ["discovery", "rss", "sitemap", "search", "graph", "statistics"] as const) {
    expect((await readPublicProject(db, slug, channel)).status).toBe(404);
  }
  expect(await run("visibility", 4, { visibility: "private" })).toEqual({ ok: true, id, lockVersion: 5 });
  expect(await publicStatus()).toBe(404);
  expect(await run("visibility", 5, { visibility: "public" })).toEqual({ ok: false, code: "FORBIDDEN" });
  const widen = { visibility: "public", confirmation: confirm("visibility", 5, "public") };
  const results = await Promise.all([run("visibility", 5, widen), run("visibility", 5, widen, concurrent)]);
  expect(results).toContainEqual({ ok: true, id, lockVersion: 6 });
  expect(results).toContainEqual({ ok: false, code: "CONFLICT" });
  expect(await publicStatus()).toBe(200);

  const role = escapeIdentifier(runtimeRole);
  const archiveKey = { idempotencyKey: cmsKey() };
  await owner.query(`REVOKE INSERT ON audit_logs FROM ${role}`);
  try {
    expect(await run("archive", 6, archiveKey)).toEqual({ ok: false, code: "UPSTREAM_UNAVAILABLE" });
    expect(await publicStatus()).toBe(200);
    expect((await owner.query("select lock_version from content_items where id=$1", [id])).rows)
      .toEqual([{ lock_version: 6 }]);
  } finally {
    await owner.query(`GRANT INSERT ON audit_logs TO ${role}`);
  }
  expect(await run("archive", 6, archiveKey)).toEqual({ ok: true, id, lockVersion: 7 });
  expect(await publicStatus()).toBe(404);
  expect(await run("reopen", 7)).toEqual({ ok: true, id, lockVersion: 8 });
  expect(await run("trash", 8)).toEqual({ ok: true, id, lockVersion: 9 });
  expect(await publicStatus()).toBe(404);
  expect((await previewProject(admin, db, config, id)).status).toBe(404);
  expect((await owner.query("select trashed_at from content_items where id=$1", [id])).rows[0].trashed_at).toBeInstanceOf(Date);
  expect((await owner.query("select id from projects where id=$1", [id])).rowCount).toBe(1);
  expect((await owner.query("select category_id from content_categories where content_id=$1", [id])).rows)
    .toEqual([{ category_id: category }]);
  await owner.query("update categories set domain='campus' where id=$1", [category]);
  expect(await run("restore", 9)).toEqual({ ok: false, code: "INVALID_INPUT" });
  expect(await publicStatus()).toBe(404);
  await owner.query("update categories set domain='portfolio' where id=$1", [category]);
  expect(await run("restore", 9)).toEqual({ ok: true, id, lockVersion: 10 });
  expect((await owner.query("select publication_status, visibility, trashed_at, published_at from content_items where id=$1", [id])).rows)
    .toEqual([{ publication_status: "draft", visibility: "public", trashed_at: null, published_at: null }]);
  expect(await publicStatus()).toBe(404);
  expect(await run("publish", 10, { confirmation: confirm("publish", 2, "public") })).toEqual({ ok: false, code: "FORBIDDEN" });
  const oldConfirmation = confirm("publish", 10, "public");
  const edit = { id, lockVersion: 10, patch: { summary: "Material change" }, idempotencyKey: cmsKey() };
  expect(await updateDraft(admin, db, config, edit))
    .toEqual({ ok: true, id, lockVersion: 11 });
  expect(await updateDraft(admin, concurrent, config, edit)).toEqual({ ok: true, id, lockVersion: 11 });
  expect(await updateDraft(admin, db, config, { ...edit, idempotencyKey: cmsKey() })).toEqual({ ok: false, code: "CONFLICT" });
  expect(await run("publish", 11, { confirmation: oldConfirmation })).toEqual({ ok: false, code: "FORBIDDEN" });
  expect(await publicStatus()).toBe(404);
  expect(await run("publish", 11, { confirmation: confirm("publish", 11, "public") }))
    .toEqual({ ok: true, id, lockVersion: 12 });
}
