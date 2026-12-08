import "server-only";
import { createHash } from "node:crypto";

export type ExternalMutationIdentity =
  | { operation: "media.finalize"; assetId: string; finalObjectIdentity: string; sha256: string }
  | { operation: "backup.register"; backupId: string; scope: string; manifestSha256: string };

/** Inputs must come from authenticated, server-verified records in the selected environment. */
export function externalMutationDigest(identity: ExternalMutationIdentity): string {
  const fields = identity.operation === "media.finalize"
    ? [identity.assetId, identity.finalObjectIdentity, identity.sha256]
    : [identity.backupId, identity.scope, identity.manifestSha256];
  if (!fields[0].trim() || !fields[1].trim() || fields[2].length !== 64 || !/^[a-f0-9]{64}$/i.test(fields[2])) {
    throw new Error("Invalid verified operation identity");
  }
  return createHash("sha256")
    .update(JSON.stringify(["external-mutation-v1", identity.operation, fields[0], fields[1], fields[2].toLowerCase()]))
    .digest("hex");
}

export function reconcileExternalMutation(
  requested: ExternalMutationIdentity | { operation: "restore" },
  verified?: ExternalMutationIdentity,
): "reconcile" | "return_verified" | "conflict" {
  if (requested.operation === "restore" || !verified) return "reconcile";
  return externalMutationDigest(requested) === externalMutationDigest(verified) ? "return_verified" : "conflict";
}
