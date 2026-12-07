import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { authEnvironment } from "../src/lib/server/auth-policy.ts";
import { provisionAdministrator } from "../src/lib/server/auth-provider.ts";
import { recoverAdministrator } from "../src/lib/server/auth-recovery.ts";
import { databaseIdentityQuery, validateDatabaseIdentity, validateDatabaseUrl } from "../src/lib/server/environment.ts";

const [operation, target] = process.argv.slice(2);
let client;
let prompt;
try {
  if (!["provision", "recover"].includes(operation) || !["development", "test"].includes(target) || !process.stdin.isTTY) throw new Error("Invalid invocation");
  if (process.env.VERCEL_ENV) throw new Error("Deployment environment is not allowed");
  process.loadEnvFile(target === "test" ? ".env.test.local" : ".env.local");
  const config = authEnvironment(process.env);
  if (config.environment !== target) throw new Error("Environment mismatch");
  const connectionString = validateDatabaseUrl(process.env.DATABASE_OPERATOR_URL, config.environment, "operator");
  client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
  await client.connect();
  const other = target === "test" ? "davidatha_dev" : "davidatha_test";
  validateDatabaseIdentity((await client.query(databaseIdentityQuery, [other])).rows[0], config.environment, "operator");
  let hidden = false;
  const output = new Writable({ write(chunk, _encoding, callback) { if (!hidden) process.stdout.write(chunk); callback(); } });
  prompt = createInterface({ input: process.stdin, output, terminal: true });
  if (operation === "recover") {
    if (await prompt.question(`Type recover ${target} to revoke all sessions and reset MFA: `) !== `recover ${target}`) throw new Error("Confirmation mismatch");
    await recoverAdministrator(drizzle(client));
    console.log("Recovery recorded. Complete second-factor enrollment before protected access.");
  } else {
    const email = (await prompt.question("Administrator email: ")).trim();
    hidden = true;
    process.stdout.write("Administrator password (hidden): ");
    const password = await prompt.question("");
    process.stdout.write("\nConfirm password (hidden): ");
    const confirmation = await prompt.question("");
    process.stdout.write("\n");
    if (password !== confirmation) throw new Error("Confirmation mismatch");
    await provisionAdministrator(drizzle(client), config, { name: "Administrator", email, password });
    console.log("Administrator provisioned. Complete second-factor enrollment before protected access.");
  }
} catch {
  console.error("Auth operator command failed safely. Check the local target, role grants and input.");
  process.exitCode = 1;
} finally {
  prompt?.close();
  if (client) await client.end().catch(() => {});
}
