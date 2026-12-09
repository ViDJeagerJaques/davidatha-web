"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { TiptapEditor } from "@/components/rich-text/TiptapEditor";
import {
  buildDraftUpdatePatch,
  isDraftEditingDisabled,
  parseStoredRichTextResult,
  resolveLifecycleIntent,
  resolveSaveDraftIntent,
  type PendingLifecycleIntent,
  type PendingSaveIntent,
  type RichTextDoc,
} from "@/lib/rich-text";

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
  const [initialBodyParse] = useState(() => parseStoredRichTextResult(initialItem.body));
  const [bodyDoc, setBodyDoc] = useState<RichTextDoc | null>(initialBodyParse.ok ? initialBodyParse.doc : null);
  const [bodyLoadError, setBodyLoadError] = useState(!initialBodyParse.ok);
  const [bodyEdited, setBodyEdited] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("clean");
  const [lifecyclePending, setLifecyclePending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{
    title: string | null;
    summary: string | null;
    contribution: string | null;
    doc: RichTextDoc | null;
    publicationStatus: string;
    visibility: string;
    mediaMimeById?: Record<string, string>;
  } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerLoaded, setPickerLoaded] = useState(false);
  const [pickerAssets, setPickerAssets] = useState<PickerAsset[]>([]);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [confirmedTarget, setConfirmedTarget] = useState<{ lockVersion: number; visibility: string } | null>(null);
  const [publishVisibility, setPublishVisibility] = useState<"private" | "unlisted" | "public">(
    (initialItem.visibility as "private" | "unlisted" | "public") ?? "private",
  );
  const [editRevision, setEditRevision] = useState(0);
  const [savedRevision, setSavedRevision] = useState(0);
  const insertMediaRef = useRef<((assetId: string, alt?: string) => void) | null>(null);
  const editRevisionRef = useRef(0);
  const savedRevisionRef = useRef(0);
  const pendingSaveRef = useRef<PendingSaveIntent | null>(null);
  const pendingArchiveRef = useRef<PendingLifecycleIntent | null>(null);
  const pickerOpenRef = useRef(false);
  const pickerRequestIdRef = useRef(0);

  const hasUnsavedChanges =
    saveState === "dirty" || saveState === "saving" || editRevision !== savedRevision;
  const isPublishConfirmed =
    confirmedTarget !== null &&
    confirmedTarget.lockVersion === item.lockVersion &&
    confirmedTarget.visibility === item.visibility;

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  const markDirty = () => {
    editRevisionRef.current += 1;
    setEditRevision(editRevisionRef.current);
    setSaveState("dirty");
    setStatusMessage(null);
  };

  const handleSaveDraft = async () => {
    if (item.publicationStatus !== "draft") {
      setSaveState("error");
      setStatusMessage("Konten harus berstatus draft untuk disunting.");
      return;
    }
    const submittedRevision = editRevisionRef.current;
    const saveIntent = resolveSaveDraftIntent(
      pendingSaveRef.current,
      submittedRevision,
      item.lockVersion,
      () => `${Date.now()}.${crypto.randomUUID()}`,
    );
    pendingSaveRef.current = saveIntent;
    setSaveState("saving");
    setStatusMessage(null);
    try {
      const patch = buildDraftUpdatePatch({
        title,
        slug,
        summary,
        contribution,
        bodyDoc,
        bodyLoadError,
        bodyEdited,
      });

      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          lockVersion: saveIntent.lockVersion,
          idempotencyKey: saveIntent.idempotencyKey,
          patch,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        if (response.status >= 400 && response.status < 500) {
          pendingSaveRef.current = null;
        }
        setSaveState(editRevisionRef.current !== submittedRevision ? "dirty" : "error");
        setStatusMessage(
          payload.error?.code === "CONFLICT"
            ? "Konflik versi (lock_version usang). Muat ulang sebelum menimpa."
            : `Gagal menyimpan draf (${payload.error?.code ?? response.status}).`,
        );
        return;
      }
      pendingSaveRef.current = null;
      savedRevisionRef.current = submittedRevision;
      setSavedRevision(submittedRevision);
      setConfirmedTarget(null);
      setItem((prev) => ({
        ...prev,
        lockVersion: payload.data!.lockVersion,
        title: title.trim() || null,
        slug: slug.trim() || null,
        summary: summary.trim() || null,
        contribution: contribution.trim() || null,
      }));
      if (editRevisionRef.current === submittedRevision) {
        setSaveState("saved");
        setStatusMessage(`Draf tersimpan (v${payload.data.lockVersion}).`);
      } else {
        setSaveState("dirty");
        setStatusMessage(`Versi v${payload.data.lockVersion} tersimpan, masih ada perubahan baru belum disimpan.`);
      }
    } catch {
      setSaveState(editRevisionRef.current !== submittedRevision ? "dirty" : "error");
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
        mediaMimeById?: Record<string, string>;
        error?: string;
      };
      if (!response.ok || !payload.id) {
        setStatusMessage(`Gagal memuat preview (${payload.error ?? response.status}).`);
        return;
      }
      const parsedPreviewBody = parseStoredRichTextResult(payload.body);
      if (!parsedPreviewBody.ok) {
        setStatusMessage("Isi rich text tersimpan tidak dapat dirender pada preview.");
        return;
      }
      setPreviewData({
        title: payload.title ?? null,
        summary: payload.summary ?? null,
        contribution: payload.contribution ?? null,
        doc: parsedPreviewBody.doc,
        publicationStatus: payload.publicationStatus ?? item.publicationStatus,
        visibility: payload.visibility ?? item.visibility,
        mediaMimeById: payload.mediaMimeById,
      });
    } catch {
      setStatusMessage("Gagal terhubung ke server saat memuat preview.");
    }
  };

  const handlePublish = async () => {
    if (hasUnsavedChanges) {
      setStatusMessage("Simpan perubahan draf terlebih dahulu sebelum mempublikasikan.");
      return;
    }
    if (!isPublishConfirmed || !confirmedTarget) {
      setStatusMessage("Centang konfirmasi publikasi untuk versi dan visibilitas saat ini terlebih dahulu.");
      return;
    }
    setLifecyclePending(true);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockVersion: confirmedTarget.lockVersion,
          action: "publish",
          idempotencyKey: `${Date.now()}.${crypto.randomUUID()}`,
          confirmation: {
            confirmed: true,
            id: item.id,
            lockVersion: confirmedTarget.lockVersion,
            action: "publish",
            visibility: confirmedTarget.visibility,
          },
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        setStatusMessage(`Gagal mempublikasikan (${payload.error?.code ?? response.status}).`);
        return;
      }
      setConfirmedTarget(null);
      setItem((prev) => ({
        ...prev,
        publicationStatus: "published",
        lockVersion: payload.data!.lockVersion,
      }));
      setStatusMessage(`Dipublikasikan pada v${payload.data.lockVersion}.`);
    } catch {
      setStatusMessage("Gagal terhubung ke server saat publikasi.");
    } finally {
      setLifecyclePending(false);
    }
  };

  const handleArchive = async () => {
    const archiveIntent = resolveLifecycleIntent(
      pendingArchiveRef.current,
      "archive",
      item.lockVersion,
      () => `${Date.now()}.${crypto.randomUUID()}`,
    );
    pendingArchiveRef.current = archiveIntent;
    setLifecyclePending(true);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/admin/content/${item.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockVersion: archiveIntent.lockVersion,
          action: "archive",
          idempotencyKey: archiveIntent.idempotencyKey,
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        if (response.status >= 400 && response.status < 500) {
          pendingArchiveRef.current = null;
        }
        setStatusMessage(`Gagal mengarsipkan (${payload.error?.code ?? response.status}).`);
        return;
      }
      pendingArchiveRef.current = null;
      setConfirmedTarget(null);
      setItem((prev) => ({
        ...prev,
        publicationStatus: "archived",
        lockVersion: payload.data!.lockVersion,
      }));
      setStatusMessage(`Konten diarsipkan pada v${payload.data.lockVersion}.`);
    } catch {
      setStatusMessage("Gagal terhubung ke server saat mengarsipkan.");
    } finally {
      setLifecyclePending(false);
    }
  };

  const handleVisibilityChange = async () => {
    setLifecyclePending(true);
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
        setStatusMessage(`Gagal mengubah visibilitas (${payload.error?.code ?? response.status}).`);
        return;
      }
      setConfirmedTarget(null);
      setItem((prev) => ({
        ...prev,
        visibility: publishVisibility,
        lockVersion: payload.data!.lockVersion,
      }));
      setStatusMessage(`Visibilitas diubah ke ${publishVisibility} (v${payload.data.lockVersion}).`);
    } catch {
      setStatusMessage("Gagal mengubah visibilitas.");
    } finally {
      setLifecyclePending(false);
    }
  };

  const closeAssetPicker = () => {
    pickerOpenRef.current = false;
    pickerRequestIdRef.current += 1;
    setPickerOpen(false);
    setPickerLoading(false);
    setPickerLoaded(false);
    setPickerAssets([]);
    setPickerError(null);
  };

  const openAssetPicker = async (insertFn: (assetId: string, alt?: string) => void) => {
    insertMediaRef.current = insertFn;
    pickerOpenRef.current = true;
    const reqId = ++pickerRequestIdRef.current;
    setPickerOpen(true);
    setPickerLoading(true);
    setPickerLoaded(false);
    setPickerAssets([]);
    setPickerError(null);
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { assets: PickerAsset[] };
        error?: { code: string };
      };
      if (!pickerOpenRef.current || pickerRequestIdRef.current !== reqId) return;
      if (!response.ok || !payload.ok || !payload.data) {
        setPickerError(payload.error?.code ?? "Gagal memuat daftar media terverifikasi.");
        setPickerAssets([]);
        setPickerLoaded(false);
      } else {
        setPickerAssets(payload.data.assets);
        setPickerLoaded(true);
      }
    } catch {
      if (!pickerOpenRef.current || pickerRequestIdRef.current !== reqId) return;
      setPickerError("Gagal memuat daftar media.");
      setPickerAssets([]);
      setPickerLoaded(false);
    } finally {
      if (pickerOpenRef.current && pickerRequestIdRef.current === reqId) {
        setPickerLoading(false);
      }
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
  const isPublished = item.publicationStatus === "published";
  const draftEditingDisabled = isDraftEditingDisabled(item.publicationStatus, lifecyclePending);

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
            disabled={draftEditingDisabled}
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
            disabled={draftEditingDisabled}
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
            disabled={draftEditingDisabled}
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
            disabled={draftEditingDisabled}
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
          initialParseFailed={!initialBodyParse.ok}
          disabled={draftEditingDisabled}
          onBodyLoadErrorChange={setBodyLoadError}
          onChange={(nextDoc) => {
            setBodyDoc(nextDoc);
            setBodyEdited(true);
            markDirty();
          }}
          onOpenAssetPicker={openAssetPicker}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-current/15 pt-4">
        <button
          type="button"
          disabled={draftEditingDisabled || saveState === "saving"}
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
              disabled={lifecyclePending}
              onClick={handleVisibilityChange}
              className="rounded border border-current/30 px-3 py-1 hover:bg-current/5 disabled:opacity-50"
            >
              Ubah visibilitas
            </button>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isPublishConfirmed}
              disabled={hasUnsavedChanges}
              onChange={(e) => {
                if (e.target.checked && !hasUnsavedChanges) {
                  setConfirmedTarget({ lockVersion: item.lockVersion, visibility: item.visibility });
                } else {
                  setConfirmedTarget(null);
                }
              }}
            />
            <span>
              Saya mengonfirmasi publikasi dan kelayakan distribusi konten ini (v{item.lockVersion}, {item.visibility}).
            </span>
          </label>
          <button
            type="button"
            disabled={lifecyclePending || hasUnsavedChanges || !isPublishConfirmed}
            onClick={handlePublish}
            className="rounded border border-current px-4 py-1.5 font-medium hover:bg-current/10 disabled:opacity-50"
          >
            Publikasikan
          </button>
        </div>
      ) : null}

      {isPublished ? (
        <div className="space-y-3 rounded border border-current/15 p-4 text-xs">
          <h2 className="type-functional text-sm font-semibold">Pengelolaan Konten Terpublikasi</h2>
          <p className="opacity-80">Konten yang telah dipublikasikan dapat diarsipkan untuk mengembalikan ke status archived.</p>
          <button
            type="button"
            disabled={lifecyclePending}
            onClick={handleArchive}
            className="rounded border border-current px-4 py-1.5 font-medium hover:bg-current/10 disabled:opacity-50"
          >
            Arsipkan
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
              onClick={closeAssetPicker}
              className="rounded border border-current/25 px-2 py-1 text-xs"
            >
              Tutup
            </button>
          </div>
          {pickerLoading ? <p className="text-xs opacity-75">Memuat daftar aset...</p> : null}
          {pickerError ? <p className="text-xs text-red-600 dark:text-red-400">{pickerError}</p> : null}
          {pickerLoaded && !pickerLoading && !pickerError && pickerAssets.length === 0 ? (
            <p className="text-xs opacity-80">Belum ada aset media terverifikasi yang diizinkan untuk distribusi.</p>
          ) : null}
          {pickerLoaded && !pickerLoading && !pickerError && pickerAssets.length > 0 ? (
            <ul className="space-y-2">
              {pickerAssets.map((asset) => (
                <li key={asset.id} className="flex items-center justify-between gap-2 rounded border border-current/15 p-2 text-xs">
                  <span className="truncate font-mono">
                    {asset.originalName ?? asset.id} ({asset.mimeType}, {asset.sizeBytes} B)
                  </span>
                  <button
                    type="button"
                    disabled={draftEditingDisabled}
                    onClick={() => {
                      if (draftEditingDisabled) return;
                      insertMediaRef.current?.(asset.id, asset.originalName ?? undefined);
                      closeAssetPicker();
                    }}
                    className="rounded border border-current/30 px-2 py-1 font-medium hover:bg-current/5 disabled:opacity-50"
                  >
                    Sisipkan
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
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
          {previewData.contribution ? (
            <p className="text-sm">
              <strong>Kontribusi:</strong> {previewData.contribution}
            </p>
          ) : null}
          <RichTextRenderer
            doc={previewData.doc}
            contentId={item.id}
            previewMode
            mediaMimeById={previewData.mediaMimeById}
          />
        </section>
      ) : null}
    </div>
  );
}
