import "server-only";
import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { databaseIdentityQuery, validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment } from "../lib/server/environment";

/** Internal server-only connection; the caller must close it after use. */
export async function connectDatabase() {
  if (typeof window !== "undefined") throw new Error("Database access is server-only");
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  const connectionString = validateDatabaseUrl(process.env.DATABASE_URL, environment);
  const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const otherDb = environment === "test" ? "davidatha_dev" : "davidatha_test";
    const result = await client.query(databaseIdentityQuery, [otherDb]);
    validateDatabaseIdentity(result.rows[0], environment);
    return { db: drizzle(client), close: () => client.end() };
  } catch {
    await client.end().catch(() => {});
    throw new Error("Database connection unavailable or target invalid");
  }
}
