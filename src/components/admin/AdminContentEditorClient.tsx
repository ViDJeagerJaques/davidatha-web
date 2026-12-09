"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { TiptapEditor } from "@/components/rich-text/TiptapEditor";
import { parseStoredRichText, type RichTextDoc } from "@/lib/rich-text";

export type AdminContentDetail = {
  id: string;
  kind: string;
  slug: string | null;
  title: string | null;
  body: string | null;
  publicationStatus: string;
  visibility: string;
  lockVersion: number;
  updatedAt: string;
  publishedAt: string | null;
  summary: string | null;
  contribution: string | null;
};

type PickerAsset = {
  id: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string | null;
  visibility: string;
};

type SaveState = "clean" | "dirty" | "saving" | "saved" | "error";

export function AdminContentEditorClient({ initialItem }: { initialItem: AdminContentDetail }) {
  const [item, setItem] = useState<AdminContentDetail>(initialItem);
  const [title, setTitle] = useState(initialItem.title ?? "");
  const [slug, setSlug] = useState(initialItem.slug ?? "");
  const [summary, setSummary] = useState(initialItem.summary ?? "");
  const [contribution, setContribution] = useState(initialItem.contribution ?? "");
  const [bodyDoc, setBodyDoc] = useState<RichTextDoc | null>(() => parseStoredRichText(initialItem.body));
  const [saveState, setSaveState] = useState<SaveState>("clean");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{
    title: string | null;
    summary: string | null;
    contribution: string | null;
    doc: RichTextDoc | null;
    publicationStatus: string;
    visibility: string;
  } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerAssets, setPickerAssets] = useState<PickerAsset[]>([]);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [publishConfirm, setPublishConfirm] = useState(false);
  const [publishVisibility, setPublishVisibility] = useState<"private" | "unlisted" | "public">("private");
  const insertMediaRef = useRef<((assetId: string, alt?: string) => void) | null>(null);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (saveState === "dirty" || saveState === "saving") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  const markDirty = () => {
    setSaveState("dirty");
    setStatusMessage(null);
  };

  const handleSaveDraft = async () => {
    if (item.publicationStatus !== "draft") {
      setSaveState("error");
      setStatusMessage("Konten harus berstatus draft untuk disunting.");
      return;
    }
    setSaveState("saving");
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: item.lockVersion,
          idempotencyKey: `${Date.now()}.${crypto.randomUUID()}`,
          patch: {
            title: title.trim() || null,
            slug: slug.trim() || null,
            summary: summary.trim() || null,
            contribution: contribution.trim() || null,
            body: bodyDoc,
          },
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setSaveState("error");
        setStatusMessage(
          payload.error?.code === "CONFLICT"
            ? "Konflik versi (lock_version usang). Muat ulang sebelum menimpa."
            : `Gagal menyimpan draf (${payload.error?.code ?? response.status}).`,
        );
        return;
      }
      setItem((prev) => ({
        ...prev,
        lockVersion: payload.data!.lockVersion,
        title: title.trim() || null,
        slug: slug.trim() || null,
        summary: summary.trim() || null,
        contribution: contribution.trim() || null,
      }));
      setSaveState("saved");
      setStatusMessage(`Draf tersimpan (v${payload.data.lockVersion}).`);
    } catch {
      setSaveState("error");
      setStatusMessage("Gagal terhubung ke server saat menyimpan.");
    }
  };

  const handlePreview = async () => {
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}/preview`, { cache: "no-store" });
      const payload = (await response.json()) as {
        id?: string;
        title?: string | null;
        summary?: string | null;
        contribution?: string | null;
        body?: string | null;
        publicationStatus?: string;
        visibility?: string;
        error?: string;
      };
      if (!response.ok || !payload.id) {
        setStatusMessage(`Gagal memuat preview (${payload.error ?? response.status}).`);
        return;
      }
      setPreviewData({
        title: payload.title ?? null,
        summary: payload.summary ?? null,
        contribution: payload.contribution ?? null,
        doc: parseStoredRichText(payload.body),
        publicationStatus: payload.publicationStatus ?? item.publicationStatus,
        visibility: payload.visibility ?? item.visibility,
      });
    } catch {
      setStatusMessage("Gagal terhubung ke server saat memuat preview.");
    }
  };

  const handlePublish = async () => {
    if (!publishConfirm) {
      setStatusMessage("Centang konfirmasi publikasi terlebih dahulu.");
      return;
    }
    setSaveState("saving");
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockVersion: item.lockVersion,
          action: "publish",
          idempotencyKey: `${Date.now()}.${crypto.randomUUID()}`,
          confirmation: {
            confirmed: true,
            id: item.id,
            lockVersion: item.lockVersion,
            action: "publish",
            visibility: item.visibility,
          },
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setSaveState("error");
        setStatusMessage(`Gagal mempublikasikan (${payload.error?.code ?? response.status}).`);
        return;
      }
      setItem((prev) => ({
        ...prev,
        publicationStatus: "published",
        lockVersion: payload.data!.lockVersion,
      }));
      setSaveState("saved");
      setStatusMessage(`Dipublikasikan pada v${payload.data.lockVersion}.`);
    } catch {
      setSaveState("error");
      setStatusMessage("Gagal terhubung ke server saat publikasi.");
    }
  };

  const handleVisibilityChange = async () => {
    setSaveState("saving");
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockVersion: item.lockVersion,
          action: "visibility",
          visibility: publishVisibility,
          idempotencyKey: `${Date.now()}.${crypto.randomUUID()}`,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setSaveState("error");
        setStatusMessage(`Gagal mengubah visibilitas (${payload.error?.code ?? response.status}).`);
        return;
      }
      setItem((prev) => ({
        ...prev,
        visibility: publishVisibility,
        lockVersion: payload.data!.lockVersion,
      }));
      setSaveState("saved");
      setStatusMessage(`Visibilitas diubah ke ${publishVisibility} (v${payload.data.lockVersion}).`);
    } catch {
      setSaveState("error");
      setStatusMessage("Gagal mengubah visibilitas.");
    }
  };

  const openAssetPicker = async (insertFn: (assetId: string, alt?: string) => void) => {
    insertMediaRef.current = insertFn;
    setPickerOpen(true);
    setPickerLoading(true);
    setPickerError(null);
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { assets: PickerAsset[] };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setPickerError(payload.error?.code ?? "Gagal memuat daftar media terverifikasi.");
        setPickerAssets([]);
      } else {
        setPickerAssets(payload.data.assets);
      }
    } catch {
      setPickerError("Gagal memuat daftar media.");
    } finally {
      setPickerLoading(false);
    }
  };

  const stateLabel: Record<SaveState, string> = {
    clean: "Tersinkron",
    dirty: "Perubahan belum disimpan",
    saving: "Menyimpan...",
    saved: "Tersimpan",
    error: "Gagal menyimpan",
  };

  const isDraft = item.publicationStatus === "draft";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-current/15 p-3 text-xs">
        <div className="font-mono">
          Status: <strong>{item.publicationStatus}</strong> · Visibilitas: <strong>{item.visibility}</strong> ·{" "}
          <span>v{item.lockVersion}</span>
        </div>
        <div aria-live="polite" className="font-medium">
          {stateLabel[saveState]}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="editor-title" className="type-label mb-1 block">
            Judul
          </label>
          <input
            id="editor-title"
            type="text"
            value={title}
            disabled={!isDraft}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty();
            }}
            className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm disabled:opacity-60"
          />
        </div>
        <div>
          <label htmlFor="editor-slug" className="type-label mb-1 block">
            Slug
          </label>
          <input
            id="editor-slug"
            type="text"
            value={slug}
            disabled={!isDraft}
            onChange={(e) => {
              setSlug(e.target.value);
              markDirty();
            }}
            className="w-full rounded border border-current/25 bg-transparent px-3 py-2 font-mono text-sm disabled:opacity-60"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="editor-summary" className="type-label mb-1 block">
            Ringkasan
          </label>
          <textarea
            id="editor-summary"
            rows={2}
            value={summary}
            disabled={!isDraft}
            onChange={(e) => {
              setSummary(e.target.value);
              markDirty();
            }}
            className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm disabled:opacity-60"
          />
        </div>
        <div>
          <label htmlFor="editor-contribution" className="type-label mb-1 block">
            Kontribusi Pribadi
          </label>
          <textarea
            id="editor-contribution"
            rows={2}
            value={contribution}
            disabled={!isDraft}
            onChange={(e) => {
              setContribution(e.target.value);
              markDirty();
            }}
            className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="type-label block">Isi Rich Text</span>
        <TiptapEditor
          initialDoc={bodyDoc}
          disabled={!isDraft}
          onChange={(nextDoc) => {
            setBodyDoc(nextDoc);
            markDirty();
          }}
          onOpenAssetPicker={openAssetPicker}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-current/15 pt-4">
        <button
          type="button"
          disabled={!isDraft || saveState === "saving"}
          onClick={handleSaveDraft}
          className="rounded border border-current px-4 py-2 text-sm font-medium hover:bg-current/10 disabled:opacity-50"
        >
          Simpan draf
        </button>
        <button
          type="button"
          onClick={handlePreview}
          className="rounded border border-current/40 px-4 py-2 text-sm font-medium hover:bg-current/5"
        >
          Preview
        </button>
        <Link
          href="/admin/content"
          className="text-link ml-auto text-xs underline underline-offset-4"
        >
          Kembali ke daftar
        </Link>
      </div>

      {statusMessage ? (
        <p role="status" className="text-xs font-medium">
          {statusMessage}
        </p>
      ) : null}

      {isDraft ? (
        <div className="space-y-3 rounded border border-current/15 p-4 text-xs">
          <h2 className="type-functional text-sm font-semibold">Visibilitas &amp; Publikasi</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="visibility-select">Visibilitas draf:</label>
            <select
              id="visibility-select"
              value={publishVisibility}
              onChange={(e) => setPublishVisibility(e.target.value as "private" | "unlisted" | "public")}
              className="rounded border border-current/25 bg-transparent px-2 py-1"
            >
              <option value="private">private</option>
              <option value="unlisted">unlisted</option>
              <option value="public">public</option>
            </select>
            <button
              type="button"
              onClick={handleVisibilityChange}
              className="rounded border border-current/30 px-3 py-1 hover:bg-current/5"
            >
              Ubah visibilitas
            </button>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={publishConfirm}
              onChange={(e) => setPublishConfirm(e.target.checked)}
            />
            <span>Saya mengonfirmasi publikasi dan kelayakan distribusi konten ini.</span>
          </label>
          <button
            type="button"
            onClick={handlePublish}
            className="rounded border border-current px-4 py-1.5 font-medium hover:bg-current/10"
          >
            Publikasikan
          </button>
        </div>
      ) : null}

      {pickerOpen ? (
        <section
          aria-label="Asset Picker Media Terverifikasi"
          className="space-y-3 rounded border border-current/30 p-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="type-functional text-sm font-semibold">Pilih Media Terverifikasi (TASK-020)</h2>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="rounded border border-current/25 px-2 py-1 text-xs"
            >
              Tutup
            </button>
          </div>
          {pickerLoading ? <p className="text-xs opacity-75">Memuat daftar aset...</p> : null}
          {pickerError ? <p className="text-xs text-red-600 dark:text-red-400">{pickerError}</p> : null}
          {!pickerLoading && !pickerError && pickerAssets.length === 0 ? (
            <p className="text-xs opacity-80">Belum ada aset media terverifikasi yang diizinkan untuk distribusi.</p>
          ) : null}
          <ul className="space-y-2">
            {pickerAssets.map((asset) => (
              <li key={asset.id} className="flex items-center justify-between gap-2 rounded border border-current/15 p-2 text-xs">
                <span className="truncate font-mono">
                  {asset.originalName ?? asset.id} ({asset.mimeType}, {asset.sizeBytes} B)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    insertMediaRef.current?.(asset.id, asset.originalName ?? undefined);
                    setPickerOpen(false);
                  }}
                  className="rounded border border-current/30 px-2 py-1 font-medium hover:bg-current/5"
                >
                  Sisipkan
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {previewData ? (
        <section
          aria-label="Preview Konten Terotorisasi"
          className="space-y-3 rounded border border-current/25 p-5"
        >
          <div className="flex items-center justify-between border-b border-current/15 pb-2 text-xs">
            <span className="font-mono">
              Preview Privat (no-store) · {previewData.publicationStatus} · {previewData.visibility}
            </span>
            <button
              type="button"
              onClick={() => setPreviewData(null)}
              className="rounded border border-current/25 px-2 py-1"
            >
              Tutup Preview
            </button>
          </div>
          <h2 className="type-editorial text-2xl">{previewData.title?.trim() || "(Tanpa judul)"}</h2>
          {previewData.summary ? <p className="text-sm opacity-85">{previewData.summary}</p> : null}
          <RichTextRenderer doc={previewData.doc} contentId={item.id} previewMode />
        </section>
      ) : null}
    </div>
  );
}
