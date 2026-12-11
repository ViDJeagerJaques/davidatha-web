import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  applyProductionGrants,
  buildProductionAuthAndBaselineGrantsSql,
  PRODUCTION_GRANT_FILES,
  runProductionPreflightChecks,
  validateMigrationJournal,
  validateProductionMigrationEnv,
  verifyProductionPostMigration,
  type DbClientLike,
} from "../../src/lib/server/prod-migration";

const VALID_PROD_ENV = {
  APP_ENV: "production",
  VERCEL_ENV: "production",
  PRODUCTION_ISOLATION_VERIFIED: "true",
  DATABASE_URL:
    "postgresql://davidatha_prod_user:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
};

describe("production migration runner guards", () => {
  it("accepts valid isolated Neon production config and verifies all 10 repo migrations", () => {
    const config = validateProductionMigrationEnv(VALID_PROD_ENV);
    expect(config.connectionString).toContain("davidatha_prod");
    expect(config.entries).toHaveLength(10);
    expect(config.entries[0]?.tag).toBe("0000_mixed_james_howlett");
    expect(config.entries[9]?.tag).toBe("0009_project_portfolio_foundation");
    expect(config.migrationHashes).toHaveLength(10);
  });

  it("rejects non-Neon hosts, loopback hosts, wrong databases, runtime/operator roles, missing SSL, and unverified isolation", () => {
    const cases: Array<Record<string, string | undefined>> = [
      { ...VALID_PROD_ENV, PRODUCTION_ISOLATION_VERIFIED: undefined },
      { ...VALID_PROD_ENV, PRODUCTION_ISOLATION_VERIFIED: "false" },
      { ...VALID_PROD_ENV, APP_ENV: "development" },
      { ...VALID_PROD_ENV, APP_ENV: "test" },
      { ...VALID_PROD_ENV, VERCEL_ENV: undefined },
      { ...VALID_PROD_ENV, VERCEL_ENV: "preview" },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL: "postgresql://davidatha_prod_user:fake@127.0.0.1:5432/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL: "postgresql://davidatha_prod_user:fake@db.example.com/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL:
          "postgresql://davidatha_prod_user:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_dev?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL:
          "postgresql://davidatha_prod_user:fake@ep-sample.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL:
          "postgresql://davidatha_prod_runtime:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL:
          "postgresql://davidatha_prod_operator:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_PROD_ENV,
        DATABASE_URL:
          "postgresql://davidatha_prod_user:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_prod",
      },
    ];

    for (const envCase of cases) {
      expect(() => validateProductionMigrationEnv(envCase)).toThrow();
    }
  });

  it("rejects corrupted, out-of-order, or missing-SQL migration journals", () => {
    expect(() => validateMigrationJournal("{not-json")).toThrow("Invalid migration journal JSON");
    expect(() => validateMigrationJournal(JSON.stringify({ entries: [] }))).toThrow("Invalid migration journal entries");
    expect(() =>
      validateMigrationJournal(
        JSON.stringify({
          entries: [{ idx: 1, when: 100, tag: "0000_bad_idx" }],
        }),
        () => "SELECT 1;",
      ),
    ).toThrow("Invalid migration journal sequence");
    expect(() =>
      validateMigrationJournal(
        JSON.stringify({
          entries: [
            { idx: 0, when: 200, tag: "0000_a" },
            { idx: 1, when: 100, tag: "0001_b" },
          ],
        }),
        () => "SELECT 1;",
      ),
    ).toThrow("Invalid migration journal sequence");
    expect(() =>
      validateMigrationJournal(
        JSON.stringify({
          entries: [{ idx: 0, when: 100, tag: "../bad" }],
        }),
        () => "SELECT 1;",
      ),
    ).toThrow("Invalid migration journal sequence");
    expect(() =>
      validateMigrationJournal(
        JSON.stringify({
          entries: [{ idx: 0, when: 100, tag: "0000_empty" }],
        }),
        () => "   ",
      ),
    ).toThrow("Empty or missing migration SQL");
  });

  it("rejects non-empty database targets during preflight", async () => {
    const validIdentity = {
      db: "davidatha_prod",
      role: "davidatha_prod_user",
      owner: "davidatha_prod_user",
      rolsuper: false,
      rolcreatedb: false,
      rolcreaterole: false,
      rolbypassrls: false,
      rolreplication: false,
      cross_connect: false,
      memberships: 0,
      schema_create: true,
      db_create: true,
      db_temp: true,
    };

    const clientWithTables: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        if (sql.includes("pg_database")) return { rows: [validIdentity] };
        if (sql.includes("to_regclass")) return { rows: [{ present: false }] };
        if (sql.includes("pg_tables")) return { rows: [{ tablename: "user" }] };
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(runProductionPreflightChecks(clientWithTables, 10)).rejects.toThrow("existing public tables");

    const clientWithLedger: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        if (sql.includes("pg_database")) return { rows: [validIdentity] };
        if (sql.includes("to_regclass")) return { rows: [{ present: true }] };
        if (sql.includes("count(*)")) return { rows: [{ count: 1 }] };
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(runProductionPreflightChecks(clientWithLedger, 10)).rejects.toThrow("already contains rows");
  });

  it("handles SQLSTATE 3D000 when other database does not exist while still enforcing db/role identity", async () => {
    const validIdentity = {
      db: "davidatha_prod",
      role: "davidatha_prod_user",
      owner: "davidatha_prod_user",
      rolsuper: false,
      rolcreatedb: false,
      rolcreaterole: false,
      rolbypassrls: false,
      rolreplication: false,
      cross_connect: false,
      memberships: 0,
      schema_create: true,
      db_create: true,
      db_temp: true,
    };

    const clientMissingOtherDb: DbClientLike = {
      query: vi.fn(async (sql: string, params?: unknown[]) => {
        if (sql.includes("has_database_privilege(current_user, $1, 'CONNECT')") && params?.[0] === "davidatha_dev") {
          throw Object.assign(new Error('database "davidatha_dev" does not exist'), { code: "3D000" });
        }
        if (sql.includes("false as cross_connect")) {
          return { rows: [validIdentity] };
        }
        if (sql.includes("to_regclass")) return { rows: [{ present: false }] };
        if (sql.includes("pg_tables")) return { rows: [] };
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(runProductionPreflightChecks(clientMissingOtherDb, 10)).resolves.toBeUndefined();

    const clientWrongDbAfter3D000: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        if (sql.includes("has_database_privilege(current_user, $1, 'CONNECT')")) {
          throw Object.assign(new Error('database "davidatha_dev" does not exist'), { code: "3D000" });
        }
        if (sql.includes("false as cross_connect")) {
          return { rows: [{ ...validIdentity, db: "neondb" }] };
        }
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(runProductionPreflightChecks(clientWrongDbAfter3D000, 10)).rejects.toThrow(
      "Database identity or privileges invalid",
    );

    const clientOtherError: DbClientLike = {
      query: vi.fn(async () => {
        throw Object.assign(new Error("permission denied"), { code: "42501" });
      }) as DbClientLike["query"],
    };
    await expect(runProductionPreflightChecks(clientOtherError, 10)).rejects.toThrow("permission denied");
  });

  it("passes preflight on empty verified target, applies idempotent grants, and verifies post-migration roles", async () => {
    const validIdentity = {
      db: "davidatha_prod",
      role: "davidatha_prod_user",
      owner: "davidatha_prod_user",
      rolsuper: false,
      rolcreatedb: false,
      rolcreaterole: false,
      rolbypassrls: false,
      rolreplication: false,
      cross_connect: false,
      memberships: 0,
      schema_create: true,
      db_create: true,
      db_temp: true,
    };
    const queries: string[] = [];
    const client: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        queries.push(sql);
        if (sql.includes("pg_database")) return { rows: [validIdentity] };
        if (sql.includes("to_regclass")) return { rows: [{ present: false }] };
        if (sql.includes("tableowner")) {
          return {
            rows: [
              {
                runtime_usage: true,
                runtime_schema_create: false,
                runtime_db_create: false,
                runtime_db_temp: false,
                runtime_cat_rw: true,
                runtime_excessive: false,
                runtime_owns_tables: false,
                operator_usage: true,
                operator_schema_create: false,
                operator_auth_ok: true,
              },
            ],
          };
        }
        if (sql.includes("pg_tables")) {
          // Empty before migration, populated after migration
          return queries.some((q) => q.includes("GRANT USAGE"))
            ? { rows: [{ tablename: "content_items" }, { tablename: "user" }] }
            : { rows: [] };
        }
        if (sql.includes("drizzle.__drizzle_migrations")) {
          return { rows: [{ count: 10 }] };
        }
        return { rows: [] };
      }) as DbClientLike["query"],
    };

    await expect(runProductionPreflightChecks(client, 10)).resolves.toBeUndefined();
    await applyProductionGrants(client, (path) => readFileSync(path, "utf8"));
    expect(queries.some((q) => q.includes('TO "davidatha_prod_operator", "davidatha_prod_runtime"'))).toBe(true);
    expect(queries.some((q) => q.includes('TO "davidatha_prod_runtime"'))).toBe(true);
    expect(PRODUCTION_GRANT_FILES).toHaveLength(4);
    expect(buildProductionAuthAndBaselineGrantsSql()).toContain("auth_recovery_event");

    const post = await verifyProductionPostMigration(client, 10);
    expect(post).toEqual({
      publicTables: ["content_items", "user"],
      migrationCount: 10,
      runtimePrivilegesVerified: true,
      operatorPrivilegesVerified: true,
    });
  });
});
