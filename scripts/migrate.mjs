import { Client } from "pg";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { databaseIdentityQuery, validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment } from "../src/lib/server/environment.ts";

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
  const otherDb = target === "test" ? "davidatha_dev" : "davidatha_test";
  const identity = await client.query(databaseIdentityQuery, [otherDb]);
  validateDatabaseIdentity(identity.rows[0], environment);
  const journal = JSON.parse(readFileSync("./drizzle/meta/_journal.json", "utf8"));
  const entries = journal.entries;
  if (!Array.isArray(entries) || entries.some((entry, index) => entry.idx !== index || !/^[a-z0-9_]+$/.test(entry.tag) || (index > 0 && entry.when <= entries[index - 1].when))) throw new Error("Invalid migration journal");
  const ledgerExists = await client.query("select to_regclass('drizzle.__drizzle_migrations') is not null as present");
  const applied = ledgerExists.rows[0].present ? (await client.query("select hash, created_at from drizzle.__drizzle_migrations order by created_at asc, id asc")).rows : [];
  if (applied.length > entries.length) throw new Error("Unknown migration history");
  for (let index = 0; index < applied.length; index++) {
    const entry = entries[index];
    const hash = createHash("sha256").update(readFileSync(`./drizzle/${entry.tag}.sql`)).digest("hex");
    if (hash !== applied[index].hash || Number(applied[index].created_at) !== entry.when) throw new Error("Migration history mismatch");
  }
  const snapshot = applied.length ? JSON.parse(readFileSync(`./drizzle/meta/${String(applied.length - 1).padStart(4, "0")}_snapshot.json`, "utf8")) : { tables: {} };
  const expectedTables = Object.keys(snapshot.tables).filter((table) => table.startsWith("public.")).map((table) => table.slice(7)).sort();
  const existing = (await client.query("select tablename from pg_tables where schemaname = 'public' order by tablename")).rows.map((row) => row.tablename);
  if (JSON.stringify(existing) !== JSON.stringify(expectedTables)) throw new Error("Unexpected existing tables");
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migration completed on verified local target:", target);
} catch (error) {
  console.error("Migration failed safely; inspect target and configuration locally.", error?.code ? "SQLSTATE " + error.code : "");
  process.exitCode = 1;
} finally {
  if (client) await client.end().catch(() => {});
}
