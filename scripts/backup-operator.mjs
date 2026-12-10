import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { drizzle } from "drizzle-orm/node-postgres";
import { existsSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { resolveMaxDecompressedBytes } from "../src/lib/server/backup-crypto.ts";
import {
  BACKUP_OPERATIONS_LOG_FILENAME,
  createVerifiedBackupSnapshot,
  loadBackupKeysFromEnv,
  restoreBackupToIsolatedTarget,
  verifyBackupPackage,
} from "../src/lib/server/backup-service.ts";
import { validateDatabaseUrl, validateEnvironment } from "../src/lib/server/environment.ts";
import { createR2Client, r2Environment } from "../src/lib/server/r2-storage.ts";

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = new Map();
  for (const arg of rest) {
    if (!arg.startsWith("--")) continue;
    const eqIdx = arg.indexOf("=");
    if (eqIdx === -1) {
      flags.set(arg.slice(2), "true");
    } else {
      flags.set(arg.slice(2, eqIdx), arg.slice(eqIdx + 1));
    }
  }
  return { command, flags };
}

function assertNonProduction(env) {
  if (env.VERCEL_ENV) {
    throw new Error("Vercel/deployment environments are not allowed for backup operator");
  }
  return validateEnvironment(env.APP_ENV, env.VERCEL_ENV);
}

async function readStreamToBuffer(body) {
  if (!body) throw new Error("Empty R2 object body");
  if (typeof body.transformToByteArray === "function") {
    return Buffer.from(await body.transformToByteArray());
  }
  const chunks = [];
  for await (const chunk of body) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function cleanupR2Prefix(client, bucket, prefix) {
  if (!prefix || !prefix.startsWith("restore-drill/")) {
    throw new Error("Cleanup prefix must start with restore-drill/");
  }
  let continuationToken;
  let deleted = 0;
  do {
    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      }),
    );
    for (const item of listed.Contents ?? []) {
      if (!item.Key) continue;
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: item.Key }));
      deleted += 1;
    }
    continuationToken = listed.IsTruncated ? listed.NextContinuationToken : undefined;
  } while (continuationToken);
  return deleted;
}

function createRealR2BackupAdapter(client, bucket, restorePrefix) {
  return {
    async readVerifiedObject(objectKey) {
      const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: objectKey }));
      return readStreamToBuffer(res.Body);
    },
    async writeRestoredObject(objectKey, data, mimeType) {
      const cleanPrefix = restorePrefix.replace(/\/+$/, "");
      if (!cleanPrefix.startsWith("restore-drill/")) {
        throw new Error("Isolated restore prefix must start with restore-drill/");
      }
      const targetKey = `${cleanPrefix}/${objectKey}`;
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: targetKey,
          Body: data,
          ContentType: mimeType,
        }),
      );
    },
  };
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  if (!["create", "verify", "restore-drill"].includes(command ?? "")) {
    throw new Error("Usage: backup:op <create|verify|restore-drill> [--env=development|test] [--dir=...] [--snapshot=...]");
  }

  const requestedEnv = flags.get("env") || process.env.APP_ENV || "development";
  if (flags.get("skip-env-file") !== "true") {
    const envFile = requestedEnv === "test" ? ".env.test.local" : ".env.local";
    if (existsSync(envFile)) {
      process.loadEnvFile(envFile);
    }
  }

  const environment = assertNonProduction(process.env);
  if (environment !== requestedEnv) {
    throw new Error(`Environment mismatch: expected ${requestedEnv}, got ${environment}`);
  }

  const keys = loadBackupKeysFromEnv(process.env);
  const maxDecompressedBytes = resolveMaxDecompressedBytes(process.env);
  const pgBinDir = flags.get("pg-bin") || process.env.TASK010_PG_BIN || undefined;
  const allowDisposable = flags.get("allow-disposable") === "true";

  if (command === "verify") {
    const snapshotDir = flags.get("snapshot");
    if (!snapshotDir) throw new Error("--snapshot=<dir> is required for verify");
    const verified = await verifyBackupPackage({
      snapshotDir,
      keys,
      expectedEnvironment: environment,
      maxDecompressedBytes,
    });
    console.log(
      JSON.stringify({
        ok: true,
        command: "verify",
        backupId: verified.manifest.backupId,
        schemaVersion: verified.manifest.schemaVersion,
        mediaCount: verified.manifest.media.length,
        dbBytes: verified.databaseDump.length,
      }),
    );
    return;
  }

  const databaseUrl = flags.get("database-url") || process.env.DATABASE_DIRECT_URL || process.env.DATABASE_URL;
  if (!allowDisposable) {
    validateDatabaseUrl(databaseUrl, environment, "migration");
  } else {
    const parsed = new URL(databaseUrl ?? "");
    if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") {
      throw new Error("Disposable target must be loopback");
    }
  }

  const r2Config = r2Environment(process.env);
  const r2Client = createR2Client(r2Config);
  const restorePrefix = flags.get("restore-prefix") || `restore-drill/${Date.now()}`;
  const mediaAdapter = createRealR2BackupAdapter(r2Client, r2Config.bucket, restorePrefix);

  const client = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
  await client.connect();
  try {
    const db = drizzle(client);

    if (command === "create") {
      const outputRootDir = flags.get("dir") || path.resolve(process.cwd(), ".local-backups", environment);
      const result = await createVerifiedBackupSnapshot({
        db,
        databaseUrl,
        environment,
        outputRootDir,
        keys,
        mediaStorage: mediaAdapter,
        operator: "backup-operator-cli",
        pgBinDir,
        allowDisposableTarget: allowDisposable,
        maxDecompressedBytes,
      });
      console.log(
        JSON.stringify({
          ok: true,
          command: "create",
          backupId: result.backupId,
          snapshotDir: result.snapshotDir,
          mediaCount: result.manifest.media.length,
          dbSizeBytes: result.manifest.database.sizeBytes,
        }),
      );
      return;
    }

    if (command === "restore-drill") {
      const snapshotDir = flags.get("snapshot");
      if (!snapshotDir) throw new Error("--snapshot=<dir> is required for restore-drill");
      const runtimeRole = flags.get("runtime-role") || `davidatha_${environment === "test" ? "test" : "dev"}_runtime`;
      const opsLogPath = path.join(path.dirname(snapshotDir), BACKUP_OPERATIONS_LOG_FILENAME);

      const drill = await restoreBackupToIsolatedTarget({
        snapshotDir,
        targetDb: db,
        targetDatabaseUrl: databaseUrl,
        targetEnvironment: environment,
        keys,
        targetStorage: mediaAdapter,
        operator: "backup-operator-cli",
        opsLogPath,
        pgBinDir,
        allowDisposableTarget: allowDisposable,
        runtimeGrants: { runtimeRole },
        maxDecompressedBytes,
      });

      let cleanedObjects = 0;
      if (flags.get("cleanup-restore-prefix") === "true") {
        cleanedObjects = await cleanupR2Prefix(r2Client, r2Config.bucket, `${restorePrefix.replace(/\/+$/, "")}/`);
      }

      console.log(
        JSON.stringify({
          ok: true,
          command: "restore-drill",
          backupId: drill.backupId,
          distributionHoldActive: drill.distributionHoldActive,
          clearedSessions: drill.clearedSessions,
          restoredMediaCount: drill.restoredMediaCount,
          runtimeGrantsApplied: drill.runtimeGrantsApplied,
          privacyDriftCount: drill.privacyDriftCount,
          timings: drill.timings,
          cleanedObjects,
        }),
      );
    }
  } finally {
    await client.end().catch(() => undefined);
  }
}

main().catch((error) => {
  console.error(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }));
  process.exit(1);
});
