import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { validateDatabaseUrl, validateEnvironment } from "../lib/server/environment";

/** Internal server-only connection; the caller must close it after use. */
export async function connectDatabase() {
  if (typeof window !== "undefined") throw new Error("Database access is server-only");
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  const connectionString = validateDatabaseUrl(process.env.DATABASE_URL, environment);
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const expected = environment === "test" ? ["davidatha_test", "davidatha_test_user"] : ["davidatha_dev", "davidatha_dev_user"];
    const result = await client.query("select current_database() as db, current_user as role, pg_get_userbyid(datdba) as owner from pg_database where datname=current_database()");
    const row = result.rows[0];
    if (row?.db !== expected[0] || row?.role !== expected[1] || row?.owner !== expected[1]) throw new Error("Database identity mismatch");
    return { db: drizzle(client), close: () => client.end() };
  } catch {
    await client.end().catch(() => {});
    throw new Error("Database connection unavailable or target invalid");
  }
}
