import { describe, expect, it } from "vitest";
import {
  buildDraftUpdatePatch,
  extractMediaAssetIds,
  isDraftEditingDisabled,
  MAX_RICH_TEXT_DEPTH,
  MAX_RICH_TEXT_JSON_BYTES,
  MAX_RICH_TEXT_TEXT_LENGTH,
  parseStoredRichText,
  parseStoredRichTextResult,
  resolveLifecycleIntent,
  resolveSaveDraftIntent,
  validateRichTextInput,
} from "../../src/lib/rich-text";

describe("TASK-021 rich text AST validation and normalization", () => {
  it("normalizes empty documents to null and preserves valid allowlisted nodes/marks", () => {
    expect(validateRichTextInput(null)).toEqual({ ok: true, serialized: null, doc: null });
    expect(validateRichTextInput("")).toEqual({ ok: true, serialized: null, doc: null });
    expect(validateRichTextInput({ type: "doc", content: [{ type: "paragraph" }] })).toEqual({
      ok: true,
      serialized: null,
      doc: null,
    });

    const assetId = "11111111-1111-4111-8111-111111111111";
    const valid = validateRichTextInput({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Judul" }] },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Tautan aman",
              marks: [{ type: "bold" }, { type: "link", attrs: { href: "https://davidatha.my.id", target: "_blank" } }],
            },
          ],
        },
        { type: "mediaAsset", attrs: { assetId, alt: "Diagram" } },
      ],
    });

    expect(valid.ok).toBe(true);
    if (!valid.ok || !valid.doc) throw new Error("Expected valid doc");
    expect(extractMediaAssetIds(valid.doc)).toEqual([assetId]);
    const parsed = parseStoredRichText(valid.serialized);
    expect(parsed).toEqual(valid.doc);
    const linkNode = parsed?.content[1];
    if (linkNode?.type === "paragraph" && linkNode.content?.[0]?.type === "text") {
      expect(linkNode.content[0].marks?.[1]).toEqual({
        type: "link",
        attrs: { href: "https://davidatha.my.id", target: "_blank", rel: "noopener noreferrer" },
      });
    }
  });

  it("rejects dangerous URL schemes, unknown nodes/marks, and invalid mediaAsset IDs", () => {
    expect(
      validateRichTextInput({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "xss", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }],
          },
        ],
      }),
    ).toEqual({ ok: false });

    expect(
      validateRichTextInput({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "proto", marks: [{ type: "link", attrs: { href: "//evil.example/a" } }] }],
          },
        ],
      }),
    ).toEqual({ ok: false });

    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "script", content: [{ type: "text", text: "alert(1)" }] }],
      }),
    ).toEqual({ ok: false });

    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "mediaAsset", attrs: { assetId: "not-a-uuid" } }],
      }),
    ).toEqual({ ok: false });
  });

  it("enforces depth, text length, and payload size bounds", () => {
    let nested: Record<string, unknown> = { type: "paragraph", content: [{ type: "text", text: "deep" }] };
    for (let i = 0; i < MAX_RICH_TEXT_DEPTH + 2; i += 1) {
      nested = { type: "blockquote", content: [nested] };
    }
    expect(validateRichTextInput({ type: "doc", content: [nested] })).toEqual({ ok: false });

    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: "a".repeat(MAX_RICH_TEXT_TEXT_LENGTH + 1) }] }],
      }),
    ).toEqual({ ok: false });

    expect(validateRichTextInput("x".repeat(MAX_RICH_TEXT_JSON_BYTES + 1))).toEqual({ ok: false });
  });

  it("handles link title, formatted hardBreak, empty text nodes, and relative URL origin checks", () => {
    // Finding 1: link title accepted & omitted
    const titledLink = validateRichTextInput({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Tautan",
              marks: [{ type: "link", attrs: { href: "/projects/demo", title: "Judul Tautan", class: "ext" } }],
            },
          ],
        },
      ],
    });
    expect(titledLink.ok).toBe(true);
    if (titledLink.ok && titledLink.doc?.content[0]?.type === "paragraph") {
      const first = titledLink.doc.content[0].content?.[0];
      expect(first).toEqual({
        type: "text",
        text: "Tautan",
        marks: [{ type: "link", attrs: { href: "/projects/demo" } }],
      });
    }

    // Finding 8: hardBreak accepts valid marks & strips them; horizontalRule still rejects marks
    const pastedBreak = validateRichTextInput({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Baris 1" },
            { type: "hardBreak", marks: [{ type: "bold" }] },
            { type: "text", text: "Baris 2" },
          ],
        },
      ],
    });
    expect(pastedBreak.ok).toBe(true);
    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "horizontalRule", marks: [{ type: "bold" }] }],
      }),
    ).toEqual({ ok: false });

    // Finding 9: empty text node rejected while empty paragraph still normalizes cleanly
    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: "" }] }],
      }),
    ).toEqual({ ok: false });
    expect(
      validateRichTextInput({
        type: "doc",
        content: [{ type: "paragraph", content: [] }],
      }),
    ).toEqual({ ok: true, serialized: null, doc: null });

    // Finding 10: relative origin check rejects protocol-relative or backslash-escaped hosts
    expect(
      validateRichTextInput({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "bad", marks: [{ type: "link", attrs: { href: "/\\evil.example" } }] }],
          },
        ],
      }),
    ).toEqual({ ok: false });
  });

  it("distinguishes malformed stored bodies from empty bodies and omits body on metadata-only saves", () => {
    expect(parseStoredRichTextResult(null)).toEqual({ ok: true, doc: null });
    expect(parseStoredRichTextResult("")).toEqual({ ok: true, doc: null });
    expect(parseStoredRichTextResult("{not-json")).toEqual({ ok: false });
    expect(parseStoredRichTextResult(JSON.stringify({ type: "doc", content: [{ type: "script" }] }))).toEqual({
      ok: false,
    });

    const metadataOnlyPatch = buildDraftUpdatePatch({
      title: "Judul Baru",
      slug: "judul-baru",
      summary: "Ringkasan",
      contribution: "Kontribusi",
      bodyDoc: null,
      bodyLoadError: true,
      bodyEdited: false,
    });
    expect("body" in metadataOnlyPatch).toBe(false);

    const replacedBodyPatch = buildDraftUpdatePatch({
      title: "Judul Baru",
      slug: "judul-baru",
      summary: "Ringkasan",
      contribution: "Kontribusi",
      bodyDoc: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Baru" }] }] },
      bodyLoadError: true,
      bodyEdited: true,
    });
    expect("body" in replacedBodyPatch).toBe(true);

    // Finding 3: reuse idempotency key for same revision+lockVersion, mint new key on new revision
    let counter = 0;
    const intent1 = resolveSaveDraftIntent(null, 1, 0, () => `key-${++counter}`);
    const retrySame = resolveSaveDraftIntent(intent1, 1, 0, () => `key-${++counter}`);
    expect(retrySame.idempotencyKey).toBe(intent1.idempotencyKey);
    const nextRevision = resolveSaveDraftIntent(intent1, 2, 0, () => `key-${++counter}`);
    expect(nextRevision.idempotencyKey).not.toBe(intent1.idempotencyKey);

    // CodeRabbit 6262417145 Finding 1 & 3: draft controls disabled while pending & re-enabled on failure; archive intent reuse
    expect(isDraftEditingDisabled("draft", false)).toBe(false);
    expect(isDraftEditingDisabled("draft", true)).toBe(true);
    expect(isDraftEditingDisabled("draft", false)).toBe(false);
    expect(isDraftEditingDisabled("published", false)).toBe(true);

    const archiveIntent1 = resolveLifecycleIntent(null, "archive", 1, () => `arch-${++counter}`);
    const archiveRetry = resolveLifecycleIntent(archiveIntent1, "archive", 1, () => `arch-${++counter}`);
    expect(archiveRetry.idempotencyKey).toBe(archiveIntent1.idempotencyKey);
    const archiveNewVersion = resolveLifecycleIntent(archiveIntent1, "archive", 2, () => `arch-${++counter}`);
    expect(archiveNewVersion.idempotencyKey).not.toBe(archiveIntent1.idempotencyKey);
  });
});
