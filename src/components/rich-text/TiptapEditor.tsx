"use client";

import { useEffect, useState } from "react";
import Link from "@tiptap/extension-link";
import { EditorContent, mergeAttributes, Node, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { isSafeRichTextUrl, type RichTextDoc } from "@/lib/rich-text";

const MediaAssetExtension = Node.create({
  name: "mediaAsset",
  group: "block",
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      assetId: { default: "" },
      alt: { default: null },
      caption: { default: null },
    };
  },
  parseHTML() {
    return [{ tag: "figure[data-media-asset-id]" }];
  },
  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, unknown> }) {
    return [
      "figure",
      mergeAttributes({
        "data-media-asset-id": String(HTMLAttributes.assetId ?? ""),
        class: "my-3 rounded border border-current/20 px-3 py-2 text-xs font-mono",
      }),
      `[Media: ${String(HTMLAttributes.assetId ?? "")}]`,
    ];
  },
});

type TiptapEditorProps = {
  initialDoc: RichTextDoc | null;
  disabled?: boolean;
  onChange: (doc: RichTextDoc) => void;
  onOpenAssetPicker: (insertFn: (assetId: string, alt?: string) => void) => void;
};

export function TiptapEditor({ initialDoc, disabled, onChange, onOpenAssetPicker }: TiptapEditorProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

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
    content: initialDoc ?? { type: "doc", content: [{ type: "paragraph" }] },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getJSON() as RichTextDoc);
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
      editor.setEditable(!disabled);
    }
  }, [editor, disabled]);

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
      <div
        role="toolbar"
        aria-label="Pemformatan rich text"
        className="flex flex-wrap items-center gap-1.5 rounded-t border border-current/20 p-2"
      >
        <button
          type="button"
          className={buttonClass(editor.isActive("bold"))}
          aria-pressed={editor.isActive("bold")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("italic"))}
          aria-pressed={editor.isActive("italic")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("strike"))}
          aria-pressed={editor.isActive("strike")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          Strike
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("code"))}
          aria-pressed={editor.isActive("code")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          Code
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("heading", { level: 2 }))}
          aria-pressed={editor.isActive("heading", { level: 2 })}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("heading", { level: 3 }))}
          aria-pressed={editor.isActive("heading", { level: 3 })}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("bulletList"))}
          aria-pressed={editor.isActive("bulletList")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          Bullet
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("orderedList"))}
          aria-pressed={editor.isActive("orderedList")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          Ordered
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("blockquote"))}
          aria-pressed={editor.isActive("blockquote")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Quote
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("codeBlock"))}
          aria-pressed={editor.isActive("codeBlock")}
          disabled={disabled}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          Code Block
        </button>
        <button
          type="button"
          className={buttonClass(editor.isActive("link") || showLinkInput)}
          aria-pressed={editor.isActive("link")}
          disabled={disabled}
          onClick={() => {
            setLinkUrl(String(editor.getAttributes("link").href ?? ""));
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
