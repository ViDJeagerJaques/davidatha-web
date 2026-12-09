"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@tiptap/extension-link";
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { isSafeRichTextUrl, type RichTextDoc, type RichTextNode } from "@/lib/rich-text";

const MediaAssetExtension = Node.create({
  name: "mediaAsset",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      assetId: {
        default: "",
        parseHTML: (element: HTMLElement) => element.getAttribute("data-media-asset-id") ?? "",
      },
      alt: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-media-alt"),
      },
      caption: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("data-media-caption"),
      },
    };
  },
  parseHTML() {
    return [{ tag: "figure[data-media-asset-id]" }];
  },
  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, unknown> }) {
    const attrs: Record<string, string> = {
      "data-media-asset-id": String(HTMLAttributes.assetId ?? ""),
      class: "my-3 rounded border border-current/20 px-3 py-2 text-xs font-mono",
    };
    if (typeof HTMLAttributes.alt === "string" && HTMLAttributes.alt) {
      attrs["data-media-alt"] = HTMLAttributes.alt;
    }
    if (typeof HTMLAttributes.caption === "string" && HTMLAttributes.caption) {
      attrs["data-media-caption"] = HTMLAttributes.caption;
    }
    return ["figure", mergeAttributes(attrs), `[Media: ${String(HTMLAttributes.assetId ?? "")}]`];
  },
});

function stripEmptyTextNodesFromArray(nodes: RichTextNode[] | undefined): RichTextNode[] | undefined {
  if (!nodes) return undefined;
  const cleaned: RichTextNode[] = [];
  for (const node of nodes) {
    if (node.type === "text") {
      if (node.text.length > 0) cleaned.push(node);
      continue;
    }
    if ("content" in node && Array.isArray(node.content)) {
      cleaned.push({ ...node, content: stripEmptyTextNodesFromArray(node.content) } as RichTextNode);
    } else {
      cleaned.push(node);
    }
  }
  return cleaned;
}

export function normalizeDocEmptyTextNodes(doc: RichTextDoc): RichTextDoc {
  return {
    type: "doc",
    content: stripEmptyTextNodesFromArray(doc.content) ?? [],
  };
}

type TiptapEditorProps = {
  initialDoc: RichTextDoc | null;
  initialParseFailed?: boolean;
  disabled?: boolean;
  onChange: (doc: RichTextDoc) => void;
  onBodyLoadErrorChange?: (hasError: boolean) => void;
  onOpenAssetPicker: (insertFn: (assetId: string, alt?: string) => void) => void;
};

export function TiptapEditor({
  initialDoc,
  initialParseFailed = false,
  disabled,
  onChange,
  onBodyLoadErrorChange,
  onOpenAssetPicker,
}: TiptapEditorProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(initialParseFailed);

  const normalizedInitialDoc = useMemo(
    () => (initialDoc ? normalizeDocEmptyTextNodes(initialDoc) : { type: "doc" as const, content: [{ type: "paragraph" as const }] }),
    [initialDoc],
  );

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      // StarterKit 3.35.2 bundles Link; disable it here so Link is registered exactly once.
      StarterKit.configure({
        link: false,
        heading: { levels: [1, 2, 3, 4] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: false,
        validate: (href) => isSafeRichTextUrl(href),
      }),
      MediaAssetExtension,
    ],
    content: normalizedInitialDoc,
    onCreate: ({ editor: instance }) => {
      if (initialParseFailed) {
        setLoadError(true);
        onBodyLoadErrorChange?.(true);
        return;
      }
      if (!initialDoc) {
        setLoadError(false);
        onBodyLoadErrorChange?.(false);
        return;
      }
      try {
        instance.schema.nodeFromJSON(normalizedInitialDoc);
        setLoadError(false);
        onBodyLoadErrorChange?.(false);
      } catch {
        setLoadError(true);
        onBodyLoadErrorChange?.(true);
      }
    },
    onUpdate: ({ editor: instance }) => {
      setLoadError(false);
      onBodyLoadErrorChange?.(false);
      onChange(normalizeDocEmptyTextNodes(instance.getJSON() as RichTextDoc));
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[260px] w-full rounded-b border border-t-0 border-current/20 bg-transparent p-4 text-sm leading-7 focus:outline-none",
        "aria-label": "Area isi rich text",
      },
    },
  });

  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled, false);
    }
  }, [editor, disabled]);

  const rawActiveState = useEditorState({
    editor,
    selector: (ctx) => {
      const ed = ctx.editor;
      if (!ed) {
        return {
          bold: false,
          italic: false,
          strike: false,
          code: false,
          h2: false,
          h3: false,
          bulletList: false,
          orderedList: false,
          blockquote: false,
          codeBlock: false,
          link: false,
          linkHref: "",
        };
      }
      return {
        bold: ed.isActive("bold"),
        italic: ed.isActive("italic"),
        strike: ed.isActive("strike"),
        code: ed.isActive("code"),
        h2: ed.isActive("heading", { level: 2 }),
        h3: ed.isActive("heading", { level: 3 }),
        bulletList: ed.isActive("bulletList"),
        orderedList: ed.isActive("orderedList"),
        blockquote: ed.isActive("blockquote"),
        codeBlock: ed.isActive("codeBlock"),
        link: ed.isActive("link"),
        linkHref: String(ed.getAttributes("link").href ?? ""),
      };
    },
  });

  const activeState = rawActiveState ?? {
    bold: false,
    italic: false,
    strike: false,
    code: false,
    h2: false,
    h3: false,
    bulletList: false,
    orderedList: false,
    blockquote: false,
    codeBlock: false,
    link: false,
    linkHref: "",
  };

  if (!editor) {
    return (
      <div className="min-h-[280px] rounded border border-current/20 p-4 text-sm opacity-70">
        Memuat editor...
      </div>
    );
  }

  const applyLink = () => {
    setLinkError(null);
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setShowLinkInput(false);
      return;
    }
    if (!isSafeRichTextUrl(trimmed)) {
      setLinkError("URL harus memakai skema http(s) atau path relatif / yang aman.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed, target: "_blank" }).run();
    setShowLinkInput(false);
    setLinkUrl("");
  };

  const buttonClass = (active: boolean) =>
    `rounded border px-2 py-1 text-xs font-medium transition ${
      active ? "border-current bg-current/15 font-semibold" : "border-current/20 hover:bg-current/5"
    }`;

  return (
    <div className="w-full">
      {loadError ? (
        <p role="alert" className="mb-2 rounded border border-red-500/40 p-2 text-xs text-red-600 dark:text-red-400">
          Sebagian isi rich text tersimpan gagal dimuat ke editor. Simpan metadata tidak akan menimpa isi kecuali Anda menyunting ulang isi secara eksplisit.
        </p>
      ) : null}

      <div
        role="toolbar"
        aria-label="Pemformatan rich text"
        className="flex flex-wrap items-center gap-1.5 rounded-t border border-current/20 p-2"
      >
        <button
          type="button"
          className={buttonClass(activeState.bold)}
          aria-pressed={activeState.bold}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
        <button
          type="button"
          className={buttonClass(activeState.italic)}
          aria-pressed={activeState.italic}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </button>
        <button
          type="button"
          className={buttonClass(activeState.strike)}
          aria-pressed={activeState.strike}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          Strike
        </button>
        <button
          type="button"
          className={buttonClass(activeState.code)}
          aria-pressed={activeState.code}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          Code
        </button>
        <button
          type="button"
          className={buttonClass(activeState.h2)}
          aria-pressed={activeState.h2}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          className={buttonClass(activeState.h3)}
          aria-pressed={activeState.h3}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          className={buttonClass(activeState.bulletList)}
          aria-pressed={activeState.bulletList}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          Bullet
        </button>
        <button
          type="button"
          className={buttonClass(activeState.orderedList)}
          aria-pressed={activeState.orderedList}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          Ordered
        </button>
        <button
          type="button"
          className={buttonClass(activeState.blockquote)}
          aria-pressed={activeState.blockquote}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Quote
        </button>
        <button
          type="button"
          className={buttonClass(activeState.codeBlock)}
          aria-pressed={activeState.codeBlock}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          Code Block
        </button>
        <button
          type="button"
          className={buttonClass(activeState.link || showLinkInput)}
          aria-pressed={activeState.link}
          disabled={disabled}
          onClick={() => {
            setLinkUrl(activeState.linkHref);
            setLinkError(null);
            setShowLinkInput((prev) => !prev);
          }}
        >
          Link
        </button>
        <button
          type="button"
          className={buttonClass(false)}
          disabled={disabled}
          onClick={() =>
            onOpenAssetPicker((assetId, alt) => {
              editor
                .chain()
                .focus()
                .insertContent({
                  type: "mediaAsset",
                  attrs: { assetId, alt: alt ?? "Media terverifikasi" },
                })
                .run();
            })
          }
        >
          Sisipkan Media
        </button>
      </div>

      {showLinkInput ? (
        <div className="flex flex-wrap items-center gap-2 border-x border-current/20 p-2 text-xs">
          <label htmlFor="rich-text-link-url" className="font-medium">
            URL Tautan:
          </label>
          <input
            id="rich-text-link-url"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="min-w-[220px] flex-1 rounded border border-current/25 bg-transparent px-2 py-1"
          />
          <button type="button" onClick={applyLink} className={buttonClass(false)}>
            Terapkan
          </button>
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().unsetLink().run();
              setShowLinkInput(false);
            }}
            className={buttonClass(false)}
          >
            Hapus Tautan
          </button>
          {linkError ? <p className="w-full text-red-600 dark:text-red-400">{linkError}</p> : null}
        </div>
      ) : null}

      <EditorContent editor={editor} />
    </div>
  );
}
