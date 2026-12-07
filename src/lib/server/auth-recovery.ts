import { eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { randomUUID } from "node:crypto";
import { authRecoveryEvent, session, twoFactor, user, verification } from "../../db/auth-schema.ts";
import { authLock } from "./auth-http.ts";

export async function recoverAdministrator(db: NodePgDatabase) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${authLock})`);
    const [administrator] = await tx.select({ id: user.id }).from(user).limit(1);
    if (!administrator) throw new Error("Administrator does not exist");
    await tx.delete(session).where(eq(session.userId, administrator.id));
    // The only installed authentication provider belongs to the singleton administrator.
    await tx.delete(verification);
    await tx.delete(twoFactor).where(eq(twoFactor.userId, administrator.id));
    await tx.update(user).set({ twoFactorEnabled: false, updatedAt: new Date() }).where(eq(user.id, administrator.id));
    await tx.insert(authRecoveryEvent).values({ id: randomUUID(), userId: administrator.id, operatorRole: sql`current_user` });
  });
}
