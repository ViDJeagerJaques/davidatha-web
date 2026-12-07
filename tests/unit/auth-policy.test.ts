import { randomBytes } from "node:crypto";
import { expect, it } from "vitest";
import { authEnvironment } from "../../src/lib/server/auth-policy";

it("rejects unsafe auth environment configuration before loading the provider", () => {
  const valid = { APP_ENV: "test", BETTER_AUTH_URL: "http://127.0.0.1:3105", BETTER_AUTH_SECRET: randomBytes(32).toString("hex") };
  expect(authEnvironment(valid).environment).toBe("test");
  expect(() => authEnvironment({ ...valid, VERCEL_ENV: "preview" })).toThrow();
  expect(() => authEnvironment({ ...valid, BETTER_AUTH_SECRET: undefined })).toThrow();
  for (const origin of ["http://0.0.0.0:3105", "https://example.invalid:3105", "http://127.0.0.1:3105/api/auth", "http://127.0.0.1:3105?test=true"]) {
    expect(() => authEnvironment({ ...valid, BETTER_AUTH_URL: origin })).toThrow();
  }
});
