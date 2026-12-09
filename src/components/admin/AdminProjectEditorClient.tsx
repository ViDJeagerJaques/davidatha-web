"use client";

import { useRef, useState } from "react";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { TiptapEditor } from "@/components/rich-text/TiptapEditor";
import { PROJECT_DOMAIN_STATUSES } from "@/lib/project-validation";
import { parseStoredRichTextResult, type RichTextDoc } from "@/lib/rich-text";
import type { AdminProjectDetail } from "@/lib/server/project-service";

type SaveState = "clean" | "dirty" | "saving" | "saved" | "error";

type PickerAsset = {
  id: string;
  originalName: string | null;
  mimeType: string;
  sizeBytes: number;
  visibility: "private" | "unlisted" | "public";
  distributionAllowed: boolean;
  verificationStatus: string;
};

type TaxonomyOption = { id: string; name: string };

function createIdempotencyKey(): string {
  return `${Date.now()}.${crypto.randomUUID()}`;
}

export function AdminProjectEditorClient({
  initialProject,
  availableCategories,
  availableTags,
}: {
  initialProject: AdminProjectDetail;
  availableCategories: TaxonomyOption[];
  availableTags: TaxonomyOption[];
}) {
  const [project, setProject] = useState(initialProject);
  const [title, setTitle] = useState(initialProject.title ?? "");
  const [slug, setSlug] = useState(initialProject.slug ?? "");
  const [summary, setSummary] = useState(initialProject.summary ?? "");
  const [contribution, setContribution] = useState(initialProject.contribution ?? "");
  const [team, setTeam] = useState(initialProject.team ?? "");
  const [aiAssistance, setAiAssistance] = useState(initialProject.aiAssistance ?? "");
  const [background, setBackground] = useState(initialProject.background ?? "");
  const [objective, setObjective] = useState(initialProject.objective ?? "");
  const [method, setMethod] = useState(initialProject.method ?? "");
  const [startedOn, setStartedOn] = useState(initialProject.startedOn ?? "");
  const [completedOn, setCompletedOn] = useState(initialProject.completedOn ?? "");
  const [domainStatus, setDomainStatus] = useState(initialProject.domainStatus ?? "");
  const [documentation, setDocumentation] = useState(initialProject.documentation ?? "");
  const [demoUrl, setDemoUrl] = useState(initialProject.demoUrl ?? "");
  const [downloadUrl, setDownloadUrl] = useState(initialProject.downloadUrl ?? "");
  const [featured, setFeatured] = useState(initialProject.featured);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(initialProject.coverMediaId);
  const [categoryIds, setCategoryIds] = useState<string[]>(initialProject.categoryIds);
  const [tagIds, setTagIds] = useState<string[]>(initialProject.tagIds);
  const [technologies, setTechnologies] = useState<Array<{ name: string; sortOrder: number }>>(
    initialProject.technologies.map((t, idx) => ({ name: t.name, sortOrder: idx })),
  );
  const [newTechName, setNewTechName] = useState("");
  const [repositoryReferences, setRepositoryReferences] = useState<
    Array<{ url: string; label: string; source: "manual"; sortOrder: number }>
  >(
    initialProject.repositoryReferences.map((r, idx) => ({
      url: r.url,
      label: r.label ?? "",
      source: "manual",
      sortOrder: idx,
    })),
  );
  const [newRepoUrl, setNewRepoUrl] = useState("");
  const [newRepoLabel, setNewRepoLabel] = useState("");

  const initialParsedBody = parseStoredRichTextResult(initialProject.body);
  const [bodyDoc, setBodyDoc] = useState<RichTextDoc | null>(initialParsedBody.ok ? initialParsedBody.doc : null);
  const [bodyLoadError, setBodyLoadError] = useState(!initialParsedBody.ok);
  const [bodyTouched, setBodyTouched] = useState(false);

  const [saveState, setSaveState] = useState<SaveState>("clean");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lifecyclePending, setLifecyclePending] = useState(false);

  const [publishConfirmation, setPublishConfirmation] = useState<{
    lockVersion: number;
    visibility: "private" | "unlisted" | "public";
  } | null>(null);
  const [destinationVisibility, setDestinationVisibility] = useState<"private" | "unlisted" | "public">(
    initialProject.visibility,
  );

  const [pickerMode, setPickerMode] = useState<"inline" | "cover" | null>(null);
  const [pickerAssets, setPickerAssets] = useState<PickerAsset[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const insertInlineMediaRef = useRef<((assetId: string, alt?: string) => void) | null>(null);

  const [previewData, setPreviewData] = useState<AdminProjectDetail | null>(null);

  const editRevisionRef = useRef(0);
  const pendingSaveRef = useRef<{
    revision: number;
    key: string;
    payload: Record<string, unknown>;
  } | null>(null);
  const pendingLifecycleRef = useRef<{
    action: string;
    key: string;
    payload: Record<string, unknown>;
  } | null>(null);

  const isDraft = project.publicationStatus === "draft";
  const controlsDisabled = !isDraft || lifecyclePending;
  const isDirty = saveState === "dirty" || saveState === "saving";

  function markDirty() {
    editRevisionRef.current += 1;
    setSaveState("dirty");
    setErrorMessage(null);
  }

  function buildDraftPatch(): Record<string, unknown> {
    const patch: Record<string, unknown> = {
      title: title.trim() || null,
      slug: slug.trim() || null,
      summary: summary.trim() || null,
      contribution: contribution.trim() || null,
      team: team.trim() || null,
      aiAssistance: aiAssistance.trim() || null,
      background: background.trim() || null,
      objective: objective.trim() || null,
      method: method.trim() || null,
      startedOn: startedOn.trim() || null,
      completedOn: completedOn.trim() || null,
      domainStatus: domainStatus || null,
      documentation: documentation.trim() || null,
      demoUrl: demoUrl.trim() || null,
      downloadUrl: downloadUrl.trim() || null,
      featured,
      coverMediaId,
      categoryIds,
      tagIds,
      technologies: technologies.map((t, idx) => ({ name: t.name, sortOrder: idx })),
      repositoryReferences: repositoryReferences.map((r, idx) => ({
        url: r.url,
        label: r.label.trim() || null,
        source: "manual",
        sortOrder: idx,
      })),
    };
    if (!bodyLoadError || bodyTouched) {
      patch.body = bodyDoc ? JSON.stringify(bodyDoc) : null;
    }
    return patch;
  }

  async function refreshProject() {
    const res = await fetch(`/api/admin/projects/${project.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.project) {
        setProject(data.project);
        setDestinationVisibility(data.project.visibility);
      }
    }
  }

  async function handleSaveDraft() {
    if (controlsDisabled) return;
    const submittedRevision = editRevisionRef.current;
    setSaveState("saving");
    setErrorMessage(null);
    setStatusMessage(null);

    const patch = buildDraftPatch();
    const canReuse =
      pendingSaveRef.current &&
      pendingSaveRef.current.revision === submittedRevision &&
      JSON.stringify(pendingSaveRef.current.payload) === JSON.stringify(patch);
    const activeIntent = canReuse
      ? pendingSaveRef.current!
      : { revision: submittedRevision, key: createIdempotencyKey(), payload: patch };
    pendingSaveRef.current = activeIntent;

    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lockVersion: project.lockVersion,
          idempotencyKey: activeIntent.key,
          ...activeIntent.payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status >= 400 && res.status < 500) {
          pendingSaveRef.current = null;
        }
        setSaveState("error");
        setErrorMessage(`Gagal menyimpan draf (${data.error ?? res.status}).`);
        return;
      }
      pendingSaveRef.current = null;
      setPublishConfirmation(null);
      setProject((prev) => ({ ...prev, lockVersion: data.lockVersion }));
      if (editRevisionRef.current === submittedRevision) {
        setSaveState("saved");
        setStatusMessage("Draf proyek tersimpan.");
      } else {
        setSaveState("dirty");
      }
    } catch {
      setSaveState("error");
      setErrorMessage("Koneksi terputus saat menyimpan draf. Silakan coba ulang.");
    }
  }

  async function runLifecycle(
    action: "publish" | "archive" | "reopen" | "trash" | "restore" | "visibility",
    extra?: { visibility?: "private" | "unlisted" | "public" },
  ) {
    if (lifecyclePending) return;
    if (action === "publish" && (isDirty || bodyLoadError)) {
      setErrorMessage("Simpan seluruh perubahan draf sebelum mempublikasikan.");
      return;
    }

    const isConfirmedPublish =
      action === "publish" &&
      publishConfirmation !== null &&
      publishConfirmation.lockVersion === project.lockVersion &&
      publishConfirmation.visibility === project.visibility;
    const isConfirmedWiden =
      action === "visibility" &&
      project.publicationStatus === "published" &&
      extra?.visibility !== undefined &&
      extra.visibility !== "private" &&
      publishConfirmation !== null &&
      publishConfirmation.lockVersion === project.lockVersion &&
      publishConfirmation.visibility === extra.visibility;

    if (action === "publish" && !isConfirmedPublish) {
      setErrorMessage("Centang konfirmasi hak distribusi untuk versi dan visibilitas saat ini.");
      return;
    }

    const targetVisibility = extra?.visibility ?? project.visibility;
    const payload: Record<string, unknown> = {
      lockVersion: project.lockVersion,
      action,
      ...(action === "visibility" ? { visibility: extra?.visibility } : {}),
      ...(isConfirmedPublish || isConfirmedWiden
        ? {
            confirmation: {
              confirmed: true,
              id: project.id,
              lockVersion: project.lockVersion,
              action,
              visibility: targetVisibility,
            },
          }
        : {}),
    };

    const canReuse =
      pendingLifecycleRef.current &&
      pendingLifecycleRef.current.action === action &&
      JSON.stringify(pendingLifecycleRef.current.payload) === JSON.stringify(payload);
    const activeIntent = canReuse
      ? pendingLifecycleRef.current!
      : { action, key: createIdempotencyKey(), payload };
    pendingLifecycleRef.current = activeIntent;

    setLifecyclePending(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...activeIntent.payload,
          idempotencyKey: activeIntent.key,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status >= 400 && res.status < 500) {
          pendingLifecycleRef.current = null;
        }
        setErrorMessage(`Operasi lifecycle ${action} ditolak (${data.error ?? res.status}).`);
        return;
      }
      pendingLifecycleRef.current = null;
      setPublishConfirmation(null);
      await refreshProject();
      setStatusMessage(`Status proyek diperbarui (${action}).`);
    } catch {
      setErrorMessage(`Koneksi terputus saat menjalankan ${action}. Silakan coba ulang.`);
    } finally {
      setLifecyclePending(false);
    }
  }

  async function openAssetPicker(mode: "inline" | "cover") {
    setPickerMode(mode);
    setPickerLoading(true);
    setPickerError(null);
    setPickerAssets([]);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (!res.ok) {
        setPickerError("Gagal memuat daftar aset media.");
        return;
      }
      const data = await res.json();
      const assets = Array.isArray(data.assets) ? (data.assets as PickerAsset[]) : [];
      setPickerAssets(
        assets.filter(
          (a) =>
            a.verificationStatus === "verified" &&
            a.distributionAllowed &&
            (mode === "inline" || a.mimeType.startsWith("image/")),
        ),
      );
    } catch {
      setPickerError("Koneksi gagal saat memuat aset media.");
    } finally {
      setPickerLoading(false);
    }
  }

  async function handleLoadPreview() {
    setErrorMessage(null);
    const res = await fetch(`/api/admin/projects/${project.id}/preview`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setErrorMessage(`Gagal memuat pratinjau (${data.error ?? res.status}).`);
      return;
    }
    setPreviewData(data);
  }

  function addTechnology() {
    const trimmed = newTechName.trim();
    if (!trimmed) return;
    if (technologies.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage("Teknologi sudah ada dalam daftar proyek.");
      return;
    }
    setTechnologies((prev) => [...prev, { name: trimmed, sortOrder: prev.length }]);
    setNewTechName("");
    markDirty();
  }

  function addRepository() {
    const trimmedUrl = newRepoUrl.trim();
    if (!trimmedUrl) return;
    if (repositoryReferences.some((r) => r.url === trimmedUrl)) {
      setErrorMessage("URL repositori sudah terdaftar.");
      return;
    }
    setRepositoryReferences((prev) => [
      ...prev,
      { url: trimmedUrl, label: newRepoLabel.trim(), source: "manual", sortOrder: prev.length },
    ]);
    setNewRepoUrl("");
    setNewRepoLabel("");
    markDirty();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-current/20 p-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span>Status: <strong>{project.publicationStatus}</strong></span>
          <span>Visibilitas: <strong>{project.visibility}</strong></span>
          <span>Versi: <strong>{project.lockVersion}</strong></span>
          <span>Penyimpanan: <strong>{saveState}</strong></span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadPreview}
            className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium"
          >
            Pratinjau Admin
          </button>
          {isDraft ? (
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={controlsDisabled || saveState === "saving"}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              {saveState === "saving" ? "Menyimpan..." : "Simpan Draf"}
            </button>
          ) : null}
        </div>
      </div>

      {statusMessage ? (
        <p role="status" className="rounded border border-current/20 p-3 text-sm">
          {statusMessage}
        </p>
      ) : null}
      {errorMessage ? (
        <p role="alert" className="rounded border border-red-500/40 p-3 text-sm text-red-600 dark:text-red-400">
          {errorMessage}
        </p>
      ) : null}

      <fieldset disabled={controlsDisabled} className="space-y-6 disabled:opacity-75">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Judul Proyek (wajib publish)</span>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Slug (wajib untuk publish non-private)</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="block font-medium">Ringkasan (wajib publish)</span>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => { setSummary(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="block font-medium">Kontribusi Pribadi Autentik (wajib publish)</span>
            <textarea
              rows={3}
              value={contribution}
              onChange={(e) => { setContribution(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Peran Tim (opsional)</span>
            <textarea
              rows={2}
              value={team}
              onChange={(e) => { setTeam(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Bantuan AI (opsional, jujur & proporsional)</span>
            <textarea
              rows={2}
              value={aiAssistance}
              onChange={(e) => { setAiAssistance(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Latar Belakang</span>
            <textarea
              rows={2}
              value={background}
              onChange={(e) => { setBackground(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Tujuan</span>
            <textarea
              rows={2}
              value={objective}
              onChange={(e) => { setObjective(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Metode Pengerjaan</span>
            <textarea
              rows={2}
              value={method}
              onChange={(e) => { setMethod(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Dokumentasi</span>
            <textarea
              rows={2}
              value={documentation}
              onChange={(e) => { setDocumentation(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Tanggal Mulai (YYYY-MM-DD)</span>
            <input
              type="date"
              value={startedOn}
              onChange={(e) => { setStartedOn(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Tanggal Selesai (YYYY-MM-DD)</span>
            <input
              type="date"
              value={completedOn}
              onChange={(e) => { setCompletedOn(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Status Domain Proyek</span>
            <select
              value={domainStatus}
              onChange={(e) => { setDomainStatus(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            >
              <option value="">(Tidak ditentukan)</option>
              {PROJECT_DOMAIN_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 pt-6 text-sm">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => { setFeatured(e.target.checked); markDirty(); }}
            />
            <span>Unggulkan di daftar proyek (featured)</span>
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Demo URL (http/https)</span>
            <input
              type="url"
              value={demoUrl}
              onChange={(e) => { setDemoUrl(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Download URL (http/https)</span>
            <input
              type="url"
              value={downloadUrl}
              onChange={(e) => { setDownloadUrl(e.target.value); markDirty(); }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
        </div>

        <section className="space-y-2 rounded border border-current/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Media Sampul Proyek</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => openAssetPicker("cover")}
                className="rounded border border-current/30 px-3 py-1 text-xs"
              >
                Pilih Sampul dari Asset Picker
              </button>
              {coverMediaId ? (
                <button
                  type="button"
                  onClick={() => { setCoverMediaId(null); markDirty(); }}
                  className="rounded border border-current/30 px-3 py-1 text-xs"
                >
                  Hapus Sampul
                </button>
              ) : null}
            </div>
          </div>
          <p className="text-xs opacity-80">
            {coverMediaId ? `Asset ID terpilih: ${coverMediaId}` : "Belum ada media sampul terpilih."}
          </p>
        </section>

        <section className="space-y-3 rounded border border-current/20 p-4">
          <h2 className="text-sm font-semibold">Teknologi ({technologies.length})</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newTechName}
              onChange={(e) => setNewTechName(e.target.value)}
              placeholder="Contoh: TypeScript"
              className="rounded border border-current/25 bg-transparent px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={addTechnology}
              className="rounded border border-current/30 px-3 py-1.5 text-xs"
            >
              Tambah Teknologi
            </button>
          </div>
          <ul className="flex flex-wrap gap-2">
            {technologies.map((tech, idx) => (
              <li key={tech.name} className="flex items-center gap-2 rounded border border-current/25 px-2.5 py-1 text-xs">
                <span>{tech.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setTechnologies((prev) => prev.filter((_, i) => i !== idx));
                    markDirty();
                  }}
                  aria-label={`Hapus teknologi ${tech.name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded border border-current/20 p-4">
          <h2 className="text-sm font-semibold">Referensi Repositori Manual (DEC-026)</h2>
          <div className="grid gap-2 md:grid-cols-3">
            <input
              type="url"
              value={newRepoUrl}
              onChange={(e) => setNewRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              className="rounded border border-current/25 bg-transparent px-3 py-1.5 text-sm md:col-span-2"
            />
            <input
              type="text"
              value={newRepoLabel}
              onChange={(e) => setNewRepoLabel(e.target.value)}
              placeholder="Label opsional (mis. Source code)"
              className="rounded border border-current/25 bg-transparent px-3 py-1.5 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={addRepository}
            className="rounded border border-current/30 px-3 py-1.5 text-xs"
          >
            Tambah Referensi Repositori Manual
          </button>
          <ul className="space-y-2 text-sm">
            {repositoryReferences.map((repo, idx) => (
              <li key={repo.url} className="flex flex-wrap items-center justify-between gap-2 rounded border border-current/20 px-3 py-2">
                <div>
                  <span className="font-medium">{repo.label || repo.url}</span>
                  <span className="ml-2 text-xs opacity-75">[{repo.source}] {repo.url}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRepositoryReferences((prev) => prev.filter((_, i) => i !== idx));
                    markDirty();
                  }}
                  className="text-xs underline"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </section>

        {availableCategories.length > 0 || availableTags.length > 0 ? (
          <section className="grid gap-4 rounded border border-current/20 p-4 md:grid-cols-2">
            <div>
              <h2 className="mb-2 text-sm font-semibold">Kategori Portfolio</h2>
              <div className="space-y-1 text-sm">
                {availableCategories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={categoryIds.includes(cat.id)}
                      onChange={(e) => {
                        setCategoryIds((prev) =>
                          e.target.checked ? [...prev, cat.id] : prev.filter((item) => item !== cat.id),
                        );
                        markDirty();
                      }}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-2 text-sm font-semibold">Tag Portfolio</h2>
              <div className="space-y-1 text-sm">
                {availableTags.map((tag) => (
                  <label key={tag.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={tagIds.includes(tag.id)}
                      onChange={(e) => {
                        setTagIds((prev) =>
                          e.target.checked ? [...prev, tag.id] : prev.filter((item) => item !== tag.id),
                        );
                        markDirty();
                      }}
                    />
                    <span>{tag.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="space-y-3 rounded border border-current/20 p-4">
          <h2 className="text-sm font-semibold">Narasi & Studi Kasus (Rich Text)</h2>
          {bodyLoadError && !bodyTouched ? (
            <p role="alert" className="text-xs text-amber-600 dark:text-amber-400">
              Dokumen rich-text tersimpan tidak dapat dibaca. Simpan metadata tidak akan menimpanya sampai Anda menyunting ulang isi narasi.
            </p>
          ) : null}
          <TiptapEditor
            initialDoc={bodyDoc}
            initialParseFailed={!initialParsedBody.ok}
            disabled={controlsDisabled}
            onChange={(nextDoc) => {
              setBodyDoc(nextDoc);
              setBodyTouched(true);
              setBodyLoadError(false);
              markDirty();
            }}
            onBodyLoadErrorChange={(hasError) => setBodyLoadError(hasError)}
            onOpenAssetPicker={(insertFn) => {
              insertInlineMediaRef.current = insertFn;
              void openAssetPicker("inline");
            }}
          />
        </section>
      </fieldset>

      {pickerMode ? (
        <section aria-label="Asset Picker" className="space-y-3 rounded border border-current/30 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Asset Picker ({pickerMode === "cover" ? "Sampul Proyek" : "Media Inline"})
            </h2>
            <button type="button" onClick={() => setPickerMode(null)} className="text-xs underline">
              Tutup
            </button>
          </div>
          {pickerLoading ? <p className="text-xs">Memuat aset terverifikasi...</p> : null}
          {pickerError ? <p className="text-xs text-red-600">{pickerError}</p> : null}
          {!pickerLoading && !pickerError && pickerAssets.length === 0 ? (
            <p className="text-xs opacity-80">Tidak ada aset terverifikasi yang memenuhi syarat.</p>
          ) : null}
          <ul className="space-y-2 text-xs">
            {pickerAssets.map((asset) => (
              <li key={asset.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-current/20 p-2">
                <span>
                  {asset.originalName ?? asset.id} ({asset.mimeType}, {asset.visibility})
                </span>
                <button
                  type="button"
                  disabled={controlsDisabled}
                  onClick={() => {
                    if (pickerMode === "cover") {
                      setCoverMediaId(asset.id);
                      markDirty();
                    } else {
                      insertInlineMediaRef.current?.(asset.id, asset.originalName ?? asset.id);
                    }
                    setPickerMode(null);
                  }}
                  className="rounded border border-current/30 px-2.5 py-1 disabled:opacity-50"
                >
                  Pilih
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="lifecycle-heading" className="space-y-4 rounded border border-current/20 p-4">
        <h2 id="lifecycle-heading" className="text-sm font-semibold">Lifecycle & Visibilitas</h2>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span>Visibilitas:</span>
            <select
              value={destinationVisibility}
              disabled={lifecyclePending || project.publicationStatus === "trash"}
              onChange={(e) => {
                setDestinationVisibility(e.target.value as "private" | "unlisted" | "public");
                setPublishConfirmation(null);
              }}
              className="rounded border border-current/25 bg-transparent px-2 py-1 text-sm"
            >
              <option value="private">private</option>
              <option value="unlisted">unlisted</option>
              <option value="public">public</option>
            </select>
          </label>
          <button
            type="button"
            disabled={lifecyclePending || destinationVisibility === project.visibility}
            onClick={() => runLifecycle("visibility", { visibility: destinationVisibility })}
            className="rounded border border-current/30 px-3 py-1 text-xs disabled:opacity-50"
          >
            Ubah Visibilitas
          </button>
        </div>

        {(isDraft || (project.publicationStatus === "published" && destinationVisibility !== "private")) ? (
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={
                publishConfirmation !== null &&
                publishConfirmation.lockVersion === project.lockVersion &&
                publishConfirmation.visibility ===
                  (isDraft ? project.visibility : destinationVisibility)
              }
              onChange={(e) =>
                setPublishConfirmation(
                  e.target.checked
                    ? {
                        lockVersion: project.lockVersion,
                        visibility: isDraft ? project.visibility : destinationVisibility,
                      }
                    : null,
                )
              }
            />
            <span>
              Saya mengonfirmasi hak distribusi dan keaslian kontribusi pribadi untuk versi {project.lockVersion} ({isDraft ? project.visibility : destinationVisibility}).
            </span>
          </label>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {project.publicationStatus === "draft" ? (
            <button
              type="button"
              disabled={lifecyclePending || isDirty || bodyLoadError}
              onClick={() => runLifecycle("publish")}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              Publish
            </button>
          ) : null}
          {project.publicationStatus === "published" ? (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("archive")}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              Archive
            </button>
          ) : null}
          {project.publicationStatus === "archived" ? (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("reopen")}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              Reopen ke Draft
            </button>
          ) : null}
          {project.publicationStatus !== "trash" ? (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("trash")}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              Pindahkan ke Trash
            </button>
          ) : (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("restore")}
              className="rounded border border-current/30 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
            >
              Restore ke Draft
            </button>
          )}
        </div>
      </section>

      {previewData ? (
        <section aria-label="Pratinjau Admin" className="space-y-4 rounded border border-current/25 p-5">
          <h2 className="type-editorial text-2xl">{previewData.title ?? "(Tanpa judul)"}</h2>
          {previewData.summary ? <p className="text-sm">{previewData.summary}</p> : null}
          {previewData.contribution ? (
            <p className="text-sm"><strong>Kontribusi Pribadi:</strong> {previewData.contribution}</p>
          ) : null}
          {previewData.aiAssistance ? (
            <p className="text-sm"><strong>Bantuan AI:</strong> {previewData.aiAssistance}</p>
          ) : null}
          {previewData.body && parseStoredRichTextResult(previewData.body).ok ? (
            <RichTextRenderer
              doc={parseStoredRichTextResult(previewData.body).ok ? (parseStoredRichTextResult(previewData.body) as { ok: true; doc: RichTextDoc }).doc : null}
              contentId={previewData.id}
              previewMode={true}
              mediaMimeById={previewData.mediaMimeById}
            />
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
