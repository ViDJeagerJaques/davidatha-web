import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { authEnvironment } from "../../src/lib/server/auth-policy";
import { validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment, validateRuntimeEnvironment } from "../../src/lib/server/environment";
import { r2Environment } from "../../src/lib/server/r2-storage";

describe("environment isolation", () => {
  it("rejects missing, unverified production, and unsupported environments", () => {
    for (const value of [undefined, "preview", "production", "invalid"]) expect(() => validateEnvironment(value)).toThrow();
    expect(() => validateEnvironment("development", "production")).toThrow();
    expect(() => validateEnvironment("production", "preview", { productionResourcesVerified: true })).toThrow();
    expect(() => validateEnvironment("production", "production", { productionResourcesVerified: false })).toThrow();
    expect(validateEnvironment("development")).toBe("development");
    expect(validateEnvironment("test")).toBe("test");
    expect(validateEnvironment("production", undefined, { productionResourcesVerified: true })).toBe("production");
    expect(validateEnvironment("production", "production", { productionResourcesVerified: true })).toBe("production");
  });

  it("permits isolated read-only preview startup while keeping auth, R2, DB, and unknown environments fail-closed", () => {
    expect(validateRuntimeEnvironment(undefined, "preview")).toBe("preview-readonly");
    expect(validateRuntimeEnvironment("preview", "preview")).toBe("preview-readonly");
    expect(() => validateRuntimeEnvironment("production", "preview", { productionResourcesVerified: true })).toThrow();
    expect(() => validateRuntimeEnvironment("development", "preview")).toThrow();
    expect(() => validateRuntimeEnvironment("invalid", "preview")).toThrow();
    expect(() => validateRuntimeEnvironment("preview")).toThrow();
    expect(validateRuntimeEnvironment("production", "production", { productionResourcesVerified: true })).toBe("production");

    const fakeSecret = "a".repeat(64);
    expect(() =>
      authEnvironment({
        APP_ENV: "preview",
        VERCEL_ENV: "preview",
        BETTER_AUTH_SECRET: fakeSecret,
        BETTER_AUTH_URL: "https://davidatha.my.id",
      }),
    ).toThrow();
    expect(() =>
      r2Environment({
        APP_ENV: "preview",
        VERCEL_ENV: "preview",
        R2_ACCOUNT_ID: "b".repeat(32),
        R2_ACCESS_KEY_ID: "k",
        R2_SECRET_ACCESS_KEY: "s",
        R2_BUCKET: "davidatha-prod",
      }),
    ).toThrow();
  });

  it("rejects absent, remote and cross-environment local database targets", () => {
    for (const value of [undefined, "invalid", "postgres://davidatha_test_user:fake@remote.example:5432/davidatha_test", "postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_dev", "postgres://davidatha_dev_user:fake@127.0.0.1:5432/davidatha_test"]) expect(() => validateDatabaseUrl(value, "test")).toThrow();
    expect(validateDatabaseUrl("postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_test", "test")).toContain("davidatha_test");
    expect(() => validateDatabaseUrl("postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_test", "test", "runtime")).toThrow();
    expect(validateDatabaseUrl("postgres://davidatha_test_runtime:fake@127.0.0.1:5432/davidatha_test", "test", "runtime")).toContain("davidatha_test");
  });

  it("accepts only verified isolated Neon SSL targets for production", () => {
    expect(
      validateDatabaseUrl(
        "postgresql://davidatha_prod_runtime:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
        "production",
        "runtime",
      ),
    ).toContain("davidatha_prod");
    expect(
      validateDatabaseUrl(
        "postgresql://davidatha_prod_user:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=verify-full",
        "production",
        "migration",
      ),
    ).toContain("davidatha_prod");

    for (const badProdUrl of [
      "postgresql://davidatha_prod_runtime:fake@127.0.0.1:5432/davidatha_prod?sslmode=require",
      "postgresql://davidatha_prod_runtime:fake@untrusted.example.com/davidatha_prod?sslmode=require",
      "postgresql://davidatha_prod_runtime:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_prod",
      "postgresql://davidatha_prod_runtime:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_dev?sslmode=require",
      "postgresql://davidatha_dev_runtime:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      "postgresql://davidatha_prod_user:fake@ep-cool-host.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
    ]) {
      expect(() => validateDatabaseUrl(badProdUrl, "production", "runtime")).toThrow();
    }
  });

  it("rejects identity and privilege escalation across test and production", () => {
    const safe = { db: "davidatha_test", role: "davidatha_test_user", owner: "davidatha_test_user", rolsuper: false, rolcreatedb: false, rolcreaterole: false, rolbypassrls: false, rolreplication: false, cross_connect: false, memberships: 0, schema_create: true, db_create: true, db_temp: true };
    expect(() => validateDatabaseIdentity(safe, "test")).not.toThrow();
    const runtime = { ...safe, role: "davidatha_test_runtime", schema_create: false, db_create: false, db_temp: false };
    expect(() => validateDatabaseIdentity(runtime, "test", "runtime")).not.toThrow();
    expect(() => validateDatabaseIdentity({ ...runtime, schema_create: true }, "test", "runtime")).toThrow();
    expect(() => validateDatabaseIdentity({ ...runtime, db_create: true }, "test", "runtime")).toThrow();
    expect(() => validateDatabaseIdentity({ ...runtime, db_temp: true }, "test", "runtime")).toThrow();
    for (const change of [{ db: "davidatha_dev" }, { owner: "postgres" }, { rolsuper: true }, { rolcreatedb: true }, { rolcreaterole: true }, { rolbypassrls: true }, { rolreplication: true }, { cross_connect: true }, { memberships: 1 }]) {
      expect(() => validateDatabaseIdentity({ ...safe, ...change }, "test")).toThrow();
    }

    const prodRuntime = { ...runtime, db: "davidatha_prod", role: "davidatha_prod_runtime", owner: "davidatha_prod_user" };
    expect(() => validateDatabaseIdentity(prodRuntime, "production", "runtime")).not.toThrow();
    expect(() => validateDatabaseIdentity({ ...prodRuntime, db: "davidatha_dev" }, "production", "runtime")).toThrow();
  });

  it("enforces production origin and isolated R2 bucket when Vercel production is verified", () => {
    const validSecret = "a".repeat(64);
    expect(
      authEnvironment({
        APP_ENV: "production",
        VERCEL_ENV: "production",
        PRODUCTION_ISOLATION_VERIFIED: "true",
        BETTER_AUTH_SECRET: validSecret,
        BETTER_AUTH_URL: "https://davidatha.my.id",
      }),
    ).toMatchObject({ environment: "production", origin: "https://davidatha.my.id" });

    expect(() =>
      authEnvironment({
        APP_ENV: "production",
        VERCEL_ENV: "production",
        PRODUCTION_ISOLATION_VERIFIED: "true",
        BETTER_AUTH_SECRET: validSecret,
        BETTER_AUTH_URL: "http://127.0.0.1:3000",
      }),
    ).toThrow();

    expect(
      r2Environment({
        APP_ENV: "production",
        VERCEL_ENV: "production",
        PRODUCTION_ISOLATION_VERIFIED: "true",
        R2_ACCOUNT_ID: "b".repeat(32),
        R2_ACCESS_KEY_ID: "prod-key",
        R2_SECRET_ACCESS_KEY: "prod-secret",
        R2_BUCKET: "davidatha-prod",
      }),
    ).toMatchObject({ environment: "production", bucket: "davidatha-prod" });

    expect(() =>
      r2Environment({
        APP_ENV: "production",
        VERCEL_ENV: "production",
        PRODUCTION_ISOLATION_VERIFIED: "true",
        R2_ACCOUNT_ID: "b".repeat(32),
        R2_ACCESS_KEY_ID: "prod-key",
        R2_SECRET_ACCESS_KEY: "prod-secret",
        R2_BUCKET: "davidatha-dev",
      }),
    ).toThrow();
  });
});
