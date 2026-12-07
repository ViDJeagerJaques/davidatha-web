import { eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { websiteSettings } from "../../db/schema.ts";
import { recordSecurityAudit } from "./audit-log.ts";

export const FEATURE_FLAGS_SETTING_KEY = "feature_flags";

/**
 * Allowlisted toggleable non-security features (SEC-05 / FR-132).
 * Core authentication, TOTP, rate limiting, and account security cannot be disabled.
 */
export const TOGGLEABLE_FEATURES = [
  "public_projects",
  "public_now",
  "public_guestbook",
  "public_compiler",
  "public_search",
] as const;

export type ToggleableFeature = (typeof TOGGLEABLE_FEATURES)[number];
export type FeatureFlagsState = Record<ToggleableFeature, boolean>;

export const DEFAULT_FEATURE_FLAGS: Readonly<FeatureFlagsState> = {
  public_projects: true,
  public_now: true,
  public_guestbook: false,
  public_compiler: false,
  public_search: false,
};

export function isToggleableFeature(key: string): key is ToggleableFeature {
  return (TOGGLEABLE_FEATURES as readonly string[]).includes(key);
}

export async function getFeatureFlags(db: NodePgDatabase): Promise<FeatureFlagsState> {
  const [row] = await db
    .select({ value: websiteSettings.value })
    .from(websiteSettings)
    .where(eq(websiteSettings.settingKey, FEATURE_FLAGS_SETTING_KEY))
    .limit(1);

  const stored = row?.value ?? {};
  const result: FeatureFlagsState = { ...DEFAULT_FEATURE_FLAGS };
  for (const key of TOGGLEABLE_FEATURES) {
    if (typeof stored[key] === "boolean") {
      result[key] = stored[key];
    }
  }
  return result;
}

/** Server-side enforcement helper for feature-gated operations (FR-132 / AC-132). */
export async function requireFeatureEnabled(
  db: NodePgDatabase,
  feature: ToggleableFeature,
): Promise<{ ok: true } | { ok: false; code: "FEATURE_DISABLED" | "FEATURE_UNAVAILABLE"; status: 503 }> {
  try {
    const flags = await getFeatureFlags(db);
    if (!flags[feature]) {
      return { ok: false, code: "FEATURE_DISABLED", status: 503 };
    }
    return { ok: true };
  } catch {
    return { ok: false, code: "FEATURE_UNAVAILABLE", status: 503 };
  }
}

export async function saveFeatureFlags(params: {
  db: NodePgDatabase;
  actorUserId: string;
  requestId: string;
  patch: Record<string, unknown>;
}): Promise<{ ok: true; flags: FeatureFlagsState } | { ok: false; code: "INVALID_INPUT" | "SETTINGS_UNAVAILABLE"; status: 400 | 503 }> {
  const entries = Object.entries(params.patch);
  if (entries.length === 0) {
    return { ok: false, code: "INVALID_INPUT", status: 400 };
  }
  for (const [key, value] of entries) {
    if (!isToggleableFeature(key) || typeof value !== "boolean") {
      return { ok: false, code: "INVALID_INPUT", status: 400 };
    }
  }

  const patchPayload: Partial<FeatureFlagsState> = {};
  for (const [key, value] of entries) {
    if (isToggleableFeature(key) && typeof value === "boolean") {
      patchPayload[key] = value;
    }
  }
  const initialPayload: FeatureFlagsState = { ...DEFAULT_FEATURE_FLAGS, ...patchPayload };

  try {
    const nextFlags = await params.db.transaction(async (tx) => {
      const now = new Date();
      const [row] = await tx
        .insert(websiteSettings)
        .values({
          settingKey: FEATURE_FLAGS_SETTING_KEY,
          value: initialPayload,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: websiteSettings.settingKey,
          set: {
            value: sql`COALESCE(${websiteSettings.value}, '{}'::jsonb) || ${JSON.stringify(patchPayload)}::jsonb`,
            updatedAt: now,
          },
        })
        .returning({ value: websiteSettings.value });

      await recordSecurityAudit(tx, {
        actorRef: params.actorUserId,
        action: "settings.feature_flags_update",
        targetRef: FEATURE_FLAGS_SETTING_KEY,
        requestId: params.requestId,
        outcome: "success",
        metadata: { updatedKeys: entries.map(([k]) => k) },
      });

      const stored = row?.value ?? {};
      const normalized: FeatureFlagsState = { ...DEFAULT_FEATURE_FLAGS };
      for (const key of TOGGLEABLE_FEATURES) {
        if (typeof stored[key] === "boolean") {
          normalized[key] = stored[key];
        }
      }
      return normalized;
    });

    return { ok: true, flags: nextFlags };
  } catch {
    return { ok: false, code: "SETTINGS_UNAVAILABLE", status: 503 };
  }
}
