import { randomUUID } from "node:crypto";

export function cmsKey(issuedAt = Date.now()) {
  return `${issuedAt}.${randomUUID()}`;
}
