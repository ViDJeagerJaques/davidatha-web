import { validateEnvironment } from "./environment.ts";

export const sessionLifetimeSeconds = 8 * 60 * 60;
export const challengeLifetimeSeconds = 5 * 60;
export const freshFactorSeconds = 10 * 60;

export function authEnvironment(values: Readonly<Record<string, string | undefined>>) {
  const environment = validateEnvironment(values.APP_ENV, values.VERCEL_ENV, {
    productionResourcesVerified: values.PRODUCTION_ISOLATION_VERIFIED === "true",
  });
  const secret = values.BETTER_AUTH_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error("Invalid auth secret configuration");
  let origin: URL;
  try { origin = new URL(values.BETTER_AUTH_URL ?? ""); }
  catch { throw new Error("Invalid auth origin configuration"); }
  if (environment === "production") {
    if (origin.protocol !== "https:" || origin.hostname !== "davidatha.my.id" || origin.origin !== values.BETTER_AUTH_URL) {
      throw new Error("Invalid production auth origin configuration");
    }
    return { environment, origin: origin.origin, secret };
  }
  if (!["http:", "https:"].includes(origin.protocol) || origin.hostname !== "127.0.0.1" ||
      !origin.port || origin.origin !== values.BETTER_AUTH_URL) throw new Error("Invalid auth origin configuration");
  return { environment, origin: origin.origin, secret };
}

export type AuthConfig = ReturnType<typeof authEnvironment>;
