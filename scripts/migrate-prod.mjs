import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import {
  applyProductionGrants,
  runProductionPreflightChecks,
  validateProductionMigrationEnv,
  verifyProductionPostMigration,
} from "../src/lib/server/prod-migration.ts";

let client;
try {
  const config = validateProductionMigrationEnv(process.env);
  client = new Client({
    connectionString: config.connectionString,
    connectionTimeoutMillis: 10_000,
  });

  await client.connect();
  await runProductionPreflightChecks(client, config.entries.length);

  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  await applyProductionGrants(client);

  const verification = await verifyProductionPostMigration(client, config.entries.length);
  console.log("Production migration & least-privilege grants completed.");
  console.log("Applied Drizzle migrations:", verification.migrationCount);
  console.log("Public tables count:", verification.publicTables.length);
  console.log("Public tables:", verification.publicTables.join(", "));
  console.log("Runtime privileges verified:", verification.runtimePrivilegesVerified);
  console.log("Operator privileges verified:", verification.operatorPrivilegesVerified);
} catch (error) {
  const safeReason =
    error instanceof Error && error.message ? error.message : "Unknown preflight/migration error";
  const sqlState =
    error && typeof error === "object" && "code" in error && typeof error.code === "string"
      ? ` (SQLSTATE ${error.code})`
      : "";
  console.error(`Production migration aborted fail-closed: ${safeReason}${sqlState}`);
  process.exitCode = 1;
} finally {
  if (client) {
    await client.end().catch(() => {});
  }
}
