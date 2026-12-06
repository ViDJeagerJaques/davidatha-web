import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { validateDatabaseUrl, validateEnvironment } from "../src/lib/server/environment.ts";

const target = process.argv[2];
let client;
try {
  if (!["development", "test"].includes(target) || process.env.VERCEL_ENV) throw new Error("Target not permitted");
  delete process.env.APP_ENV;
  delete process.env.DATABASE_URL;
  process.loadEnvFile(target === "test" ? ".env.test.local" : ".env.local");
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  if (environment !== target) throw new Error("Environment mismatch");
  const connectionString = validateDatabaseUrl(process.env.DATABASE_URL, environment);
  client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  await client.connect();
  const expectedDb = target === "test" ? "davidatha_test" : "davidatha_dev";
  const expectedRole = target === "test" ? "davidatha_test_user" : "davidatha_dev_user";
  const otherDb = target === "test" ? "davidatha_dev" : "davidatha_test";
  const identity = await client.query("select current_database() as db, current_user as role, pg_get_userbyid(d.datdba) as owner, r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls, has_database_privilege(current_user, $1, 'CONNECT') as cross_connect from pg_database d join pg_roles r on r.rolname=current_user where d.datname=current_database()", [otherDb]);
  const row = identity.rows[0];
  if (row?.db !== expectedDb || row?.role !== expectedRole || row?.owner !== expectedRole || row?.rolsuper || row?.rolcreatedb || row?.rolcreaterole || row?.rolbypassrls || row?.cross_connect) throw new Error("Identity mismatch");
  const existing = await client.query("select tablename from pg_tables where schemaname = 'public'");
  if (existing.rows.some((r) => !["categories", "tags"].includes(r.tablename))) throw new Error("Unexpected existing tables");
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migration completed on verified local target:", target);
} catch (error) {
  console.error("Migration failed safely; inspect target and configuration locally.", error?.code ? "SQLSTATE " + error.code : "");
  process.exitCode = 1;
} finally {
  if (client) await client.end().catch(() => {});
}
