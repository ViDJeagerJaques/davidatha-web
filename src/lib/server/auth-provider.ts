import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { authSchema } from "../../db/auth-schema.ts";
import { freshFactorSeconds, sessionLifetimeSeconds, type AuthConfig } from "./auth-policy.ts";

function configureAuth(db: NodePgDatabase, config: AuthConfig, operator: boolean) {
  return betterAuth({
    appName: "Personal Digital Ecosystem", baseURL: config.origin, secret: config.secret,
    database: drizzleAdapter(db, { provider: "pg", schema: authSchema, transaction: true }),
    emailAndPassword: { enabled: true, disableSignUp: !operator, autoSignIn: !operator },
    session: { expiresIn: sessionLifetimeSeconds, freshAge: freshFactorSeconds, disableSessionRefresh: true, cookieCache: { enabled: false } },
    advanced: { cookiePrefix: `davidatha-${config.environment}` },
    logger: { disabled: true },
  });
}

export const runtimeAuth = (db: NodePgDatabase, config: AuthConfig) => configureAuth(db, config, false);

export async function provisionAdministrator(db: NodePgDatabase, config: AuthConfig, identity: { name: string; email: string; password: string }) {
  // The singleton database index also enforces this invariant for concurrent operators.
  const existing = await db.select({ id: authSchema.user.id }).from(authSchema.user).limit(1);
  if (existing.length) throw new Error("Administrator already exists");
  const result = await configureAuth(db, config, true).api.signUpEmail({ body: identity });
  if (result.token) throw new Error("Operator provisioning unexpectedly issued a session");
}
