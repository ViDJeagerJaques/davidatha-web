import "server-only";
import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { databaseIdentityQuery, validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment } from "../lib/server/environment";

/** Internal server-only connection; the caller must close it after use. */
export async function connectDatabase() {
  if (typeof window !== "undefined") throw new Error("Database access is server-only");
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  const connectionString = validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, environment, "runtime");
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const otherDb = environment === "test" ? "davidatha_dev" : "davidatha_test";
    const result = await client.query(databaseIdentityQuery, [otherDb]);
    validateDatabaseIdentity(result.rows[0], environment, "runtime");
    const privileges = await client.query("select has_schema_privilege(current_user, 'public', 'USAGE') as usage, (select bool_and(has_table_privilege(current_user, t.name, p.name)) from unnest(array['public.categories','public.tags']) as t(name) cross join unnest(array['SELECT','INSERT','UPDATE','DELETE']) as p(name)) as required, (select bool_or(has_table_privilege(current_user, t.name, p.name)) from unnest(array['public.categories','public.tags']) as t(name) cross join unnest(array['TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']) as p(name)) as excessive");
    const grants = privileges.rows[0];
    if (!grants?.usage || !grants?.required || grants?.excessive) throw new Error("Runtime grants invalid");
    return { db: drizzle(client), close: () => client.end() };
  } catch {
    await client.end().catch(() => {});
    throw new Error("Database connection unavailable or target invalid");
  }
}
