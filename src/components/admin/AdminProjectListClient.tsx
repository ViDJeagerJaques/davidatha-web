"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { AdminProjectListItem } from "@/lib/server/project-service";

function createIdempotencyKey(): string {
  return `${Date.now()}.${crypto.randomUUID()}`;
}

export function AdminProjectListClient({
  initialProjects,
}: {
  initialProjects: AdminProjectListItem[];
}) {
  const router = useRouter();
  const [projects] = useState(initialProjects);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [contribution, setContribution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingCreateRef = useRef<{
    key: string;
    payload: { title: string | null; slug: string | null; summary: string | null; contribution: string | null };
  } | null>(null);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const nextPayload = {
      title: title.trim() || null,
      slug: slug.trim() || null,
      summary: summary.trim() || null,
      contribution: contribution.trim() || null,
    };
    const samePending =
      pendingCreateRef.current &&
      JSON.stringify(pendingCreateRef.current.payload) === JSON.stringify(nextPayload);
    const activeIntent = samePending
      ? pendingCreateRef.current!
      : { key: createIdempotencyKey(), payload: nextPayload };
    pendingCreateRef.current = activeIntent;

    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...activeIntent.payload,
          idempotencyKey: activeIntent.key,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          pendingCreateRef.current = null;
        }
        setError(`Gagal membuat draf proyek (${data.error ?? res.status}).`);
        return;
      }
      pendingCreateRef.current = null;
      router.push(`/admin/projects/${data.id}`);
    } catch {
      setError("Koneksi terputus saat membuat draf proyek. Coba kirim ulang.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="space-y-4 rounded border border-current/20 p-4">
        <h2 className="type-functional text-base font-semibold">Buat Draf Proyek Baru</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Judul Proyek</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Personal Digital Ecosystem"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block font-medium">Slug (opsional di draf)</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="personal-digital-ecosystem"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="block font-medium">Ringkasan (wajib untuk publish)</span>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="block font-medium">Kontribusi Pribadi (wajib untuk publish)</span>
            <textarea
              rows={2}
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </label>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="rounded border border-current/30 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? "Membuat draf..." : "Buat Draf Proyek"}
        </button>
      </form>

      <section aria-labelledby="project-list-heading" className="space-y-3">
        <h2 id="project-list-heading" className="type-functional text-base font-semibold">
          Daftar Proyek ({projects.length})
        </h2>
        {projects.length === 0 ? (
          <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
            Belum ada proyek tersimpan. Buat draf proyek baru di atas.
          </p>
        ) : (
          <ul className="space-y-3">
            {projects.map((item) => (
              <li key={item.id} className="rounded border border-current/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <Link
                      href={`/admin/projects/${item.id}`}
                      className="text-link font-medium underline underline-offset-4"
                    >
                      {item.title ?? "(Tanpa judul)"}
                    </Link>
                    {item.slug ? <p className="text-xs opacity-75">/{item.slug}</p> : null}
                    {item.summary ? <p className="text-sm opacity-90">{item.summary}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded border border-current/20 px-2 py-0.5">{item.publicationStatus}</span>
                    <span className="rounded border border-current/20 px-2 py-0.5">{item.visibility}</span>
                    {item.domainStatus ? (
                      <span className="rounded border border-current/20 px-2 py-0.5">{item.domainStatus}</span>
                    ) : null}
                    {item.featured ? (
                      <span className="rounded border border-current/20 px-2 py-0.5">Featured</span>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
