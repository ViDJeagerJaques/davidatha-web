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
  });
  it("rejects identity and privilege escalation", () => {
    const safe = { db: "davidatha_test", role: "davidatha_test_user", owner: "davidatha_test_user", rolsuper: false, rolcreatedb: false, rolcreaterole: false, rolbypassrls: false, rolreplication: false, cross_connect: false, memberships: 0 };
    expect(() => validateDatabaseIdentity(safe, "test")).not.toThrow();
    for (const change of [{ db: "davidatha_dev" }, { owner: "postgres" }, { rolsuper: true }, { rolcreatedb: true }, { rolcreaterole: true }, { rolbypassrls: true }, { rolreplication: true }, { cross_connect: true }, { memberships: 1 }]) {
      expect(() => validateDatabaseIdentity({ ...safe, ...change }, "test")).toThrow();
    }
  });
});
