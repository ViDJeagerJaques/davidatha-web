import type { AdminActor } from "./authorization.ts";

export const CONTENT_KINDS = [
  "profile",
  "now_activity",
  "now_entry",
  "project",
  "course_syllabus",
  "course_material",
  "academic_work",
  "academic_transcript",
  "personal_entry",
  "library_item",
  "gallery_item",
  "favorite_collection",
  "faq_item",
] as const;

export type ContentKind = (typeof CONTENT_KINDS)[number];

export const PUBLICATION_STATUSES = ["draft", "scheduled", "published", "archived", "trash"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const VISIBILITIES = ["public", "unlisted", "private"] as const;
export type Visibility = (typeof VISIBILITIES)[number];

export const ACCESS_CHANNELS = ["discovery", "direct", "rss", "sitemap", "search", "graph", "statistics"] as const;
export type AccessChannel = (typeof ACCESS_CHANNELS)[number];

export type AssetPolicyInput = {
  id: string;
  verified: boolean;
  distributionPermitted: boolean;
  status: "staging" | "verified" | "orphan" | "deleted";
};

export type ContentPolicyNode = {
  id: string;
  kind: ContentKind;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  distributionHold: boolean;
  parent?: ContentPolicyNode | null;
  assets?: readonly AssetPolicyInput[];
};

export type PolicyDecision =
  | { allowed: true }
  | { allowed: false; reason: "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "TRASH_CONTEXT_REQUIRED" | "ASSET_UNAVAILABLE" };

const MAX_PARENT_DEPTH = 16;

export function isAllowedContentKind(kind: string): kind is ContentKind {
  return (CONTENT_KINDS as readonly string[]).includes(kind);
}

/**
 * ALG-010 protected admin branch: evaluates FullAdmin + operation context
 * independently from public distribution filters.
 */
export function evaluateProtectedContentAccess(
  actor: AdminActor | null | undefined,
  node: Pick<ContentPolicyNode, "kind" | "publicationStatus">,
  context: { trashContext?: boolean } = {},
): PolicyDecision {
  if (!actor || !actor.userId || !actor.sessionId || !actor.secondFactorAt) {
    return { allowed: false, reason: "UNAUTHENTICATED" };
  }
  if (!isAllowedContentKind(node.kind)) {
    return { allowed: false, reason: "FORBIDDEN" };
  }
  if (node.publicationStatus === "trash" && !context.trashContext) {
    return { allowed: false, reason: "TRASH_CONTEXT_REQUIRED" };
  }
  return { allowed: true };
}

/**
 * ALG-010 public branch: public routes remain public even when an admin cookie is present.
 * Enforces publication status, visibility, distributionHold, FAQ Public-only rule, and cycle-safe parent checks.
 */
export function evaluatePublicContentAccess(
  node: ContentPolicyNode,
  channel: AccessChannel,
  options: { directContextValid?: boolean } = {},
): PolicyDecision {
  const visited = new Set<string>();
  let current: ContentPolicyNode | null | undefined = node;
  let depth = 0;

  while (current) {
    if (visited.has(current.id) || depth >= MAX_PARENT_DEPTH) {
      return { allowed: false, reason: "NOT_FOUND" };
    }
    visited.add(current.id);

    if (!isAllowedContentKind(current.kind)) {
      return { allowed: false, reason: "NOT_FOUND" };
    }
    if (current.distributionHold || current.publicationStatus !== "published") {
      return { allowed: false, reason: "NOT_FOUND" };
    }

    // DEC-029 / FR-125 / FR-191-198: FAQ is strictly Published + Public across all visitor channels.
    if (current.kind === "faq_item" && current.visibility !== "public") {
      return { allowed: false, reason: "NOT_FOUND" };
    }

    if (channel === "direct" && current === node) {
      const directAllowed =
        current.visibility === "public" ||
        (current.visibility === "unlisted" && options.directContextValid === true);
      if (!directAllowed) {
        return { allowed: false, reason: "NOT_FOUND" };
      }
    } else if (current.visibility !== "public") {
      return { allowed: false, reason: "NOT_FOUND" };
    }

    current = current.parent;
    depth += 1;
  }

  return { allowed: true };
}

/**
 * Media gateway authorization (OP-009 / OP-054): never accepts raw object keys from visitors,
 * verifies verified/distributionPermitted state, and checks parent content access.
 */
export function evaluateMediaAccess(params: {
  mode: "public" | "admin";
  actor?: AdminActor | null;
  asset: AssetPolicyInput;
  content: ContentPolicyNode;
  directContextValid?: boolean;
  trashContext?: boolean;
}): PolicyDecision {
  const { mode, actor, asset, content, directContextValid, trashContext } = params;

  if (mode === "admin") {
    const adminDecision = evaluateProtectedContentAccess(actor, content, { trashContext });
    if (!adminDecision.allowed) return adminDecision;
    const linked = content.assets?.some((item) => item.id === asset.id) ?? false;
    if (!linked || asset.status === "deleted") {
      return { allowed: false, reason: "ASSET_UNAVAILABLE" };
    }
    return { allowed: true };
  }

  const publicDecision = evaluatePublicContentAccess(content, "direct", { directContextValid });
  if (!publicDecision.allowed) {
    return { allowed: false, reason: "NOT_FOUND" };
  }

  const linked = content.assets?.some((item) => item.id === asset.id) ?? false;
  if (!linked || !asset.verified || asset.status !== "verified" || !asset.distributionPermitted) {
    return { allowed: false, reason: "NOT_FOUND" };
  }

  return { allowed: true };
}

export type PublicContentSource = {
  id: string;
  kind: ContentKind;
  slug: string;
  title: string;
  summary?: string | null;
  body?: string | null;
  publishedAt?: Date | string | null;
  updatedAt?: Date | string | null;
  // Internal / sensitive fields that must never leak to public DTOs
  publicationStatus?: PublicationStatus;
  visibility?: Visibility;
  distributionHold?: boolean;
  lockVersion?: number;
  objectKey?: string;
  senderEmail?: string;
  internalNotes?: string;
  passwordHash?: string;
  totpSecret?: string;
  recoveryCodes?: string[];
};

export type PublicContentDto = {
  id: string;
  kind: ContentKind;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
};

/** Allowlist projection for public responses; strips all internal metadata and credentials. */
export function toPublicContentDto(source: PublicContentSource): PublicContentDto {
  return {
    id: source.id,
    kind: source.kind,
    slug: source.slug,
    title: source.title,
    summary: source.summary ?? null,
    body: source.body ?? null,
    publishedAt: source.publishedAt instanceof Date ? source.publishedAt.toISOString() : (source.publishedAt ?? null),
    updatedAt: source.updatedAt instanceof Date ? source.updatedAt.toISOString() : (source.updatedAt ?? null),
  };
}

export type AdminContentDto = PublicContentDto & {
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  distributionHold: boolean;
  lockVersion: number;
};

/** Allowlist projection for protected admin responses; excludes secrets, hashes, and raw keys. */
export function toAdminContentDto(
  source: PublicContentSource & {
    publicationStatus: PublicationStatus;
    visibility: Visibility;
    distributionHold: boolean;
    lockVersion: number;
  },
): AdminContentDto {
  return {
    ...toPublicContentDto(source),
    publicationStatus: source.publicationStatus,
    visibility: source.visibility,
    distributionHold: source.distributionHold,
    lockVersion: source.lockVersion,
  };
}
