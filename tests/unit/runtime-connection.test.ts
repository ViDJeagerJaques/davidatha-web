import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { databaseIdentityQuery, type DatabaseIdentity } from "../../src/lib/server/environment";

const { connect, query, end } = vi.hoisted(() => ({ connect: vi.fn(), query: vi.fn(), end: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("pg", async (importOriginal) => {
  const actual = await importOriginal<typeof import("pg")>();
  class MockClient {
    connect = connect;
    query = query;
    end = end;
  }
  return { ...actual, Client: MockClient, default: { ...actual.default, Client: MockClient } };
});

import { connectDatabase } from "../../src/db/connection";

type Grants = { usage: boolean; required: boolean; excessive: boolean };
type Environment = "production" | "test" | "development";

const UNAVAILABLE = "Database connection unavailable or target invalid";
const GRANTS_MARKER = "has_schema_privilege(current_user, 'public', 'USAGE')";
const FALLBACK_MARKER = "false as cross_connect";
const CROSS_CONNECT_EXPRESSION = "has_database_privilege(current_user, $1, 'CONNECT')";

const ROLE_FLAGS = {
  rolsuper: false,
  rolcreatedb: false,
  rolcreaterole: false,
  rolbypassrls: false,
  rolreplication: false,
  cross_connect: false,
  memberships: 0,
  schema_create: false,
  db_create: false,
  db_temp: false,
} as const;

const TARGETS: Record<
  Environment,
  { runtimeUrl: string; otherDb: string; identity: DatabaseIdentity }
> = {
  production: {
    runtimeUrl:
      "postgresql://davidatha_prod_runtime:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
    otherDb: "davidatha_test",
    identity: { db: "davidatha_prod", role: "davidatha_prod_runtime", owner: "davidatha_prod_user", ...ROLE_FLAGS },
  },
  test: {
    runtimeUrl: "postgresql://davidatha_test_runtime:fake@127.0.0.1:5432/davidatha_test",
    otherDb: "davidatha_dev",
    identity: { db: "davidatha_test", role: "davidatha_test_runtime", owner: "davidatha_test_user", ...ROLE_FLAGS },
  },
  development: {
    runtimeUrl: "postgresql://davidatha_dev_runtime:fake@127.0.0.1:5432/davidatha_dev",
    otherDb: "davidatha_test",
    identity: { db: "davidatha_dev", role: "davidatha_dev_runtime", owner: "davidatha_dev_user", ...ROLE_FLAGS },
  },
};

const VALID_GRANTS: Grants = { usage: true, required: true, excessive: false };

/** The exact shape node-postgres reports for PostgreSQL SQLSTATE 3D000 (undefined_database). */
function undefinedDatabaseError(name: string): Error & { code: string } {
  return Object.assign(new Error(`database "${name}" does not exist`), { code: "3D000" });
}

function setEnvironment(environment: Environment, overrides: Record<string, string | undefined> = {}) {
  vi.stubEnv("APP_ENV", environment);
  vi.stubEnv("PRODUCTION_ISOLATION_VERIFIED", environment === "production" ? "true" : undefined);
  vi.stubEnv("DATABASE_RUNTIME_URL", TARGETS[environment].runtimeUrl);
  vi.stubEnv("VERCEL_ENV", undefined);
  for (const [name, value] of Object.entries(overrides)) vi.stubEnv(name, value);
}

/** Routes the statements connectDatabase() sends; any other statement fails the test. */
function database(options: {
  firstIdentityError?: unknown;
  fallbackError?: unknown;
  grantsError?: unknown;
  identityRows?: Array<Partial<DatabaseIdentity> | undefined>;
  grantRows?: Array<Partial<Grants>>;
} = {}) {
  const identityRows = options.identityRows ?? [TARGETS.production.identity];
  query.mockImplementation(async (sql: string) => {
    if (sql === databaseIdentityQuery) {
      if (options.firstIdentityError !== undefined) throw options.firstIdentityError;
      return { rows: identityRows };
    }
    if (sql.includes(FALLBACK_MARKER)) {
      if (options.fallbackError !== undefined) throw options.fallbackError;
      return { rows: identityRows };
    }
    if (sql.includes(GRANTS_MARKER)) {
      if (options.grantsError !== undefined) throw options.grantsError;
      return { rows: options.grantRows ?? [VALID_GRANTS] };
    }
    throw new Error("Unexpected statement sent to the database");
  });
}

const statements = () => query.mock.calls.map(([sql]) => String(sql));

describe("runtime database connection", () => {
  beforeEach(() => {
    connect.mockReset();
    query.mockReset();
    end.mockReset();
    connect.mockResolvedValue(undefined);
    end.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("recovers from SQLSTATE 3D000 on the identity query by retrying without the comparison database", async () => {
    setEnvironment("production");
    database({ firstIdentityError: undefinedDatabaseError("davidatha_test") });

    const connection = await connectDatabase();

    expect(query).toHaveBeenNthCalledWith(1, databaseIdentityQuery, ["davidatha_test"]);
    expect(query.mock.calls[1]).toEqual([expect.stringContaining(FALLBACK_MARKER)]);
    expect(statements()[1]).not.toContain(CROSS_CONNECT_EXPRESSION);
    expect(statements()[2]).toContain(GRANTS_MARKER);
    expect(connect).toHaveBeenCalledTimes(1);
    expect(end).not.toHaveBeenCalled();

    await connection.close();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("connects without the fallback when the identity query succeeds", async () => {
    setEnvironment("production");
    database();

    const connection = await connectDatabase();

    expect(query).toHaveBeenCalledTimes(2);
    expect(query).toHaveBeenNthCalledWith(1, databaseIdentityQuery, ["davidatha_test"]);
    expect(statements().some((sql) => sql.includes(FALLBACK_MARKER))).toBe(false);
    expect(connection.db).toBeDefined();

    await connection.close();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("rejects every error other than 3D000 on the identity query without retrying", async () => {
    setEnvironment("production");
    const errors: unknown[] = [
      Object.assign(new Error('permission denied for database "davidatha_test"'), { code: "42501" }),
      Object.assign(new Error("connection terminated"), { code: "08006" }),
      Object.assign(new Error("password authentication failed"), { code: "28P01" }),
      Object.assign(new Error('relation "pg_database" does not exist'), { code: "42P01" }),
      Object.assign(new Error("cannot connect now"), { code: "57P03" }),
      Object.assign(new Error("not the undefined_database code"), { code: "3D001" }),
      new Error("socket hang up"),
      "3D000",
      null,
    ];

    for (const error of errors) {
      query.mockClear();
      end.mockClear();
      database({ firstIdentityError: error });

      await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
      expect(query).toHaveBeenCalledTimes(1);
      expect(end).toHaveBeenCalledTimes(1);
    }
  });

  it("still rejects a wrong identity, with and without the 3D000 fallback", async () => {
    setEnvironment("production");
    const changes: Array<Partial<DatabaseIdentity>> = [
      { db: "neondb" },
      { role: "davidatha_prod_user" },
      { owner: "postgres" },
      { rolsuper: true },
      { rolcreatedb: true },
      { rolcreaterole: true },
      { rolbypassrls: true },
      { rolreplication: true },
      { memberships: 1 },
      { schema_create: true },
      { db_create: true },
      { db_temp: true },
    ];

    for (const fallback of [false, true]) {
      for (const change of changes) {
        query.mockClear();
        end.mockClear();
        database({
          firstIdentityError: fallback ? undefinedDatabaseError("davidatha_test") : undefined,
          identityRows: [{ ...TARGETS.production.identity, ...change }],
        });

        await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
        expect(query).toHaveBeenCalledTimes(fallback ? 2 : 1);
        expect(end).toHaveBeenCalledTimes(1);
      }

      for (const identityRows of [[], [undefined]]) {
        query.mockClear();
        end.mockClear();
        database({
          firstIdentityError: fallback ? undefinedDatabaseError("davidatha_test") : undefined,
          identityRows,
        });

        await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
        expect(query).toHaveBeenCalledTimes(fallback ? 2 : 1);
        expect(end).toHaveBeenCalledTimes(1);
      }
    }
  });

  it("still rejects a cross-connect grant when the comparison database exists", async () => {
    setEnvironment("production");
    database({ identityRows: [{ ...TARGETS.production.identity, cross_connect: true }] });

    await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
    expect(query).toHaveBeenCalledTimes(1);
    expect(statements().some((sql) => sql.includes(FALLBACK_MARKER))).toBe(false);
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("still rejects missing USAGE or required table grants, with and without the fallback", async () => {
    setEnvironment("production");
    const missing: Array<Partial<Grants>> = [{ usage: false }, { required: false }, { usage: false, required: false }];

    for (const fallback of [false, true]) {
      for (const grants of [...missing, ...missing.map((partial) => ({ ...VALID_GRANTS, ...partial }))]) {
        query.mockClear();
        end.mockClear();
        database({
          firstIdentityError: fallback ? undefinedDatabaseError("davidatha_test") : undefined,
          grantRows: [grants],
        });

        await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
        expect(query).toHaveBeenCalledTimes(fallback ? 3 : 2);
        expect(statements().at(-1)).toContain(GRANTS_MARKER);
        expect(end).toHaveBeenCalledTimes(1);
      }

      query.mockClear();
      end.mockClear();
      database({
        firstIdentityError: fallback ? undefinedDatabaseError("davidatha_test") : undefined,
        grantRows: [],
      });

      await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
      expect(query).toHaveBeenCalledTimes(fallback ? 3 : 2);
      expect(end).toHaveBeenCalledTimes(1);
    }
  });

  it("still rejects excessive table grants, with and without the fallback", async () => {
    setEnvironment("production");

    for (const fallback of [false, true]) {
      query.mockClear();
      end.mockClear();
      database({
        firstIdentityError: fallback ? undefinedDatabaseError("davidatha_test") : undefined,
        grantRows: [{ ...VALID_GRANTS, excessive: true }],
      });

      await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
      expect(query).toHaveBeenCalledTimes(fallback ? 3 : 2);
      expect(statements().at(-1)).toContain(GRANTS_MARKER);
      expect(end).toHaveBeenCalledTimes(1);
    }
  });

  it("fails closed when the fallback identity query also fails", async () => {
    setEnvironment("production");
    const errors = [
      undefinedDatabaseError("davidatha_test"),
      Object.assign(new Error("connection terminated"), { code: "08006" }),
    ];

    for (const fallbackError of errors) {
      query.mockClear();
      end.mockClear();
      database({ firstIdentityError: undefinedDatabaseError("davidatha_test"), fallbackError });

      await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
      expect(query).toHaveBeenCalledTimes(2);
      expect(end).toHaveBeenCalledTimes(1);
    }
  });

  it("does not retry a 3D000 raised outside the identity query", async () => {
    setEnvironment("production");
    database({ grantsError: undefinedDatabaseError("davidatha_test") });

    await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
    expect(query).toHaveBeenCalledTimes(2);
    expect(statements().some((sql) => sql.includes(FALLBACK_MARKER))).toBe(false);
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("applies the same fallback for the development and test environments", async () => {
    for (const environment of ["development", "test"] as const) {
      query.mockClear();
      end.mockClear();
      setEnvironment(environment);
      database({
        firstIdentityError: undefinedDatabaseError(TARGETS[environment].otherDb),
        identityRows: [TARGETS[environment].identity],
      });

      const connection = await connectDatabase();

      expect(query).toHaveBeenNthCalledWith(1, databaseIdentityQuery, [TARGETS[environment].otherDb]);
      expect(query.mock.calls[1]).toEqual([expect.stringContaining(FALLBACK_MARKER)]);
      expect(statements()[2]).toContain(GRANTS_MARKER);

      await connection.close();
      expect(end).toHaveBeenCalledTimes(1);
    }
  });

  it("still validates the environment and target before connecting", async () => {
    const invalid: Array<Record<string, string | undefined>> = [
      { PRODUCTION_ISOLATION_VERIFIED: "false" },
      { PRODUCTION_ISOLATION_VERIFIED: undefined },
      { APP_ENV: "preview" },
      { APP_ENV: undefined },
      { VERCEL_ENV: "preview" },
      { DATABASE_RUNTIME_URL: undefined },
      {
        DATABASE_RUNTIME_URL:
          "postgresql://davidatha_prod_runtime:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_dev?sslmode=require",
      },
      {
        DATABASE_RUNTIME_URL:
          "postgresql://davidatha_prod_user:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_prod?sslmode=require",
      },
      {
        DATABASE_RUNTIME_URL: "postgresql://davidatha_prod_runtime:fake@127.0.0.1:5432/davidatha_prod?sslmode=require",
      },
      {
        DATABASE_RUNTIME_URL:
          "postgresql://davidatha_prod_runtime:fake@ep-sample-123456.ap-southeast-1.aws.neon.tech/davidatha_prod",
      },
    ];

    for (const overrides of invalid) {
      setEnvironment("production", overrides);

      await expect(connectDatabase()).rejects.toThrow();
      expect(connect).not.toHaveBeenCalled();
      expect(query).not.toHaveBeenCalled();
    }
  });

  it("fails closed and releases the client when the initial connection fails", async () => {
    setEnvironment("production");
    connect.mockRejectedValue(Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }));

    await expect(connectDatabase()).rejects.toThrow(UNAVAILABLE);
    expect(query).not.toHaveBeenCalled();
    expect(end).toHaveBeenCalledTimes(1);
  });
});
