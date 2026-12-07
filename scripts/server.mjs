import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { validateEnvironment } from "../src/lib/server/environment.ts";

const mode = process.argv[2];
const options = process.argv.slice(3);
try {
  if (!["dev", "start"].includes(mode)) throw new Error("Unsupported server mode");
  for (const [index, option] of options.entries()) {
    if (["-H", "--hostname"].includes(option) && options[index + 1] !== "127.0.0.1") throw new Error("Only loopback binding is allowed");
    if (option.startsWith("--hostname=") && option !== "--hostname=127.0.0.1") throw new Error("Only loopback binding is allowed");
    if (option.startsWith("-H") && option !== "-H") throw new Error("Use --hostname 127.0.0.1");
  }
  const file = process.env.APP_ENV === "test" ? ".env.test.local" : ".env.local";
  if (existsSync(file)) process.loadEnvFile(file);
  validateEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
} catch {
  console.error("Invalid environment; server was not started");
  process.exit(1);
}
const hasHost = options.some((option) => option === "-H" || option === "--hostname" || option.startsWith("--hostname="));
const runtimeEnv = { ...process.env, DATABASE_URL: "", DATABASE_OPERATOR_URL: "" };
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", mode, ...(hasHost ? [] : ["--hostname", "127.0.0.1"]), ...options], { stdio: "inherit", env: runtimeEnv });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("error", () => { console.error("Unable to start server"); process.exitCode = 1; });
child.on("exit", (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); });
