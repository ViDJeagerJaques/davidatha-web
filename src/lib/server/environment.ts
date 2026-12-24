export type LocalEnvironment = "development" | "test";
export type AppEnvironment = LocalEnvironment | "production";
export type RuntimeEnvironment = AppEnvironment | "preview-readonly";
type DatabasePurpose = "migration" | "runtime" | "operator";

export type ValidateEnvironmentOptions = {
  productionResourcesVerified?: boolean;
};

function isProductionVerified(options?: ValidateEnvironmentOptions): boolean {
  if (typeof options?.productionResourcesVerified === "boolean") {
    return options.productionResourcesVerified;
  }
  return process.env.PRODUCTION_ISOLATION_VERIFIED === "true";
}

/**
 * Validate active environment fail-closed.
 * Preview remains disabled for database, auth, storage, and mutations;
 * production requires explicit resource verification.
 */
export function validateEnvironment(
  value: string | undefined,
  vercelEnvironment?: string,
  options?: ValidateEnvironmentOptions,
): AppEnvironment {
  if (vercelEnvironment && vercelEnvironment !== "production") {
    throw new Error("Vercel preview and unsupported environments are disabled until isolation is verified");
  }
  if (value === "development" || value === "test") {
    if (vercelEnvironment) {
      throw new Error("Vercel environments cannot run local development or test mode");
    }
    return value;
  }
  if (value === "production") {
    if (!isProductionVerified(options)) {
      throw new Error("Production resources are not verified");
    }
    return "production";
  }
  throw new Error("APP_ENV must be development, test, or verified production; preview is disabled");
}

/**
 * Validate server startup environment for Next.js instrumentation.
 * Permits Vercel Preview strictly in isolated read-only mode (public pages with empty/sample state),
 * while database, auth, R2, and admin/mutation modules stay fail-closed via validateEnvironment.
 */
export function validateRuntimeEnvironment(
  value: string | undefined,
  vercelEnvironment?: string,
  options?: ValidateEnvironmentOptions,
): RuntimeEnvironment {
  if (vercelEnvironment === "preview" && (!value || value === "preview")) {
    return "preview-readonly";
  }
  return validateEnvironment(value, vercelEnvironment, options);
}

function isLoopbackHost(hostname: string): boolean {
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1" || hostname === "[::1]";
}

export function validateDatabaseUrl(value: string | undefined, environment: AppEnvironment, purpose: DatabasePurpose = "migration"): string {
  if (!value) throw new Error("DATABASE_URL is required for database operations");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Invalid DATABASE_URL"); }
  if (!["postgres:", "postgresql:"].includes(url.protocol) || !url.username || !url.password) {
    throw new Error("Database target is not an approved isolated target");
  }

  if (environment === "production") {
    const expectedRole = `davidatha_prod_${purpose === "migration" ? "user" : purpose}`;
    const sslmode = url.searchParams.get("sslmode");
    const isApprovedNeonHost = url.hostname === "neon.tech" || url.hostname.endsWith(".neon.tech");
    if (
      isLoopbackHost(url.hostname) ||
      !isApprovedNeonHost ||
      url.pathname !== "/davidatha_prod" ||
      url.username !== expectedRole ||
      (sslmode !== "require" && sslmode !== "verify-full")
    ) {
      throw new Error("Production database target is not an approved isolated Neon target");
    }
    return value;
  }

  const expected = environment === "test" ? "/davidatha_test" : "/davidatha_dev";
  const expectedRole = `davidatha_${environment === "test" ? "test" : "dev"}_${purpose === "migration" ? "user" : purpose}`;
  if (url.username !== expectedRole || url.hostname !== "127.0.0.1" || url.port !== "5432" || url.pathname !== expected || url.search || url.hash) {
    throw new Error("Database target is not an approved isolated local target");
  }
  return value;
}

export type DatabaseIdentity = { db: string; role: string; owner: string; rolsuper: boolean; rolcreatedb: boolean; rolcreaterole: boolean; rolbypassrls: boolean; rolreplication: boolean; cross_connect: boolean; memberships: number; schema_create: boolean; db_create: boolean; db_temp: boolean };

export function validateDatabaseIdentity(row: DatabaseIdentity | undefined, environment: AppEnvironment, purpose: DatabasePurpose = "migration"): void {
  const database = environment === "production" ? "davidatha_prod" : environment === "test" ? "davidatha_test" : "davidatha_dev";
  const owner = environment === "production" ? "davidatha_prod_user" : environment === "test" ? "davidatha_test_user" : "davidatha_dev_user";
  const role = purpose === "migration" ? owner : owner.replace(/_user$/, `_${purpose}`);
  if (!row || row.db !== database || row.role !== role || row.owner !== owner || (purpose !== "migration" && (row.schema_create || row.db_create || row.db_temp)) || row.rolsuper || row.rolcreatedb || row.rolcreaterole || row.rolbypassrls || row.rolreplication || row.cross_connect || row.memberships !== 0) throw new Error("Database identity or privileges invalid");
}

export const databaseIdentityQuery = `select current_database() as db, current_user as role, pg_get_userbyid(d.datdba) as owner, r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls, r.rolreplication, has_database_privilege(current_user, $1, 'CONNECT') as cross_connect, has_schema_privilege(current_user, 'public', 'CREATE') as schema_create, has_database_privilege(current_user, current_database(), 'CREATE') as db_create, has_database_privilege(current_user, current_database(), 'TEMPORARY') as db_temp, (select count(*)::int from pg_auth_members m where m.member=r.oid) as memberships from pg_database d join pg_roles r on r.rolname=current_user where d.datname=current_database()`;
