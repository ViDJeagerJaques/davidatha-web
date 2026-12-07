import { expect, it } from "vitest";
import { canonicalAuthRequest } from "../../src/lib/server/auth-http";

const origin = "http://127.0.0.1:3105";

it("uses the canonical origin after Next rewrites a local request URL", async () => {
  const path = "/api/auth/sign-in/email";
  const request = new Request(`http://localhost:3105${path}`, {
    method: "POST", headers: { host: "127.0.0.1:3105", origin, cookie: "fixture=opaque" }, body: "{}",
  });
  const normalized = canonicalAuthRequest(request, origin);
  expect(normalized?.url).toBe(`${origin}${path}`);
  expect(normalized?.headers.get("origin")).toBe(origin);
  expect(normalized?.headers.get("cookie")).toBe("fixture=opaque");
  expect(await normalized?.text()).toBe("{}");
});

it("rejects an untrusted Host, scheme, internal hostname or port", () => {
  const spoofed = new Request(`${origin}/api/auth/get-session`, {
    headers: { host: "localhost:3105", "x-forwarded-host": "127.0.0.1:3105" },
  });
  expect(canonicalAuthRequest(spoofed, origin)).toBeNull();
  for (const base of ["https://localhost:3105", "http://localhost:3106", "http://other.invalid:3105"]) {
    expect(canonicalAuthRequest(new Request(`${base}/api/auth/get-session`, {
      headers: { host: "127.0.0.1:3105" },
    }), origin)).toBeNull();
  }
});
