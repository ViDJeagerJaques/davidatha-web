import { DeleteObjectCommand, ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { execFile } from "node:child_process";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { escapeIdentifier } from "pg";
import { describe, expect, it, vi } from "vitest";
import { mediaAssets } from "../../src/db/schema";
import { createR2Client, r2Environment } from "../../src/lib/server/r2-storage";
import { grantAuthFixture } from "./auth-test-grants";
import { disposablePostgres } from "./postgres";

vi.mock("server-only", () => ({}));

const execFileAsync = promisify(execFile);
const pgBin = process.env.TASK010_PG_BIN;
if (existsSync(".env.test.local") && !process.env.R2_BUCKET) {
  process.loadEnvFile(".env.test.local");
}
const hasRealR2 = Boolean(
  process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET,
);

describe.skipIf(!pgBin || !hasRealR2)("TASK-028 real R2 backup/restore-drill on davidatha-dev", () => {
  it("runs scripts/backup-operator.mjs create and restore-drill against davidatha-dev with verified cleanup", async () => {
    const r2Config = r2Environment({ ...process.env, APP_ENV: "test", VERCEL_ENV: undefined });
    const r2Client = createR2Client(r2Config);
    const cluster = await disposablePostgres(pgBin!);
    const fixture = await cluster.provision("test");
    const owner = fixture.owner;
    const ownerUrl = `postgresql://${encodeURIComponent(owner.user!)}:${encodeURIComponent(String(owner.password))}@${owner.host}:${owner.port}/${owner.database}`;
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "davidatha-r2-drill-"));

    const assetId = randomUUID();
    const syntheticBytes = Buffer.from("%PDF-1.4\ntask028-real-r2-drill-synthetic-asset\n%%EOF", "utf8");
    const sha = createHash("sha256").update(syntheticBytes).digest("hex");
    const finalKey = `final/${assetId}/v1-${sha}.pdf`;
    const restorePrefix = `restore-drill/task028-${Date.now()}`;

    try {
      await owner.connect();
      await migrate(drizzle(owner), { migrationsFolder: "./drizzle" });
      await grantAuthFixture(fixture);
      for (const file of [
        "scripts/cms-runtime-grants.sql",
        "scripts/media-runtime-grants.sql",
        "scripts/profile-runtime-grants.sql",
        "scripts/project-runtime-grants.sql",
      ]) {
        const sqlText = await readFile(file, "utf8");
        await owner.query(sqlText.replaceAll(':"runtime_role"', escapeIdentifier(fixture.runtime)));
      }

      await drizzle(owner).insert(mediaAssets).values({
        id: assetId,
        stagingKey: `staging/${assetId}/task028`,
        objectKey: finalKey,
        mimeType: "application/pdf",
        sizeBytes: syntheticBytes.length,
        reservedBytes: 0,
        sha256: sha,
        visibility: "private",
        distributionAllowed: false,
        verificationStatus: "verified",
        grantExpiresAt: new Date(Date.now() + 300_000),
      });

      await r2Client.send(
        new PutObjectCommand({
          Bucket: r2Config.bucket,
          Key: finalKey,
          Body: syntheticBytes,
          ContentType: "application/pdf",
        }),
      );

      const cliEnv = {
        ...process.env,
        APP_ENV: "test",
        VERCEL_ENV: "",
        BACKUP_KEY_ID: "bkp-task028-drill",
        BACKUP_ENCRYPTION_KEY: randomBytes(32).toString("hex"),
        BACKUP_MANIFEST_HMAC_KEY: randomBytes(32).toString("hex"),
      };

      const tCreateStart = performance.now();
      const createOut = await execFileAsync(
        process.execPath,
        [
          "--conditions=react-server",
          "scripts/backup-operator.mjs",
          "create",
          "--env=test",
          "--skip-env-file=true",
          "--allow-disposable=true",
          `--database-url=${ownerUrl}`,
          `--pg-bin=${pgBin}`,
          `--dir=${tmpDir}`,
        ],
        { env: cliEnv },
      );
      const createMs = Math.round(performance.now() - tCreateStart);
      const created = JSON.parse(createOut.stdout) as { ok: boolean; snapshotDir: string; mediaCount: number };
      expect(created.ok).toBe(true);
      expect(created.mediaCount).toBe(1);

      const drillOut = await execFileAsync(
        process.execPath,
        [
          "--conditions=react-server",
          "scripts/backup-operator.mjs",
          "restore-drill",
          "--env=test",
          "--skip-env-file=true",
          "--allow-disposable=true",
          `--database-url=${ownerUrl}`,
          `--pg-bin=${pgBin}`,
          `--snapshot=${created.snapshotDir}`,
          `--runtime-role=${fixture.runtime}`,
          `--restore-prefix=${restorePrefix}`,
          "--cleanup-restore-prefix=true",
        ],
        { env: cliEnv },
      );
      const drill = JSON.parse(drillOut.stdout) as {
        ok: boolean;
        restoredMediaCount: number;
        runtimeGrantsApplied: boolean;
        cleanedObjects: number;
        timings: { verifyMs: number; dbRestoreMs: number; mediaRestoreMs: number; reconcileMs: number; totalMs: number };
      };

      expect(drill.ok).toBe(true);
      expect(drill.restoredMediaCount).toBe(1);
      expect(drill.runtimeGrantsApplied).toBe(true);
      expect(drill.cleanedObjects).toBe(1);

      const listedRestore = await r2Client.send(
        new ListObjectsV2Command({ Bucket: r2Config.bucket, Prefix: `${restorePrefix}/` }),
      );
      expect(listedRestore.Contents ?? []).toHaveLength(0);

      console.info(
        "TASK028_REAL_R2_DRILL",
        JSON.stringify({
          bucket: r2Config.bucket,
          createMs,
          cleanedObjects: drill.cleanedObjects,
          remainingRestorePrefixObjects: (listedRestore.Contents ?? []).length,
          timings: drill.timings,
        }),
      );
    } finally {
      await r2Client.send(new DeleteObjectCommand({ Bucket: r2Config.bucket, Key: finalKey })).catch(() => undefined);
      await owner.end().catch(() => undefined);
      await cluster.close().catch(() => undefined);
      rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 60_000);
});
