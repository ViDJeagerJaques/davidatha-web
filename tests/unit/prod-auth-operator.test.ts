import { describe, expect, it, vi } from "vitest";
import {
  assertNoExistingAdmin,
  ensureDistributionHoldActive,
  validateOperatorPasswordInput,
  validateProdAuthOperatorEnv,
  verifyProdOperatorIdentity,
  type DbClientLike,
} from "../../src/lib/server/prod-auth-operator";

const VALID_ENV = {
  APP_ENV: "production",
  PRODUCTION_ISOLATION_VERIFIED: "true",
  BETTER_AUTH_SECRET: "a".repeat(64),
  BETTER_AUTH_URL: "https://davidatha.my.id",
  APP_ORIGIN: "https://davidatha.my.id",
  DATABASE_OPERATOR_URL:
    "postgresql://davidatha_prod_operator:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
};

describe("production auth operator guards", () => {
  it("accepts valid production operator env in interactive TTY", () => {
    const config = validateProdAuthOperatorEnv(VALID_ENV, { isTTY: true });
    expect(config.authConfig.environment).toBe("production");
    expect(config.authConfig.origin).toBe("https://davidatha.my.id");
    expect(config.appOrigin).toBe("https://davidatha.my.id");
    expect(config.connectionString).toContain("davidatha_prod_operator");
  });

  it("rejects VERCEL_ENV, non-TTY, and invalid production env targets", () => {
    expect(() => validateProdAuthOperatorEnv(VALID_ENV, { isTTY: false })).toThrow("TTY");
    expect(() =>
      validateProdAuthOperatorEnv({ ...VALID_ENV, VERCEL_ENV: "production" }, { isTTY: true }),
    ).toThrow("Deployment environment is not allowed");
    expect(() =>
      validateProdAuthOperatorEnv({ ...VALID_ENV, VERCEL_ENV: "preview" }, { isTTY: true }),
    ).toThrow("Deployment environment is not allowed");

    for (const badEnv of [
      { ...VALID_ENV, APP_ENV: "development" },
      { ...VALID_ENV, PRODUCTION_ISOLATION_VERIFIED: "false" },
      { ...VALID_ENV, APP_ORIGIN: "http://127.0.0.1:3000" },
      { ...VALID_ENV, BETTER_AUTH_URL: "http://127.0.0.1:3000" },
      {
        ...VALID_ENV,
        DATABASE_OPERATOR_URL:
          "postgresql://davidatha_prod_runtime:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_ENV,
        DATABASE_OPERATOR_URL:
          "postgresql://davidatha_prod_user:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      },
      {
        ...VALID_ENV,
        DATABASE_OPERATOR_URL:
          "postgresql://davidatha_prod_operator:fake@ep-sample.ap-southeast-1.aws.neon.tech/davidatha_dev?sslmode=require",
      },
    ]) {
      expect(() => validateProdAuthOperatorEnv(badEnv, { isTTY: true })).toThrow();
    }
  });

  it("verifies operator identity with SQLSTATE 3D000 fallback and rejects wrong identity or non-3D000 errors", async () => {
    const validOperatorIdentity = {
      db: "davidatha_prod",
      role: "davidatha_prod_operator",
      owner: "davidatha_prod_user",
      rolsuper: false,
      rolcreatedb: false,
      rolcreaterole: false,
      rolbypassrls: false,
      rolreplication: false,
      cross_connect: false,
      memberships: 0,
      schema_create: false,
      db_create: false,
      db_temp: false,
    };

    const client3D000: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        if (sql.includes("has_database_privilege(current_user, $1, 'CONNECT')")) {
          throw Object.assign(new Error('database "davidatha_dev" does not exist'), { code: "3D000" });
        }
        return { rows: [validOperatorIdentity] };
      }) as DbClientLike["query"],
    };
    await expect(verifyProdOperatorIdentity(client3D000)).resolves.toBeUndefined();

    const clientWrongRole: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        if (sql.includes("has_database_privilege(current_user, $1, 'CONNECT')")) {
          throw Object.assign(new Error('database "davidatha_dev" does not exist'), { code: "3D000" });
        }
        return { rows: [{ ...validOperatorIdentity, role: "davidatha_prod_runtime" }] };
      }) as DbClientLike["query"],
    };
    await expect(verifyProdOperatorIdentity(clientWrongRole)).rejects.toThrow(
      "Database identity or privileges invalid",
    );

    const clientOtherErr: DbClientLike = {
      query: vi.fn(async () => {
        throw Object.assign(new Error("connection error"), { code: "08006" });
      }) as DbClientLike["query"],
    };
    await expect(verifyProdOperatorIdentity(clientOtherErr)).rejects.toThrow("connection error");
  });

  it("rejects mismatched/short passwords and existing administrator rows", async () => {
    expect(() => validateOperatorPasswordInput("short", "short")).toThrow("12 characters");
    expect(() => validateOperatorPasswordInput("valid-password-123", "different-password-123")).toThrow(
      "Confirmation mismatch",
    );
    expect(() => validateOperatorPasswordInput("valid-password-123", "valid-password-123")).not.toThrow();

    const emptyClient: DbClientLike = {
      query: vi.fn(async () => ({ rows: [] })) as DbClientLike["query"],
    };
    await expect(assertNoExistingAdmin(emptyClient)).resolves.toBeUndefined();

    const existingClient: DbClientLike = {
      query: vi.fn(async () => ({ rows: [{ id: "admin-1" }] })) as DbClientLike["query"],
    };
    await expect(assertNoExistingAdmin(existingClient)).rejects.toThrow("Administrator already exists");
  });

  it("ensures website_settings distribution_hold = true for missing, false, and already-true rows", async () => {
    // Case 1: row does not exist -> INSERT + re-read verify
    let callsMissing = 0;
    const clientMissing: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        callsMissing++;
        if (sql.startsWith("select value")) {
          return callsMissing === 1 ? { rows: [] } : { rows: [{ value: { active: true } }] };
        }
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(ensureDistributionHoldActive(clientMissing)).resolves.toEqual({ active: true });
    expect(clientMissing.query).toHaveBeenCalledWith(expect.stringContaining("insert into website_settings"));

    // Case 2: row exists with active: false -> UPDATE + re-read verify
    let callsFalse = 0;
    const clientFalse: DbClientLike = {
      query: vi.fn(async (sql: string) => {
        callsFalse++;
        if (sql.startsWith("select value")) {
          return callsFalse === 1
            ? { rows: [{ value: { active: false } }] }
            : { rows: [{ value: { active: true } }] };
        }
        return { rows: [] };
      }) as DbClientLike["query"],
    };
    await expect(ensureDistributionHoldActive(clientFalse)).resolves.toEqual({ active: true });
    expect(clientFalse.query).toHaveBeenCalledWith(expect.stringContaining("update website_settings"));

    // Case 3: row already active: true -> no INSERT/UPDATE, re-read verify passes
    const clientTrue: DbClientLike = {
      query: vi.fn(async () => ({ rows: [{ value: { active: true } }] })) as DbClientLike["query"],
    };
    await expect(ensureDistributionHoldActive(clientTrue)).resolves.toEqual({ active: true });
    expect(clientTrue.query).toHaveBeenCalledTimes(2);
  });
});
