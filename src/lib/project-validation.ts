import { isSafeHttpUrl } from "./profile-validation";

const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const MULTILINE_CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[\p{L}\p{N}][\p{L}\p{N}._~-]*$/u;

export const PROJECT_DOMAIN_STATUSES = [
  "planned",
  "in_progress",
  "completed",
  "maintained",
  "archived",
] as const;

export type ProjectDomainStatus = (typeof PROJECT_DOMAIN_STATUSES)[number];

export type ProjectTechnologyInput = {
  name: string;
  sortOrder?: number;
};

export type RepositoryReferenceInput = {
  url: string;
  label?: string | null;
  source?: "manual";
  sortOrder?: number;
};

export function isValidIsoDate(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!DATE_REGEX.test(trimmed)) return false;
  const [y, m, d] = trimmed.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidProjectSlug(raw: unknown): raw is string {
  return (
    typeof raw === "string" &&
    raw.length >= 1 &&
    raw.length <= 140 &&
    SLUG_REGEX.test(raw)
  );
}

export function normalizeSingleLineText(raw: unknown, maxLength: number): { ok: true; value: string | null } | { ok: false } {
  if (raw === null || raw === undefined) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > maxLength || CONTROL_CHAR_REGEX.test(trimmed)) return { ok: false };
  return { ok: true, value: trimmed };
}

export function normalizeMultilineText(raw: unknown, maxLength: number): { ok: true; value: string | null } | { ok: false } {
  if (raw === null || raw === undefined) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > maxLength || MULTILINE_CONTROL_CHAR_REGEX.test(trimmed)) return { ok: false };
  return { ok: true, value: trimmed };
}

export function normalizeOptionalHttpUrl(raw: unknown): { ok: true; value: string | null } | { ok: false } {
  if (raw === null || raw === undefined) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (!isSafeHttpUrl(trimmed)) return { ok: false };
  return { ok: true, value: trimmed };
}

export function normalizeOptionalUuid(raw: unknown): { ok: true; value: string | null } | { ok: false } {
  if (raw === null || raw === undefined) return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (!UUID_REGEX.test(trimmed)) return { ok: false };
  return { ok: true, value: trimmed.toLowerCase() };
}

export function validateProjectPeriod(
  startedOn: unknown,
  completedOn: unknown,
): { ok: true; startedOn: string | null; completedOn: string | null } | { ok: false } {
  let start: string | null = null;
  let end: string | null = null;
  if (startedOn !== null && startedOn !== undefined && startedOn !== "") {
    if (!isValidIsoDate(startedOn)) return { ok: false };
    start = startedOn.trim();
  }
  if (completedOn !== null && completedOn !== undefined && completedOn !== "") {
    if (!isValidIsoDate(completedOn)) return { ok: false };
    end = completedOn.trim();
  }
  if (start && end && end < start) return { ok: false };
  return { ok: true, startedOn: start, completedOn: end };
}

export function validateProjectDomainStatus(
  raw: unknown,
): { ok: true; value: ProjectDomainStatus | null } | { ok: false } {
  if (raw === null || raw === undefined || raw === "") return { ok: true, value: null };
  if (typeof raw !== "string") return { ok: false };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  if (!(PROJECT_DOMAIN_STATUSES as readonly string[]).includes(trimmed)) return { ok: false };
  return { ok: true, value: trimmed as ProjectDomainStatus };
}

export function validateProjectTechnologies(
  raw: unknown,
): { ok: true; items: Array<{ name: string; sortOrder: number }> } | { ok: false } {
  if (!Array.isArray(raw) || raw.length > 30) return { ok: false };
  const items: Array<{ name: string; sortOrder: number }> = [];
  const seen = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return { ok: false };
    const rec = entry as Record<string, unknown>;
    const name = typeof rec.name === "string" ? rec.name.trim() : "";
    const sortOrder = rec.sortOrder === undefined ? i : rec.sortOrder;
    if (
      !name ||
      name.length > 60 ||
      CONTROL_CHAR_REGEX.test(name) ||
      typeof sortOrder !== "number" ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return { ok: false };
    }
    const normalizedKey = name.toLowerCase();
    if (seen.has(normalizedKey)) return { ok: false };
    seen.add(normalizedKey);
    items.push({ name, sortOrder });
  }
  return { ok: true, items };
}

export function validateRepositoryReferences(
  raw: unknown,
): { ok: true; items: Array<{ url: string; label: string | null; source: "manual"; sortOrder: number }> } | { ok: false } {
  if (!Array.isArray(raw) || raw.length > 20) return { ok: false };
  const items: Array<{ url: string; label: string | null; source: "manual"; sortOrder: number }> = [];
  const seenUrls = new Set<string>();
  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return { ok: false };
    const rec = entry as Record<string, unknown>;
    const url = typeof rec.url === "string" ? rec.url.trim() : "";
    const labelRes = normalizeSingleLineText(rec.label, 100);
    const source = rec.source === undefined ? "manual" : rec.source;
    const sortOrder = rec.sortOrder === undefined ? i : rec.sortOrder;
    if (
      !isSafeHttpUrl(url) ||
      !labelRes.ok ||
      source !== "manual" ||
      typeof sortOrder !== "number" ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return { ok: false };
    }
    if (seenUrls.has(url)) return { ok: false };
    seenUrls.add(url);
    items.push({
      url,
      label: labelRes.value,
      source: "manual",
      sortOrder,
    });
  }
  return { ok: true, items };
}

export function canPublishProject(fields: {
  title: string | null | undefined;
  summary: string | null | undefined;
  contribution: string | null | undefined;
  slug: string | null | undefined;
  destinationVisibility: "private" | "unlisted" | "public";
}): boolean {
  if (!fields.title?.trim() || !fields.summary?.trim() || !fields.contribution?.trim()) {
    return false;
  }
  if (fields.destinationVisibility !== "private" && !isValidProjectSlug(fields.slug)) {
    return false;
  }
  return true;
}
