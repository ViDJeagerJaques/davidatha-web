export type LocalEnvironment = "development" | "test";

/** Preview and production are disabled until isolated resources are verified. */
export function validateEnvironment(value: string | undefined, vercelEnvironment?: string): LocalEnvironment {
  if (vercelEnvironment) throw new Error("Vercel environments are disabled until isolation is verified");
  if (value === "development" || value === "test") return value;
  throw new Error("APP_ENV must be development or test; preview and production are disabled");
}

export function validateDatabaseUrl(value: string | undefined, environment: LocalEnvironment): string {
  if (!value) throw new Error("DATABASE_URL is required for database operations");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Invalid DATABASE_URL"); }
  const expected = environment === "test" ? "/davidatha_test" : "/davidatha_dev";
  const expectedRole = environment === "test" ? "davidatha_test_user" : "davidatha_dev_user";
  if (url.username !== expectedRole || !["postgres:", "postgresql:"].includes(url.protocol) || url.hostname !== "127.0.0.1" || url.port !== "5432" || url.pathname !== expected || url.search || url.hash || !url.username || !url.password) {
    throw new Error("Database target is not an approved isolated local target");
  }
  return value;
}
