import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { describe, expect, it, vi } from "vitest";
import { validateDatabaseUrl } from "../../src/lib/server/environment";

vi.mock("server-only", () => ({}));
import { connectDatabase } from "../../src/db/connection";

const isolatedCI = process.env.CI === "true" && process.env.CI_DISPOSABLE_DB === "true";

describe.skipIf(!isolatedCI)("disposable runtime isolation", () => {
  for (const environment of ["development", "test"] as const) {
    it(`${environment}: verifies grants, DML, DDL/TEMP denial and cross access`, async () => {
      for (const key of ["APP_ENV", "DATABASE_URL", "DATABASE_RUNTIME_URL"]) delete process.env[key];
      process.loadEnvFile(environment === "test" ? ".env.test.local" : ".env.local");
      expect(process.env.APP_ENV).toBe(environment);
      const ownerUrl = validateDatabaseUrl(process.env.DATABASE_URL, environment);
      const runtimeUrl = validateDatabaseUrl(process.env.DATABASE_RUNTIME_URL, environment, "runtime");
      const verified = await connectDatabase();
      await verified.close();
      const runtime = new Client({ connectionString: runtimeUrl });
      await runtime.connect();
      try {
        await runtime.query("BEGIN");
        const id = randomUUID();
        await runtime.query("insert into tags (id, name, domain) values ($1, $2, $3)", [id, "synthetic", "test"]);
        expect((await runtime.query("select id from tags where id=$1", [id])).rowCount).toBe(1);
        await runtime.query("update tags set name=$1 where id=$2", ["synthetic updated", id]);
        await runtime.query("delete from tags where id=$1", [id]);
        for (const sql of ["create table runtime_probe (id int)", "create temporary table runtime_probe (id int)"]) {
          await runtime.query("SAVEPOINT denied_operation");
          await expect(runtime.query(sql)).rejects.toMatchObject({ code: "42501" });
          await runtime.query("ROLLBACK TO SAVEPOINT denied_operation");
        }
        await runtime.query("ROLLBACK");
      } finally {
        await runtime.query("ROLLBACK").catch(() => {});
        await runtime.end();
      }
      const cross = new URL(runtimeUrl);
      cross.pathname = environment === "test" ? "/davidatha_dev" : "/davidatha_test";
      const denied = new Client({ connectionString: cross.toString() });
      await expect(denied.connect()).rejects.toMatchObject({ code: "42501" });
      await denied.end().catch(() => {});
      const owner = new Client({ connectionString: ownerUrl });
      await owner.connect();
      const role = environment === "test" ? "davidatha_test_runtime" : "davidatha_dev_runtime";
      try {
        await owner.query(`GRANT CREATE ON SCHEMA public TO ${role}`);
        await expect(connectDatabase()).rejects.toThrow("Database connection unavailable or target invalid");
      } finally {
        await owner.query(`REVOKE CREATE ON SCHEMA public FROM ${role}`);
        await owner.end();
      }
    });
  }
});
