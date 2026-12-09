export const MAX_RICH_TEXT_JSON_BYTES = 100_000;
export const MAX_RICH_TEXT_DEPTH = 12;
export const MAX_RICH_TEXT_NODES = 1_500;
export const MAX_RICH_TEXT_TEXT_LENGTH = 50_000;
export const MAX_MEDIA_ALT_LENGTH = 300;
export const MAX_MEDIA_CAPTION_LENGTH = 500;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const LANGUAGE_REGEX = /^[a-z0-9_+-]{1,32}$/i;

export type RichTextMark =
  | { type: "bold" }
  | { type: "italic" }
  | { type: "strike" }
  | { type: "underline" }
  | { type: "code" }
  | { type: "link"; attrs: { href: string; target?: "_blank" | null; rel?: string | null } };

export type RichTextNode =
  | { type: "doc"; content?: RichTextNode[] }
  | { type: "paragraph"; content?: RichTextNode[] }
  | { type: "heading"; attrs: { level: 1 | 2 | 3 | 4 }; content?: RichTextNode[] }
  | { type: "bulletList"; content?: RichTextNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content?: RichTextNode[] }
  | { type: "listItem"; content?: RichTextNode[] }
  | { type: "blockquote"; content?: RichTextNode[] }
  | { type: "codeBlock"; attrs?: { language?: string | null }; content?: RichTextNode[] }
  | { type: "horizontalRule" }
  | { type: "hardBreak" }
  | { type: "text"; text: string; marks?: RichTextMark[] }
  | { type: "mediaAsset"; attrs: { assetId: string; alt?: string; caption?: string } };

export type RichTextDoc = { type: "doc"; content: RichTextNode[] };

const ALLOWED_SIMPLE_MARKS = new Set(["bold", "italic", "strike", "underline", "code"]);
const BLOCK_CHILD_NODES = new Set([
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "mediaAsset",
]);
const INLINE_CHILD_NODES = new Set(["text", "hardBreak"]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
  );
}

const RELATIVE_URL_BASE = "https://placeholder.invalid";

/** Rejects dangerous URL schemes; allows http(s) and same-origin relative paths without control chars. */
export function isSafeRichTextUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048 || CONTROL_CHAR_REGEX.test(trimmed)) return false;
  if (trimmed.startsWith("/")) {
    try {
      const resolved = new URL(trimmed, RELATIVE_URL_BASE);
      return resolved.origin === RELATIVE_URL_BASE;
    } catch {
      return false;
    }
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validateMark(raw: unknown): RichTextMark | null {
  if (!isPlainRecord(raw) || typeof raw.type !== "string") return null;
  if (ALLOWED_SIMPLE_MARKS.has(raw.type)) {
    const keys = Object.keys(raw);
    if (keys.some((k) => k !== "type" && k !== "attrs")) return null;
    if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) {
      return null;
    }
    return { type: raw.type as "bold" | "italic" | "strike" | "underline" | "code" };
  }
  if (raw.type === "link") {
    const keys = Object.keys(raw);
    if (keys.some((k) => k !== "type" && k !== "attrs") || !isPlainRecord(raw.attrs)) return null;
    const attrKeys = Object.keys(raw.attrs);
    if (attrKeys.some((k) => !["href", "target", "rel", "class", "title"].includes(k))) return null;
    if (!isSafeRichTextUrl(raw.attrs.href)) return null;
    const href = raw.attrs.href.trim();
    const target = raw.attrs.target === "_blank" ? "_blank" : null;
    return {
      type: "link",
      attrs: {
        href,
        ...(target ? { target, rel: "noopener noreferrer" } : {}),
      },
    };
  }
  return null;
}

type ValidationCounters = {
  nodeCount: number;
  textLength: number;
};

function validateNode(
  raw: unknown,
  depth: number,
  counters: ValidationCounters,
  allowedSet: Set<string>,
): RichTextNode | null {
  if (depth > MAX_RICH_TEXT_DEPTH) return null;
  counters.nodeCount += 1;
  if (counters.nodeCount > MAX_RICH_TEXT_NODES) return null;
  if (!isPlainRecord(raw) || typeof raw.type !== "string" || !allowedSet.has(raw.type)) return null;

  const keys = Object.keys(raw);
  if (keys.some((k) => !["type", "attrs", "content", "text", "marks"].includes(k))) return null;

  switch (raw.type) {
    case "text": {
      if (typeof raw.text !== "string" || raw.text.length === 0 || raw.text.includes("\0")) return null;
      counters.textLength += raw.text.length;
      if (counters.textLength > MAX_RICH_TEXT_TEXT_LENGTH) return null;
      if (raw.content !== undefined || raw.attrs !== undefined) return null;
      let marks: RichTextMark[] | undefined;
      if (raw.marks !== undefined) {
        if (!Array.isArray(raw.marks) || raw.marks.length > 8) return null;
        marks = [];
        for (const m of raw.marks) {
          const validMark = validateMark(m);
          if (!validMark) return null;
          marks.push(validMark);
        }
      }
      return marks && marks.length > 0 ? { type: "text", text: raw.text, marks } : { type: "text", text: raw.text };
    }
    case "hardBreak": {
      if (raw.content !== undefined || raw.text !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      if (raw.marks !== undefined) {
        if (!Array.isArray(raw.marks) || raw.marks.length > 8) return null;
        for (const m of raw.marks) {
          if (!validateMark(m)) return null;
        }
      }
      return { type: "hardBreak" };
    }
    case "horizontalRule": {
      if (raw.content !== undefined || raw.text !== undefined || raw.marks !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      return { type: "horizontalRule" };
    }
    case "mediaAsset": {
      if (raw.content !== undefined || raw.text !== undefined || raw.marks !== undefined) return null;
      if (!isPlainRecord(raw.attrs)) return null;
      const attrKeys = Object.keys(raw.attrs);
      if (attrKeys.some((k) => !["assetId", "alt", "caption"].includes(k))) return null;
      if (typeof raw.attrs.assetId !== "string" || !UUID_REGEX.test(raw.attrs.assetId)) return null;
      const alt =
        typeof raw.attrs.alt === "string" && !raw.attrs.alt.includes("\0")
          ? raw.attrs.alt.trim().slice(0, MAX_MEDIA_ALT_LENGTH)
          : undefined;
      const caption =
        typeof raw.attrs.caption === "string" && !raw.attrs.caption.includes("\0")
          ? raw.attrs.caption.trim().slice(0, MAX_MEDIA_CAPTION_LENGTH)
          : undefined;
      return {
        type: "mediaAsset",
        attrs: {
          assetId: raw.attrs.assetId.toLowerCase(),
          ...(alt ? { alt } : {}),
          ...(caption ? { caption } : {}),
        },
      };
    }
    case "paragraph": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      const content = validateChildren(raw.content, depth + 1, counters, INLINE_CHILD_NODES);
      if (!content) return null;
      return content.length > 0 ? { type: "paragraph", content } : { type: "paragraph" };
    }
    case "heading": {
      if (raw.text !== undefined || raw.marks !== undefined || !isPlainRecord(raw.attrs)) return null;
      const attrKeys = Object.keys(raw.attrs);
      if (attrKeys.some((k) => k !== "level")) return null;
      const level = raw.attrs.level;
      if (level !== 1 && level !== 2 && level !== 3 && level !== 4) return null;
      const content = validateChildren(raw.content, depth + 1, counters, INLINE_CHILD_NODES);
      if (!content) return null;
      return content.length > 0
        ? { type: "heading", attrs: { level }, content }
        : { type: "heading", attrs: { level } };
    }
    case "blockquote": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      const content = validateChildren(raw.content, depth + 1, counters, BLOCK_CHILD_NODES);
      if (!content) return null;
      return { type: "blockquote", content };
    }
    case "bulletList": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      const content = validateChildren(raw.content, depth + 1, counters, new Set(["listItem"]));
      if (!content) return null;
      return { type: "bulletList", content };
    }
    case "orderedList": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      let start = 1;
      if (raw.attrs !== undefined) {
        if (!isPlainRecord(raw.attrs)) return null;
        const attrKeys = Object.keys(raw.attrs);
        if (attrKeys.some((k) => !["start", "type"].includes(k))) return null;
        if (raw.attrs.start !== undefined) {
          if (typeof raw.attrs.start !== "number" || !Number.isInteger(raw.attrs.start) || raw.attrs.start < 1 || raw.attrs.start > 1000) {
            return null;
          }
          start = raw.attrs.start;
        }
      }
      const content = validateChildren(raw.content, depth + 1, counters, new Set(["listItem"]));
      if (!content) return null;
      return start !== 1 ? { type: "orderedList", attrs: { start }, content } : { type: "orderedList", content };
    }
    case "listItem": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      if (raw.attrs !== undefined && (!isPlainRecord(raw.attrs) || Object.keys(raw.attrs).length > 0)) return null;
      const content = validateChildren(raw.content, depth + 1, counters, BLOCK_CHILD_NODES);
      if (!content) return null;
      return { type: "listItem", content };
    }
    case "codeBlock": {
      if (raw.text !== undefined || raw.marks !== undefined) return null;
      let language: string | null = null;
      if (raw.attrs !== undefined) {
        if (!isPlainRecord(raw.attrs)) return null;
        const attrKeys = Object.keys(raw.attrs);
        if (attrKeys.some((k) => k !== "language")) return null;
        if (raw.attrs.language !== undefined && raw.attrs.language !== null) {
          if (typeof raw.attrs.language !== "string" || !LANGUAGE_REGEX.test(raw.attrs.language)) return null;
          language = raw.attrs.language.toLowerCase();
        }
      }
      const content = validateChildren(raw.content, depth + 1, counters, new Set(["text"]));
      if (!content) return null;
      return language
        ? { type: "codeBlock", attrs: { language }, content }
        : { type: "codeBlock", content };
    }
    default:
      return null;
  }
}

function validateChildren(
  rawContent: unknown,
  depth: number,
  counters: ValidationCounters,
  allowedSet: Set<string>,
): RichTextNode[] | null {
  if (rawContent === undefined) return [];
  if (!Array.isArray(rawContent)) return null;
  const out: RichTextNode[] = [];
  for (const child of rawContent) {
    const validated = validateNode(child, depth, counters, allowedSet);
    if (!validated) return null;
    out.push(validated);
  }
  return out;
}

export function isRichTextDocEmpty(doc: RichTextDoc): boolean {
  for (const node of doc.content) {
    if (node.type === "horizontalRule" || node.type === "mediaAsset") return false;
    if (node.type === "text" && node.text.trim().length > 0) return false;
    if ("content" in node && Array.isArray(node.content) && node.content.length > 0) {
      if (!isRichTextDocEmpty({ type: "doc", content: node.content })) return false;
    }
  }
  return true;
}

/**
 * Validates and normalizes rich text AST from either an object or serialized JSON string.
 * Empty documents normalize to `null` (preserving NULL for empty body).
 */
export function validateRichTextInput(
  input: unknown,
): { ok: true; serialized: string | null; doc: RichTextDoc | null } | { ok: false } {
  if (input === null) {
    return { ok: true, serialized: null, doc: null };
  }

  let parsed: unknown = input;
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return { ok: true, serialized: null, doc: null };
    if (new TextEncoder().encode(trimmed).byteLength > MAX_RICH_TEXT_JSON_BYTES) return { ok: false };
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return { ok: false };
    }
  }

  if (!isPlainRecord(parsed) || parsed.type !== "doc") return { ok: false };
  const keys = Object.keys(parsed);
  if (keys.some((k) => k !== "type" && k !== "content")) return { ok: false };

  const counters: ValidationCounters = { nodeCount: 1, textLength: 0 };
  const content = validateChildren(parsed.content, 1, counters, BLOCK_CHILD_NODES);
  if (!content) return { ok: false };

  const doc: RichTextDoc = { type: "doc", content };
  if (isRichTextDocEmpty(doc)) {
    return { ok: true, serialized: null, doc: null };
  }

  const serialized = JSON.stringify(doc);
  if (new TextEncoder().encode(serialized).byteLength > MAX_RICH_TEXT_JSON_BYTES) {
    return { ok: false };
  }
  return { ok: true, serialized, doc };
}

export type StoredRichTextParseResult =
  | { ok: true; doc: RichTextDoc | null }
  | { ok: false };

export function parseStoredRichTextResult(raw: string | null | undefined): StoredRichTextParseResult {
  if (!raw || !raw.trim()) return { ok: true, doc: null };
  const validated = validateRichTextInput(raw);
  return validated.ok ? { ok: true, doc: validated.doc } : { ok: false };
}

export function parseStoredRichText(raw: string | null | undefined): RichTextDoc | null {
  const result = parseStoredRichTextResult(raw);
  return result.ok ? result.doc : null;
}

export function extractMediaAssetIds(doc: RichTextDoc | null): string[] {
  if (!doc) return [];
  const ids = new Set<string>();
  const walk = (nodes: RichTextNode[]) => {
    for (const node of nodes) {
      if (node.type === "mediaAsset") {
        ids.add(node.attrs.assetId);
      } else if ("content" in node && Array.isArray(node.content)) {
        walk(node.content);
      }
    }
  };
  walk(doc.content);
  return [...ids].sort();
}

/**
 * Builds an update patch for CMS drafts; omits `body` when the stored body failed to parse
 * and the administrator has not explicitly edited the rich-text document.
 */
export function buildDraftUpdatePatch(params: {
  title: string;
  slug: string;
  summary: string;
  contribution: string;
  bodyDoc: RichTextDoc | null;
  bodyLoadError: boolean;
  bodyEdited: boolean;
}): Record<string, unknown> {
  const patch: Record<string, unknown> = {
    title: params.title.trim() || null,
    slug: params.slug.trim() || null,
    summary: params.summary.trim() || null,
    contribution: params.contribution.trim() || null,
  };
  if (!(params.bodyLoadError && !params.bodyEdited)) {
    patch.body = params.bodyDoc;
  }
  return patch;
}

export type PendingSaveIntent = {
  revision: number;
  lockVersion: number;
  idempotencyKey: string;
};

/**
 * Reuses the same idempotency key when retrying the same submitted revision and lockVersion
 * (e.g. after a lost response), and mints a new key only for a new revision or lockVersion.
 */
export function resolveSaveDraftIntent(
  current: PendingSaveIntent | null,
  revision: number,
  lockVersion: number,
  createKey: () => string,
): PendingSaveIntent {
  if (current && current.revision === revision && current.lockVersion === lockVersion) {
    return current;
  }
  return {
    revision,
    lockVersion,
    idempotencyKey: createKey(),
  };
}

export type PendingLifecycleIntent = {
  action: string;
  lockVersion: number;
  idempotencyKey: string;
};

/**
 * Reuses the same idempotency key and lockVersion when retrying a lifecycle action
 * (such as archive) after a lost response or transient server error.
 */
export function resolveLifecycleIntent(
  current: PendingLifecycleIntent | null,
  action: string,
  lockVersion: number,
  createKey: () => string,
): PendingLifecycleIntent {
  if (current && current.action === action && current.lockVersion === lockVersion) {
    return current;
  }
  return {
    action,
    lockVersion,
    idempotencyKey: createKey(),
  };
}

export function isDraftEditingDisabled(publicationStatus: string, lifecyclePending: boolean): boolean {
  return publicationStatus !== "draft" || lifecyclePending;
}
