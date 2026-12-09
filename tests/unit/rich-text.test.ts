import { describe, expect, it } from "vitest";
import {
  extractMediaAssetIds,
  MAX_RICH_TEXT_DEPTH,
  MAX_RICH_TEXT_JSON_BYTES,
  MAX_RICH_TEXT_TEXT_LENGTH,
  parseStoredRichText,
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
});
