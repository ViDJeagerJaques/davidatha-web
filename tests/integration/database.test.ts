import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { connectDatabase } from "../../src/db/connection";
import { validateDatabaseUrl } from "../../src/lib/server/environment";

describe("isolated PostgreSQL foundation", () => {
  it("enforces foreign keys and uniqueness and rolls back synthetic writes", async () => {
    if (process.env.VERCEL_ENV) throw new Error("Cloud targets disabled");
    process.loadEnvFile(".env.test.local");
    if (process.env.APP_ENV !== "test") throw new Error("Test environment required");
    const connection = await connectDatabase();
    await connection.close();
    const client = new Client({ connectionString: validateDatabaseUrl(process.env.DATABASE_URL, "test") });
    const id = randomUUID();
    await client.connect();
    try {
      const identity = await client.query("select current_database() as db, current_user as role, pg_get_userbyid(datdba) as owner from pg_database where datname=current_database()");
      expect(identity.rows[0]).toEqual({ db: "davidatha_test", role: "davidatha_test_user", owner: "davidatha_test_user" });
      await client.query("BEGIN");
      await client.query("insert into categories (id, name, domain) values ($1, $2, $3)", [id, "Synthetic category", "test"]);
      await client.query("SAVEPOINT duplicate_check");
      await expect(client.query("insert into categories (name, domain) values ($1, $2)", ["Synthetic category", "test"])).rejects.toMatchObject({ code: "23505" });
      await client.query("ROLLBACK TO SAVEPOINT duplicate_check");
      await client.query("SAVEPOINT foreign_key_check");
      await expect(client.query("insert into categories (name, domain, parent_id) values ($1, $2, $3)", ["Child", "test", randomUUID()])).rejects.toMatchObject({ code: "23503" });
      await client.query("ROLLBACK TO SAVEPOINT foreign_key_check");
      await client.query("ROLLBACK");
      const result = await client.query("select id from categories where id=$1", [id]);
      expect(result.rowCount).toBe(0);
    } finally {
      await client.query("ROLLBACK").catch(() => {});
      await client.end();
    }
  });
});
