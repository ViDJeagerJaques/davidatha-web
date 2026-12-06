import { describe, expect, it } from "vitest";
import { validateDatabaseUrl, validateEnvironment } from "../../src/lib/server/environment";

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
});
