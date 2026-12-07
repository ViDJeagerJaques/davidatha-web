export type LocalEnvironment = "development" | "test";
type DatabasePurpose = "migration" | "runtime" | "operator";

/** Preview and production are disabled until isolated resources are verified. */
export function validateEnvironment(value: string | undefined, vercelEnvironment?: string): LocalEnvironment {
  if (vercelEnvironment) throw new Error("Vercel environments are disabled until isolation is verified");
  if (value === "development" || value === "test") return value;
  throw new Error("APP_ENV must be development or test; preview and production are disabled");
}

export function validateDatabaseUrl(value: string | undefined, environment: LocalEnvironment, purpose: DatabasePurpose = "migration"): string {
  if (!value) throw new Error("DATABASE_URL is required for database operations");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Invalid DATABASE_URL"); }
  const expected = environment === "test" ? "/davidatha_test" : "/davidatha_dev";
  const expectedRole = `davidatha_${environment === "test" ? "test" : "dev"}_${purpose === "migration" ? "user" : purpose}`;
  if (url.username !== expectedRole || !["postgres:", "postgresql:"].includes(url.protocol) || url.hostname !== "127.0.0.1" || url.port !== "5432" || url.pathname !== expected || url.search || url.hash || !url.username || !url.password) {
    throw new Error("Database target is not an approved isolated local target");
  }
  return value;
}

export type DatabaseIdentity = { db: string; role: string; owner: string; rolsuper: boolean; rolcreatedb: boolean; rolcreaterole: boolean; rolbypassrls: boolean; rolreplication: boolean; cross_connect: boolean; memberships: number; schema_create: boolean; db_create: boolean; db_temp: boolean };

export function validateDatabaseIdentity(row: DatabaseIdentity | undefined, environment: LocalEnvironment, purpose: DatabasePurpose = "migration"): void {
  const database = environment === "test" ? "davidatha_test" : "davidatha_dev";
  const owner = environment === "test" ? "davidatha_test_user" : "davidatha_dev_user";
  const role = purpose === "migration" ? owner : owner.replace(/_user$/, `_${purpose}`);
  if (!row || row.db !== database || row.role !== role || row.owner !== owner || (purpose !== "migration" && (row.schema_create || row.db_create || row.db_temp)) || row.rolsuper || row.rolcreatedb || row.rolcreaterole || row.rolbypassrls || row.rolreplication || row.cross_connect || row.memberships !== 0) throw new Error("Database identity or privileges invalid");
}

export const databaseIdentityQuery = `select current_database() as db, current_user as role, pg_get_userbyid(d.datdba) as owner, r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls, r.rolreplication, has_database_privilege(current_user, $1, 'CONNECT') as cross_connect, has_schema_privilege(current_user, 'public', 'CREATE') as schema_create, has_database_privilege(current_user, current_database(), 'CREATE') as db_create, has_database_privilege(current_user, current_database(), 'TEMPORARY') as db_temp, (select count(*)::int from pg_auth_members m where m.member=r.oid) as memberships from pg_database d join pg_roles r on r.rolname=current_user where d.datname=current_database()`;
