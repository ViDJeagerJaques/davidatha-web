import { authEnvironment, type AuthConfig } from "./auth-policy.ts";
import {
  databaseIdentityQuery,
  validateDatabaseIdentity,
  validateDatabaseUrl,
} from "./environment.ts";

export type ProdAuthOperatorConfig = {
  authConfig: AuthConfig;
  connectionString: string;
  appOrigin: string;
};

export type DbClientLike = {
  query: <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<{ rows: T[] }>;
};

const databaseIdentityWithoutOtherDbQuery = databaseIdentityQuery.replace(
  "has_database_privilege(current_user, $1, 'CONNECT') as cross_connect",
  "false as cross_connect",
);

function isUndefinedDatabaseError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: unknown }).code === "3D000",
  );
}

export function validateProdAuthOperatorEnv(
  env: Readonly<Record<string, string | undefined>>,
  options: { isTTY: boolean },
): ProdAuthOperatorConfig {
  if (!options.isTTY) {
    throw new Error("Interactive TTY terminal is required");
  }
  if (env.VERCEL_ENV) {
    throw new Error("Deployment environment is not allowed");
  }
  if (env.APP_ENV !== "production") {
    throw new Error("APP_ENV must be production");
  }
  if (env.PRODUCTION_ISOLATION_VERIFIED !== "true") {
    throw new Error("Production resources are not verified");
  }

  const appOrigin = env.APP_ORIGIN?.trim() ?? "";
  if (appOrigin !== "https://davidatha.my.id") {
    throw new Error("APP_ORIGIN must be https://davidatha.my.id");
  }

  const authConfig = authEnvironment(env);
  if (authConfig.environment !== "production" || authConfig.origin !== "https://davidatha.my.id") {
    throw new Error("Production auth origin mismatch");
  }

  const connectionString = validateDatabaseUrl(env.DATABASE_OPERATOR_URL, "production", "operator");
  return { authConfig, connectionString, appOrigin };
}

export async function verifyProdOperatorIdentity(client: DbClientLike): Promise<void> {
  let identity: { rows: Record<string, unknown>[] };
  try {
    identity = await client.query(databaseIdentityQuery, ["davidatha_dev"]);
  } catch (error) {
    if (!isUndefinedDatabaseError(error)) {
      throw error;
    }
    identity = await client.query(databaseIdentityWithoutOtherDbQuery);
  }
  validateDatabaseIdentity(identity.rows[0] as never, "production", "operator");
}

export async function assertNoExistingAdmin(client: DbClientLike): Promise<void> {
  const existing = await client.query<{ id: string }>('select id from "user" limit 1');
  if (existing.rows.length > 0) {
    throw new Error("Administrator already exists");
  }
}

export function validateOperatorPasswordInput(password: string, confirmation: string): void {
  if (!password || password.length < 12) {
    throw new Error("Administrator password must be at least 12 characters");
  }
  if (password !== confirmation) {
    throw new Error("Confirmation mismatch");
  }
}

export async function ensureDistributionHoldActive(client: DbClientLike): Promise<{ active: true }> {
  const current = await client.query<{ value: { active?: unknown } | null }>(
    `select value from website_settings where setting_key = 'distribution_hold' limit 1`,
  );

  if (current.rows.length === 0) {
    await client.query(
      `insert into website_settings (setting_key, value) values ('distribution_hold', '{"active":true}'::jsonb)`,
    );
  } else if (current.rows[0]?.value?.active !== true) {
    await client.query(
      `update website_settings set value = '{"active":true}'::jsonb, updated_at = now() where setting_key = 'distribution_hold'`,
    );
  }

  const verified = await client.query<{ value: { active?: unknown } | null }>(
    `select value from website_settings where setting_key = 'distribution_hold' limit 1`,
  );
  if (verified.rows.length === 0 || verified.rows[0]?.value?.active !== true) {
    throw new Error("Failed to verify distribution_hold = true");
  }

  return { active: true };
}
