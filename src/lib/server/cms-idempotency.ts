import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { cmsMutationResults } from "../../db/schema";

type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json | undefined };
type CmsTransaction = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0];
type MutationResult = { id: string; lockVersion: number };
export type ProjectLifecycleAction = "publish" | "archive" | "reopen" | "trash" | "restore" | "visibility";
type CmsOperation =
  | "draft.create"
  | "draft.update"
  | "project.create"
  | "project.update"
  | `project.${ProjectLifecycleAction}`
  | "media.authorize"
  | "media.finalize"
  | "media.attach"
  | "media.replace";
type MutationIdentity = { key: unknown; operation: CmsOperation; actorRef: string; input: Json };

const replayWindowMs = 24 * 60 * 60 * 1000;
const futureSkewMs = 5 * 60 * 1000;
const keyFormat = /^([0-9]{13})\.[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const secretFormat = /^[0-9a-f]{64}$/i;

export function isWithinCmsReplayWindow(issuedMs: number, serverMs: number): boolean {
  const age = serverMs - issuedMs;
  return age >= -futureSkewMs && age < replayWindowMs;
}

export class CmsIdempotencyError extends Error {
  constructor(readonly code: "INVALID_INPUT" | "CONFLICT") {
    super(code);
  }
}

function canonicalJson(value: Json): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  return `{${entries.flatMap(([key, item]) => item === undefined ? [] : [
    `${JSON.stringify(key)}:${canonicalJson(item)}`,
  ]).join(",")}}`;
}

function cmsKeys() {
  const active = process.env.CMS_IDEMPOTENCY_HMAC_KEY;
  const secondary = process.env.CMS_IDEMPOTENCY_HMAC_VERIFY_KEY;
  if (!active || active.length !== 64 || !secretFormat.test(active) ||
    (secondary !== undefined && (secondary.length !== 64 || !secretFormat.test(secondary)))) {
    throw new Error("CMS idempotency configuration unavailable");
  }
  return secondary ? [active, secondary] : [active];
}

function fingerprint(secret: string, identity: MutationIdentity, digest: string) {
  const { operation, actorRef, input } = identity;
  return createHmac("sha256", Buffer.from(secret, "hex"))
    .update(canonicalJson(["cms-mutation-v1", operation, actorRef, digest, input]))
    .digest("hex");
}

/** The caller must authorize the current request and validate its input before entering here. */
export async function runCmsMutation(
  db: NodePgDatabase, identity: MutationIdentity, mutate: (tx: CmsTransaction) => Promise<MutationResult>,
): Promise<MutationResult> {
  const key = typeof identity.key === "string" ? keyFormat.exec(identity.key) : null;
  if (!key || key[0] !== identity.key) throw new CmsIdempotencyError("INVALID_INPUT");
  const issuedMs = Number(key[1]);
  const keyDigest = createHash("sha256").update(key[0]).digest("hex");
  const keys = cmsKeys();
  return db.transaction(async (tx) => {
    // Collisions of the advisory lock only serialize unrelated keys; the PK still scopes results.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${identity.operation + ":" + keyDigest}, 0))`);
    const { rows: [clock] } = await tx.execute<{ now_ms: string }>(
      sql`select floor(extract(epoch from clock_timestamp()) * 1000)::text as now_ms`,
    );
    if (!isWithinCmsReplayWindow(issuedMs, Number(clock.now_ms))) throw new CmsIdempotencyError("INVALID_INPUT");

    const [existing] = await tx.select().from(cmsMutationResults).where(and(
      eq(cmsMutationResults.operation, identity.operation), eq(cmsMutationResults.keyDigest, keyDigest),
    ));
    if (existing) {
      const stored = Buffer.from(existing.fingerprint, "hex");
      if (existing.actorRef !== identity.actorRef ||
        !keys.some((secret) => timingSafeEqual(stored, Buffer.from(fingerprint(secret, identity, keyDigest), "hex")))) {
        throw new CmsIdempotencyError("CONFLICT");
      }
      return { id: existing.resultId, lockVersion: existing.resultVersion };
    }

    const result = await mutate(tx);
    await tx.insert(cmsMutationResults).values({
      operation: identity.operation, keyDigest, actorRef: identity.actorRef,
      fingerprint: fingerprint(keys[0], identity, keyDigest), resultId: result.id,
      resultVersion: result.lockVersion, issuedAt: new Date(issuedMs),
    });
    return result;
  }, { isolationLevel: "read committed" });
}
