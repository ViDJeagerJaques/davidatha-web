import { bigint, boolean, index, integer, pgTable, text, timestamp, unique } from "drizzle-orm/pg-core";

// Fixture only. This schema is never imported by the app or its migration configuration.
const date = (name: string) => timestamp(name, { withTimezone: true });
const timestamps = {
  createdAt: date("created_at").notNull().defaultNow(),
  updatedAt: date("updated_at").notNull().defaultNow(),
};

const user = pgTable("user", {
  id: text().primaryKey(), name: text().notNull(), email: text().notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false), image: text(),
  twoFactorEnabled: boolean("two_factor_enabled").default(false), ...timestamps,
});
const userId = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });
const session = pgTable("session", {
  id: text().primaryKey(), token: text().notNull().unique(), expiresAt: date("expires_at").notNull(),
  ipAddress: text("ip_address"), userAgent: text("user_agent"), userId: userId(), ...timestamps,
}, (t) => [index().on(t.userId)]);
const account = pgTable("account", {
  id: text().primaryKey(), accountId: text("account_id").notNull(), providerId: text("provider_id").notNull(), userId: userId(),
  accessToken: text("access_token"), refreshToken: text("refresh_token"), idToken: text("id_token"), scope: text(), password: text(),
  accessTokenExpiresAt: date("access_token_expires_at"), refreshTokenExpiresAt: date("refresh_token_expires_at"), ...timestamps,
}, (t) => [index().on(t.userId), unique().on(t.providerId, t.accountId)]);
const verification = pgTable("verification", {
  id: text().primaryKey(), identifier: text().notNull(), value: text().notNull(),
  expiresAt: date("expires_at").notNull(), ...timestamps,
}, (t) => [index().on(t.identifier)]);
const twoFactor = pgTable("two_factor", {
  id: text().primaryKey(), secret: text().notNull(), backupCodes: text("backup_codes").notNull(), userId: userId(),
  verified: boolean().default(true), failedVerificationCount: integer("failed_verification_count").default(0),
  lockedUntil: date("locked_until"),
}, (t) => [index().on(t.userId), index().on(t.secret)]);

const rateLimit = pgTable("rate_limit", {
  id: text().primaryKey(), key: text().notNull().unique(), count: integer().notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const authSchema = { user, session, account, verification, twoFactor, rateLimit };
