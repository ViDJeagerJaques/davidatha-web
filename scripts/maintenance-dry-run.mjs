import { drizzle } from "drizzle-orm/node-postgres";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";
import {
  BACKUP_LEDGER_FILENAME,
  BACKUP_MANIFEST_FILENAME,
  BACKUP_OPERATIONS_LOG_FILENAME,
  readBackupLedger,
} from "../src/lib/server/backup-service.ts";
import { validateDatabaseUrl, validateEnvironment } from "../src/lib/server/environment.ts";
import { runMaintenanceDryRun } from "../src/lib/server/maintenance-retention.ts";

function parseArgs(argv) {
  const flags = new Map();
  for (const arg of argv) {
    if (!arg.startsWith("--")) continue;
    const eqIdx = arg.indexOf("=");
    if (eqIdx === -1) flags.set(arg.slice(2), "true");
    else flags.set(arg.slice(2, eqIdx), arg.slice(eqIdx + 1));
  }
  return flags;
}

async function readSnapshotsFromDir(backupRootDir) {
  if (!backupRootDir || !existsSync(backupRootDir)) {
    return { snapshots: [], ledgerEntries: [], operationalLogLines: [] };
  }
  const entries = await readdir(backupRootDir, { withFileTypes: true });
  const snapshots = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(backupRootDir, entry.name, BACKUP_MANIFEST_FILENAME);
    if (!existsSync(manifestPath)) continue;
    try {
      const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      snapshots.push({
        backupId: String(manifest.backupId ?? entry.name),
        createdAt: String(manifest.createdAt ?? new Date(0).toISOString()),
        verified: existsSync(path.join(backupRootDir, entry.name, "manifest.hmac")),
      });
    } catch {
      snapshots.push({ backupId: entry.name, createdAt: new Date(0).toISOString(), verified: false });
    }
  }
  const ledgerEntries = await readBackupLedger(path.join(backupRootDir, BACKUP_LEDGER_FILENAME));
  let operationalLogLines = [];
  const opsPath = path.join(backupRootDir, BACKUP_OPERATIONS_LOG_FILENAME);
  if (existsSync(opsPath)) {
    operationalLogLines = (await readFile(opsPath, "utf8")).split(/\r?\n/).filter(Boolean);
  }
  return { snapshots, ledgerEntries, operationalLogLines };
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  const requestedEnv = flags.get("env") || process.env.APP_ENV || "development";
  if (flags.get("skip-env-file") !== "true") {
    const envFile = requestedEnv === "test" ? ".env.test.local" : ".env.local";
    if (existsSync(envFile)) process.loadEnvFile(envFile);
  }
  if (process.env.VERCEL_ENV) {
    throw new Error("Vercel/production environments are not allowed for maintenance dry-run");
  }
  const environment = validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  if (environment !== requestedEnv) {
    throw new Error(`Environment mismatch: expected ${requestedEnv}, got ${environment}`);
  }

  const databaseUrl = flags.get("database-url") || process.env.DATABASE_RUNTIME_URL || process.env.DATABASE_URL;
  if (flags.get("allow-disposable") !== "true") {
    validateDatabaseUrl(databaseUrl, environment, process.env.DATABASE_RUNTIME_URL ? "runtime" : "migration");
  } else {
    const parsed = new URL(databaseUrl ?? "");
    if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
      throw new Error("Disposable target must be loopback");
    }
  }

  const backupDir = flags.get("backup-dir") || path.resolve(process.cwd(), ".local-backups", environment);
  const { snapshots, ledgerEntries, operationalLogLines } = await readSnapshotsFromDir(backupDir);

  const client = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
  await client.connect();
  try {
    const report = await runMaintenanceDryRun({
      db: drizzle(client),
      environment,
      snapshots,
      ledgerEntries,
      operationalLogLines,
    });
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await client.end().catch(() => undefined);
  }
}

main().catch((error) => {
  console.error(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }));
  process.exit(1);
});
