import { describe, expect, it } from "vitest";
import { validateDatabaseIdentity, validateDatabaseUrl, validateEnvironment } from "../../src/lib/server/environment";

describe("environment isolation", () => {
  it("rejects missing and unsupported environments", () => {
    for (const value of [undefined, "preview", "production", "invalid"]) expect(() => validateEnvironment(value)).toThrow();
    expect(() => validateEnvironment("development", "production")).toThrow();
    expect(validateEnvironment("development")).toBe("development");
    expect(validateEnvironment("test")).toBe("test");
  });
  it("rejects absent, remote and cross-environment database targets", () => {
    for (const value of [undefined, "invalid", "postgres://davidatha_test_user:fake@remote.example:5432/davidatha_test", "postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_dev", "postgres://davidatha_dev_user:fake@127.0.0.1:5432/davidatha_test"]) expect(() => validateDatabaseUrl(value, "test")).toThrow();
    expect(validateDatabaseUrl("postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_test", "test")).toContain("davidatha_test");
    expect(() => validateDatabaseUrl("postgres://davidatha_test_user:fake@127.0.0.1:5432/davidatha_test", "test", "runtime")).toThrow();
    expect(validateDatabaseUrl("postgres://davidatha_test_runtime:fake@127.0.0.1:5432/davidatha_test", "test", "runtime")).toContain("davidatha_test");
  });
  it("rejects identity and privilege escalation", () => {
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
  });
});
