import React from "react";
import { isSafeRichTextUrl, type RichTextDoc, type RichTextMark, type RichTextNode } from "@/lib/rich-text";

type RichTextRendererProps = {
  doc: RichTextDoc | null;
  contentId?: string;
  previewMode?: boolean;
  mediaMimeById?: Record<string, string>;
};

function applyMarks(text: string, marks: RichTextMark[] | undefined, keyPrefix: string): React.ReactNode {
  let node: React.ReactNode = text;
  if (!marks || marks.length === 0) return node;

  marks.forEach((mark, idx) => {
    const k = `${keyPrefix}-m-${idx}`;
    switch (mark.type) {
      case "bold":
        node = <strong key={k}>{node}</strong>;
        break;
      case "italic":
        node = <em key={k}>{node}</em>;
        break;
      case "strike":
        node = <s key={k}>{node}</s>;
        break;
      case "underline":
        node = <u key={k}>{node}</u>;
        break;
      case "code":
        node = (
          <code key={k} className="rounded bg-black/5 px-1 py-0.5 font-mono text-[0.9em] dark:bg-white/10">
            {node}
          </code>
        );
        break;
      case "link": {
        if (!isSafeRichTextUrl(mark.attrs.href)) break;
        const isBlank = mark.attrs.target === "_blank";
        node = (
          <a
            key={k}
            href={mark.attrs.href}
            target={isBlank ? "_blank" : undefined}
            rel={isBlank ? "noopener noreferrer" : undefined}
            className="text-link underline underline-offset-4"
          >
            {node}
          </a>
        );
        break;
      }
    }
  });

  return node;
}

function renderNode(
  node: RichTextNode,
  key: string,
  contentId?: string,
  previewMode?: boolean,
  mediaMimeById?: Record<string, string>,
): React.ReactNode {
  switch (node.type) {
    case "text":
      return <React.Fragment key={key}>{applyMarks(node.text, node.marks, key)}</React.Fragment>;
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} className="my-6 border-current/15" />;
    case "paragraph":
      return (
        <p key={key} className="mb-4 leading-7">
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </p>
      );
    case "heading": {
      const children = node.content?.map((child, idx) =>
        renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById),
      );
      switch (node.attrs.level) {
        case 1:
          return (
            <h1 key={key} className="type-editorial mb-4 mt-6 text-3xl">
              {children}
            </h1>
          );
        case 2:
          return (
            <h2 key={key} className="type-editorial mb-3 mt-6 text-2xl">
              {children}
            </h2>
          );
        case 3:
          return (
            <h3 key={key} className="type-functional mb-2 mt-5 text-lg font-semibold">
              {children}
            </h3>
          );
        case 4:
          return (
            <h4 key={key} className="type-functional mb-2 mt-4 text-base font-semibold">
              {children}
            </h4>
          );
      }
      break;
    }
    case "bulletList":
      return (
        <ul key={key} className="mb-4 list-disc space-y-1 pl-6">
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </ul>
      );
    case "orderedList":
      return (
        <ol key={key} start={node.attrs?.start} className="mb-4 list-decimal space-y-1 pl-6">
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </ol>
      );
    case "listItem":
      return (
        <li key={key}>
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </li>
      );
    case "blockquote":
      return (
        <blockquote key={key} className="my-4 border-l-2 border-current/30 pl-4 italic opacity-90">
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </blockquote>
      );
    case "codeBlock":
      return (
        <pre key={key} className="my-4 overflow-x-auto rounded border border-current/15 bg-black/5 p-3 font-mono text-sm dark:bg-white/5">
          <code>
            {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
          </code>
        </pre>
      );
    case "mediaAsset": {
      const base = previewMode ? `/api/admin/media/${node.attrs.assetId}` : `/api/media/${node.attrs.assetId}`;
      const src = contentId ? `${base}?contentId=${encodeURIComponent(contentId)}` : base;
      const mimeType = mediaMimeById?.[node.attrs.assetId];
      return (
        <figure key={key} className="my-4 rounded border border-current/15 p-3">
          {mimeType === "application/pdf" ? (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link inline-flex items-center gap-2 text-sm underline underline-offset-4"
            >
              Buka Dokumen PDF ({node.attrs.alt ?? node.attrs.assetId})
            </a>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={src}
              alt={node.attrs.alt ?? "Media terverifikasi"}
              className="max-h-96 w-auto max-w-full rounded object-contain"
            />
          )}
          {node.attrs.caption ? (
            <figcaption className="mt-2 text-xs opacity-75">{node.attrs.caption}</figcaption>
          ) : null}
        </figure>
      );
    }
    case "doc":
      return (
        <React.Fragment key={key}>
          {node.content?.map((child, idx) => renderNode(child, `${key}-${idx}`, contentId, previewMode, mediaMimeById))}
        </React.Fragment>
      );
  }
}

/**
 * Safe React AST renderer for validated RichTextDoc.
 * Never uses dangerouslySetInnerHTML.
 */
export function RichTextRenderer({ doc, contentId, previewMode, mediaMimeById }: RichTextRendererProps) {
  if (!doc || doc.content.length === 0) {
    return <p className="text-sm opacity-70">Konten isi belum diisi.</p>;
  }
  return <div className="rich-text-body max-w-[68ch]">{renderNode(doc, "rt", contentId, previewMode, mediaMimeById)}</div>;
}
