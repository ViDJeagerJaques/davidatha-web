import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { provisionAdministrator } from "../src/lib/server/auth-provider.ts";
import {
  assertNoExistingAdmin,
  ensureDistributionHoldActive,
  validateOperatorPasswordInput,
  validateProdAuthOperatorEnv,
  verifyProdOperatorIdentity,
} from "../src/lib/server/prod-auth-operator.ts";

let client;
let prompt;
try {
  if (process.argv.length > 2) {
    throw new Error("CLI arguments are not permitted");
  }
  const config = validateProdAuthOperatorEnv(process.env, {
    isTTY: Boolean(process.stdin.isTTY),
  });

  client = new Client({
    connectionString: config.connectionString,
    connectionTimeoutMillis: 10_000,
  });
  await client.connect();

  await verifyProdOperatorIdentity(client);
  await assertNoExistingAdmin(client);

  let hidden = false;
  const output = new Writable({
    write(chunk, _encoding, callback) {
      if (!hidden) process.stdout.write(chunk);
      callback();
    },
  });
  prompt = createInterface({ input: process.stdin, output, terminal: true });

  const email = (await prompt.question("Production administrator email: ")).trim();
  if (!email || !email.includes("@")) {
    throw new Error("Valid administrator email is required");
  }

  hidden = true;
  process.stdout.write("Administrator password (hidden, min 12 chars): ");
  const password = await prompt.question("");
  process.stdout.write("\nConfirm password (hidden): ");
  const confirmation = await prompt.question("");
  process.stdout.write("\n");
  hidden = false;

  validateOperatorPasswordInput(password, confirmation);

  await provisionAdministrator(drizzle(client), config.authConfig, {
    name: "Administrator",
    email,
    password,
  });

  const hold = await ensureDistributionHoldActive(client);
  console.log("Production administrator provisioned.");
  console.log("Administrator email:", email);
  console.log("distribution_hold active:", hold.active);
  console.log("Next manual step: after Vercel deploy, sign in at https://davidatha.my.id/admin/login, enroll TOTP MFA, and store single-use recovery codes offline.");
} catch (error) {
  const safeReason =
    error instanceof Error && error.message && !error.message.includes("postgres")
      ? error.message
      : "Operator command aborted fail-closed";
  const sqlState =
    error && typeof error === "object" && "code" in error && typeof error.code === "string"
      ? ` (SQLSTATE ${error.code})`
      : "";
  console.error(`Production auth operator failed safely: ${safeReason}${sqlState}. Check target, grants, and input.`);
  process.exitCode = 1;
} finally {
  prompt?.close();
  if (client) {
    await client.end().catch(() => {});
  }
}
