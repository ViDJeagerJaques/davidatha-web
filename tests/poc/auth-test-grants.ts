import type { Client } from "pg";

export async function grantAuthFixture(target: { owner: Client; operator: string; runtime: string }) {
  const { owner, operator, runtime } = target;
  if (!/^(dev|test)_operator$/.test(operator) || !/^(dev|test)_runtime$/.test(runtime)) throw new Error("Unexpected fixture role");
  await owner.query(`GRANT USAGE ON SCHEMA public TO ${operator}, ${runtime};
    GRANT SELECT, INSERT ON "user", account TO ${operator};
    GRANT UPDATE (two_factor_enabled, updated_at) ON "user" TO ${operator}, ${runtime};
    GRANT SELECT ON "user", account TO ${runtime};
    GRANT UPDATE (password, updated_at) ON account TO ${runtime};
    GRANT SELECT, INSERT, DELETE ON session TO ${runtime};
    GRANT UPDATE (second_factor_at) ON session TO ${runtime};
    GRANT SELECT, INSERT, UPDATE, DELETE ON verification TO ${runtime};
    GRANT SELECT, INSERT, UPDATE ON two_factor TO ${runtime};
    GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limit TO ${runtime};
    GRANT SELECT, INSERT ON audit_logs TO ${runtime};
    GRANT SELECT, INSERT, UPDATE ON website_settings TO ${runtime};
    GRANT SELECT, DELETE ON session, verification, two_factor TO ${operator};
    GRANT INSERT ON auth_recovery_event TO ${operator}`);
}
