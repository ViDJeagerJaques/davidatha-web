import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  databaseIdentityQuery,
  validateDatabaseIdentity,
  validateDatabaseUrl,
  validateEnvironment,
} from "./environment.ts";

export type JournalEntry = {
  idx: number;
  version?: string;
  when: number;
  tag: string;
  breakpoints?: boolean;
};

export type ProductionMigrationPreflightConfig = {
  connectionString: string;
  entries: JournalEntry[];
  migrationHashes: Array<{ tag: string; hash: string; when: number }>;
};

export type DbClientLike = {
  query: <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<{ rows: T[] }>;
};

export const PRODUCTION_GRANT_FILES = [
  "scripts/cms-runtime-grants.sql",
  "scripts/media-runtime-grants.sql",
  "scripts/profile-runtime-grants.sql",
  "scripts/project-runtime-grants.sql",
] as const;

export function buildProductionAuthAndBaselineGrantsSql(
  runtimeRole = "davidatha_prod_runtime",
  operatorRole = "davidatha_prod_operator",
): string {
  if (!/^[a-z0-9_]+$/.test(runtimeRole) || !/^[a-z0-9_]+$/.test(operatorRole)) {
    throw new Error("Invalid production role identifier");
  }
  return [
    `GRANT USAGE ON SCHEMA public TO "${operatorRole}", "${runtimeRole}";`,
    `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.categories, public.tags TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT ON "user", account TO "${operatorRole}";`,
    `GRANT UPDATE (two_factor_enabled, updated_at) ON "user" TO "${operatorRole}", "${runtimeRole}";`,
    `GRANT SELECT ON "user", account TO "${runtimeRole}";`,
    `GRANT UPDATE (password, updated_at) ON account TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT, DELETE ON session TO "${runtimeRole}";`,
    `GRANT UPDATE (second_factor_at) ON session TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT, UPDATE, DELETE ON verification TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT, UPDATE ON two_factor TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT ON audit_logs TO "${runtimeRole}";`,
    `GRANT SELECT, INSERT, UPDATE ON website_settings TO "${runtimeRole}";`,
    `GRANT SELECT, DELETE ON session, verification, two_factor TO "${operatorRole}";`,
    `GRANT INSERT ON auth_recovery_event TO "${operatorRole}";`,
  ].join("\n");
}

export function validateMigrationJournal(
  journalRaw: string,
  readMigrationSql: (tag: string) => string = (tag) => readFileSync(`./drizzle/${tag}.sql`, "utf8"),
): { entries: JournalEntry[]; migrationHashes: Array<{ tag: string; hash: string; when: number }> } {
  let parsed: { entries?: unknown };
  try {
    parsed = JSON.parse(journalRaw) as { entries?: unknown };
  } catch {
    throw new Error("Invalid migration journal JSON");
  }

  const entries = parsed?.entries;
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error("Invalid migration journal entries");
  }

  const migrationHashes: Array<{ tag: string; hash: string; when: number }> = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index] as JournalEntry;
    if (
      !entry ||
      entry.idx !== index ||
      typeof entry.tag !== "string" ||
      !/^[a-z0-9_]+$/.test(entry.tag) ||
      typeof entry.when !== "number" ||
      !Number.isFinite(entry.when) ||
      (index > 0 && entry.when <= (entries[index - 1] as JournalEntry).when)
    ) {
      throw new Error("Invalid migration journal sequence or tag");
    }
    const sqlText = readMigrationSql(entry.tag);
    if (!sqlText || !sqlText.trim()) {
      throw new Error(`Empty or missing migration SQL for ${entry.tag}`);
    }
    const hash = createHash("sha256").update(sqlText).digest("hex");
    migrationHashes.push({ tag: entry.tag, hash, when: entry.when });
  }

  return { entries: entries as JournalEntry[], migrationHashes };
}

export function validateProductionMigrationEnv(
  env: Readonly<Record<string, string | undefined>>,
  readJournal: () => string = () => readFileSync("./drizzle/meta/_journal.json", "utf8"),
  readMigrationSql?: (tag: string) => string,
): ProductionMigrationPreflightConfig {
  if (env.VERCEL_ENV !== "production") {
    throw new Error("VERCEL_ENV must be production for production migration");
  }
  const environment = validateEnvironment(env.APP_ENV, env.VERCEL_ENV, {
    productionResourcesVerified: env.PRODUCTION_ISOLATION_VERIFIED === "true",
  });
  if (environment !== "production") {
    throw new Error("APP_ENV must resolve to verified production");
  }

  const connectionString = validateDatabaseUrl(env.DATABASE_URL, "production", "migration");
  const { entries, migrationHashes } = validateMigrationJournal(readJournal(), readMigrationSql);

  return { connectionString, entries, migrationHashes };
}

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

export async function runProductionPreflightChecks(
  client: DbClientLike,
  expectedEntriesCount: number,
): Promise<void> {
  let identity: { rows: Record<string, unknown>[] };
  try {
    identity = await client.query(databaseIdentityQuery, ["davidatha_dev"]);
  } catch (error) {
    if (!isUndefinedDatabaseError(error)) {
      throw error;
    }
    identity = await client.query(databaseIdentityWithoutOtherDbQuery);
  }
  validateDatabaseIdentity(identity.rows[0] as never, "production", "migration");

  const ledgerCheck = await client.query<{ present: boolean }>(
    "select to_regclass('drizzle.__drizzle_migrations') is not null as present",
  );
  if (ledgerCheck.rows[0]?.present) {
    const applied = await client.query<{ count: number }>(
      "select count(*)::int as count from drizzle.__drizzle_migrations",
    );
    if ((applied.rows[0]?.count ?? 0) > 0) {
      throw new Error("Production target is not empty: drizzle.__drizzle_migrations already contains rows");
    }
  }

  const existingTables = await client.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public' order by tablename",
  );
  if (existingTables.rows.length > 0) {
    throw new Error(
      `Production target is not empty: found ${existingTables.rows.length} existing public tables`,
    );
  }
  if (expectedEntriesCount <= 0) {
    throw new Error("Expected migration count must be positive");
  }
}

export async function applyProductionGrants(
  client: DbClientLike,
  readGrantFile: (path: string) => string = (path) => readFileSync(path, "utf8"),
): Promise<void> {
  await client.query(buildProductionAuthAndBaselineGrantsSql("davidatha_prod_runtime", "davidatha_prod_operator"));
  for (const file of PRODUCTION_GRANT_FILES) {
    const sqlText = readGrantFile(file).replaceAll(':"runtime_role"', '"davidatha_prod_runtime"');
    await client.query(sqlText);
  }
}

export async function verifyProductionPostMigration(
  client: DbClientLike,
  expectedMigrationCount: number,
): Promise<{
  publicTables: string[];
  migrationCount: number;
  runtimePrivilegesVerified: boolean;
  operatorPrivilegesVerified: boolean;
}> {
  const tablesRes = await client.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public' order by tablename",
  );
  const publicTables = tablesRes.rows.map((r) => r.tablename);
  if (publicTables.length === 0) {
    throw new Error("Post-migration check failed: no public tables found");
  }

  const ledgerRes = await client.query<{ count: number }>(
    "select count(*)::int as count from drizzle.__drizzle_migrations",
  );
  const migrationCount = ledgerRes.rows[0]?.count ?? 0;
  if (migrationCount !== expectedMigrationCount) {
    throw new Error(`Post-migration ledger count mismatch: expected ${expectedMigrationCount}, got ${migrationCount}`);
  }

  const roleCheck = await client.query<{
    runtime_usage: boolean;
    runtime_schema_create: boolean;
    runtime_db_create: boolean;
    runtime_db_temp: boolean;
    runtime_cat_rw: boolean;
    runtime_excessive: boolean;
    runtime_owns_tables: boolean;
    operator_usage: boolean;
    operator_schema_create: boolean;
    operator_auth_ok: boolean;
  }>(
    `select
      has_schema_privilege('davidatha_prod_runtime', 'public', 'USAGE') as runtime_usage,
      has_schema_privilege('davidatha_prod_runtime', 'public', 'CREATE') as runtime_schema_create,
      has_database_privilege('davidatha_prod_runtime', current_database(), 'CREATE') as runtime_db_create,
      has_database_privilege('davidatha_prod_runtime', current_database(), 'TEMPORARY') as runtime_db_temp,
      (select bool_and(has_table_privilege('davidatha_prod_runtime', t.name, p.name))
       from unnest(array['public.categories','public.tags']) as t(name)
       cross join unnest(array['SELECT','INSERT','UPDATE','DELETE']) as p(name)) as runtime_cat_rw,
      (select bool_or(has_table_privilege('davidatha_prod_runtime', t.name, p.name))
       from unnest(array['public.categories','public.tags','public.content_items','public.media_assets']) as t(name)
       cross join unnest(array['TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) as p(name)) as runtime_excessive,
      exists(select 1 from pg_tables where schemaname = 'public' and tableowner = 'davidatha_prod_runtime') as runtime_owns_tables,
      has_schema_privilege('davidatha_prod_operator', 'public', 'USAGE') as operator_usage,
      has_schema_privilege('davidatha_prod_operator', 'public', 'CREATE') as operator_schema_create,
      (
        has_table_privilege('davidatha_prod_operator', 'public.user', 'SELECT,INSERT') and
        has_table_privilege('davidatha_prod_operator', 'public.account', 'SELECT,INSERT') and
        has_table_privilege('davidatha_prod_operator', 'public.auth_recovery_event', 'INSERT')
      ) as operator_auth_ok`,
  );

  const row = roleCheck.rows[0];
  const runtimePrivilegesVerified = Boolean(
    row &&
      row.runtime_usage &&
      !row.runtime_schema_create &&
      !row.runtime_db_create &&
      !row.runtime_db_temp &&
      row.runtime_cat_rw &&
      !row.runtime_excessive &&
      !row.runtime_owns_tables,
  );
  const operatorPrivilegesVerified = Boolean(
    row && row.operator_usage && !row.operator_schema_create && row.operator_auth_ok,
  );

  if (!runtimePrivilegesVerified) {
    throw new Error("Post-migration verification failed: davidatha_prod_runtime privileges invalid");
  }
  if (!operatorPrivilegesVerified) {
    throw new Error("Post-migration verification failed: davidatha_prod_operator privileges invalid");
  }

  return {
    publicTables,
    migrationCount,
    runtimePrivilegesVerified,
    operatorPrivilegesVerified,
  };
}
