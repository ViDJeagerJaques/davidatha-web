const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SocialLinkInput = {
  platform: string;
  label: string;
  url: string;
  sortOrder?: number;
};

export type CertificateInput = {
  title: string;
  issuer: string;
  issuedDate?: string | null;
  credentialUrl?: string | null;
  evidenceId?: string | null;
  sortOrder?: number;
};

export type ContactMethodInput = {
  methodType: string;
  label: string;
  value: string;
  publicAllowed: boolean;
  sortOrder?: number;
};

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512 || CONTROL_CHAR_REGEX.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === "https:" || parsed.protocol === "http:") && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isSafeContactValue(methodType: string, raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 256 || CONTROL_CHAR_REGEX.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:")) {
    return false;
  }
  if (methodType === "email") {
    return EMAIL_REGEX.test(trimmed);
  }
  if (methodType === "website") {
    return isSafeHttpUrl(trimmed);
  }
  return true;
}

export function validateSocialLinks(
  raw: unknown,
): { ok: true; items: Array<Required<SocialLinkInput>> } | { ok: false } {
  if (!Array.isArray(raw) || raw.length > 20) return { ok: false };
  const items: Array<Required<SocialLinkInput>> = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return { ok: false };
    const rec = entry as Record<string, unknown>;
    const platform = typeof rec.platform === "string" ? rec.platform.trim() : "";
    const label = typeof rec.label === "string" ? rec.label.trim() : "";
    const url = typeof rec.url === "string" ? rec.url.trim() : "";
    const sortOrder = rec.sortOrder === undefined ? i : rec.sortOrder;
    if (
      !platform ||
      platform.length > 40 ||
      CONTROL_CHAR_REGEX.test(platform) ||
      !label ||
      label.length > 80 ||
      CONTROL_CHAR_REGEX.test(label) ||
      !isSafeHttpUrl(url) ||
      typeof sortOrder !== "number" ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return { ok: false };
    }
    items.push({ platform, label, url, sortOrder });
  }
  return { ok: true, items };
}

export function validateCertificates(
  raw: unknown,
): { ok: true; items: Array<{ title: string; issuer: string; issuedDate: string | null; credentialUrl: string | null; evidenceId: string | null; sortOrder: number }> } | { ok: false } {
  if (!Array.isArray(raw) || raw.length > 30) return { ok: false };
  const items: Array<{
    title: string;
    issuer: string;
    issuedDate: string | null;
    credentialUrl: string | null;
    evidenceId: string | null;
    sortOrder: number;
  }> = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return { ok: false };
    const rec = entry as Record<string, unknown>;
    const title = typeof rec.title === "string" ? rec.title.trim() : "";
    const issuer = typeof rec.issuer === "string" ? rec.issuer.trim() : "";
    const issuedDate = typeof rec.issuedDate === "string" && rec.issuedDate.trim() ? rec.issuedDate.trim() : null;
    const credentialUrlRaw =
      typeof rec.credentialUrl === "string" && rec.credentialUrl.trim() ? rec.credentialUrl.trim() : null;
    const evidenceId = typeof rec.evidenceId === "string" && rec.evidenceId.trim() ? rec.evidenceId.trim().toLowerCase() : null;
    const sortOrder = rec.sortOrder === undefined ? i : rec.sortOrder;

    if (
      !title ||
      title.length > 160 ||
      CONTROL_CHAR_REGEX.test(title) ||
      !issuer ||
      issuer.length > 120 ||
      CONTROL_CHAR_REGEX.test(issuer) ||
      (issuedDate !== null && (issuedDate.length > 40 || CONTROL_CHAR_REGEX.test(issuedDate))) ||
      (credentialUrlRaw !== null && !isSafeHttpUrl(credentialUrlRaw)) ||
      (evidenceId !== null && !UUID_REGEX.test(evidenceId)) ||
      typeof sortOrder !== "number" ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return { ok: false };
    }
    items.push({ title, issuer, issuedDate, credentialUrl: credentialUrlRaw, evidenceId, sortOrder });
  }
  return { ok: true, items };
}

export function validateContactMethods(
  raw: unknown,
): { ok: true; items: Array<Required<ContactMethodInput>> } | { ok: false } {
  if (!Array.isArray(raw) || raw.length > 20) return { ok: false };
  const items: Array<Required<ContactMethodInput>> = [];
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return { ok: false };
    const rec = entry as Record<string, unknown>;
    const methodType = typeof rec.methodType === "string" ? rec.methodType.trim().toLowerCase() : "";
    const label = typeof rec.label === "string" ? rec.label.trim() : "";
    const value = typeof rec.value === "string" ? rec.value.trim() : "";
    const publicAllowed = rec.publicAllowed;
    const sortOrder = rec.sortOrder === undefined ? i : rec.sortOrder;

    if (
      !["email", "website", "matrix", "other"].includes(methodType) ||
      !label ||
      label.length > 80 ||
      CONTROL_CHAR_REGEX.test(label) ||
      !isSafeContactValue(methodType, value) ||
      typeof publicAllowed !== "boolean" ||
      typeof sortOrder !== "number" ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return { ok: false };
    }
    items.push({ methodType, label, value, publicAllowed, sortOrder });
  }
  return { ok: true, items };
}
