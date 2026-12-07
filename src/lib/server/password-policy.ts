export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_PASSWORD_BYTES = 256;

export type PasswordValidationResult =
  | { ok: true }
  | { ok: false; code: "INVALID_PASSWORD_LENGTH" | "PASSWORD_TOO_LARGE_BYTES" | "PASSWORD_UNCHANGED" };

/**
 * Validate administrator password policy (SEC-04):
 * - 12..128 Unicode characters, passphrases, spaces, and Unicode allowed.
 * - No silent truncation or unnecessary composition rules.
 * - Bounded UTF-8 byte length for scrypt hashing safety.
 */
export function validatePasswordPolicy(
  newPassword: string,
  currentPassword?: string,
): PasswordValidationResult {
  if (typeof newPassword !== "string") {
    return { ok: false, code: "INVALID_PASSWORD_LENGTH" };
  }
  const charLength = [...newPassword].length;
  if (charLength < MIN_PASSWORD_LENGTH || charLength > MAX_PASSWORD_LENGTH) {
    return { ok: false, code: "INVALID_PASSWORD_LENGTH" };
  }
  if (Buffer.byteLength(newPassword, "utf8") > MAX_PASSWORD_BYTES) {
    return { ok: false, code: "PASSWORD_TOO_LARGE_BYTES" };
  }
  if (currentPassword !== undefined && newPassword === currentPassword) {
    return { ok: false, code: "PASSWORD_UNCHANGED" };
  }
  return { ok: true };
}
