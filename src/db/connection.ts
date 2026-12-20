import "server-only";
import { Client, type QueryResult } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { databaseIdentityQuery, type DatabaseIdentity, validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment } from "../lib/server/environment";

// The comparison database does not exist on every host, so the identity query fails with SQLSTATE
// 3D000 there; a database that does not exist cannot be connected to. Same pattern as prod-migration.ts.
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

/** Internal server-only connection; the caller must close it after use. */
export async function connectDatabase() {
  if (typeof window !== "undefined") throw new Error("Database access is server-only");
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  const connectionString = validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, environment, "runtime");
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const otherDb = environment === "test" ? "davidatha_dev" : "davidatha_test";
    let identity: QueryResult<DatabaseIdentity>;
    try {
      identity = await client.query<DatabaseIdentity>(databaseIdentityQuery, [otherDb]);
    } catch (error) {
      if (!isUndefinedDatabaseError(error)) throw error;
      identity = await client.query<DatabaseIdentity>(databaseIdentityWithoutOtherDbQuery);
    }
    validateDatabaseIdentity(identity.rows[0], environment, "runtime");
    const privileges = await client.query("select has_schema_privilege(current_user, 'public', 'USAGE') as usage, (select bool_and(has_table_privilege(current_user, t.name, p.name)) from unnest(array['public.categories','public.tags']) as t(name) cross join unnest(array['SELECT','INSERT','UPDATE','DELETE']) as p(name)) as required, (select bool_or(has_table_privilege(current_user, t.name, p.name)) from unnest(array['public.categories','public.tags']) as t(name) cross join unnest(array['TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) as p(name)) as excessive");
    const grants = privileges.rows[0];
    if (!grants?.usage || !grants?.required || grants?.excessive) throw new Error("Runtime grants invalid");
    return { db: drizzle(client), close: () => client.end() };
  } catch {
    await client.end().catch(() => {});
    throw new Error("Database connection unavailable or target invalid");
  }
}
