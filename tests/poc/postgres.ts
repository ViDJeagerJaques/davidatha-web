import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { Client } from "pg";

const password = () => randomBytes(32).toString("hex");
const host = "127.0.0.1";

async function availablePort() {
  const server = createServer();
  await new Promise<void>((resolve, reject) => server.once("error", reject).listen(0, host, resolve));
  const address = server.address();
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (!address || typeof address === "string") throw new Error("Could not allocate disposable PostgreSQL port");
  return address.port;
}

export async function disposablePostgres(bin: string) {
  const port = await availablePort();
  const temp = await realpath(tmpdir());
  const root = await realpath(await mkdtemp(join(temp, "task010-pg-")));
  if (dirname(root) !== temp || !basename(root).startsWith("task010-pg-")) {
    throw new Error("Unexpected disposable PostgreSQL directory");
  }
  const data = join(root, "data");
  const passwordFile = join(root, "init-password");
  const adminPassword = password();
  const command = async (name: string, args: string[]) => {
    const failure = () => new Error(`Disposable PostgreSQL command failed: ${name} ${args[0]}`);
    await new Promise<void>((resolve, reject) => {
      const child = spawn(join(bin, process.platform === "win32" ? `${name}.exe` : name), args, {
        cwd: root, stdio: "ignore", windowsHide: true, timeout: 45000,
      });
      child.once("error", () => reject(failure()));
      child.once("exit", (code) => code === 0 ? resolve() : reject(failure()));
    });
  };
  const client = (database: string, user: string, secret: string) =>
    new Client({ host, port, database, user, password: secret, connectionTimeoutMillis: 3000 });
  const close = async () => {
    await command("pg_ctl", ["stop", "-D", data, "-m", "fast", "-w"]);
    // The only removal target is the directory allocated by mkdtemp above.
    await rm(root, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
  };

  await writeFile(passwordFile, adminPassword, { mode: 0o600 });
  try {
    await command("initdb", ["-D", data, "-U", "poc_super", "-A", "scram-sha-256", "--pwfile", passwordFile, "--no-locale", "-E", "UTF8"]);
  } finally {
    await rm(passwordFile, { force: true });
  }
  await command("pg_ctl", ["start", "-D", data, "-l", join(root, "postgres.log"), "-o", `-h ${host} -p ${port}`, "-w"]);
  async function provision(environment: "dev" | "test") {
    const database = `auth_poc_${environment}`;
    const owner = `${environment}_owner`;
    const runtime = `${environment}_runtime`;
    const operator = `${environment}_operator`;
    const ownerPassword = password();
    const runtimePassword = password();
    const operatorPassword = password();
    const admin = client("postgres", "poc_super", adminPassword);
    await admin.connect();
    try {
      // Identifiers are from the fixed union above and passwords are generated hex.
      await admin.query(`CREATE ROLE ${owner} LOGIN PASSWORD '${ownerPassword}'; CREATE ROLE ${runtime} LOGIN PASSWORD '${runtimePassword}'`);
      await admin.query(`CREATE ROLE ${operator} LOGIN PASSWORD '${operatorPassword}'`);
      await admin.query(`CREATE DATABASE ${database} OWNER ${owner}`);
      await admin.query(`REVOKE CONNECT, TEMPORARY ON DATABASE ${database} FROM PUBLIC; GRANT CONNECT ON DATABASE ${database} TO ${runtime}`);
      await admin.query(`GRANT CONNECT ON DATABASE ${database} TO ${operator}`);
    } finally { await admin.end(); }
    const login = (db = database) => client(db, runtime, runtimePassword);
    return { database, owner: client(database, owner, ownerPassword), login, runtime, operator, operatorLogin: () => client(database, operator, operatorPassword) };
  }
  return { close, provision };
}
