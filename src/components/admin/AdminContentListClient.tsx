"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export type ContentListItem = {
  id: string;
  kind: string;
  slug: string | null;
  title: string | null;
  publicationStatus: string;
  visibility: string;
  lockVersion: number;
  updatedAt: string;
  publishedAt: string | null;
  summary: string | null;
};

export function AdminContentListClient({ initialItems }: { initialItems: ContentListItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState<ContentListItem[]>(initialItems);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingIntentRef = useRef<{ payloadKey: string; idempotencyKey: string } | null>(null);

  const createDraftHandler = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setError(null);
    const normalizedTitle = title.trim() || null;
    const normalizedSlug = slug.trim() || null;
    const payloadKey = JSON.stringify({ title: normalizedTitle, slug: normalizedSlug });
    if (!pendingIntentRef.current || pendingIntentRef.current.payloadKey !== payloadKey) {
      pendingIntentRef.current = {
        payloadKey,
        idempotencyKey: `${Date.now()}.${crypto.randomUUID()}`,
      };
    }
    const intentKey = pendingIntentRef.current.idempotencyKey;
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "project",
          idempotencyKey: intentKey,
          domainFields: {
            title: normalizedTitle,
            slug: normalizedSlug,
          },
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!response.ok || !payload.ok || !payload.data) {
        if (response.status >= 400 && response.status < 500) {
          pendingIntentRef.current = null;
        }
        setError(payload.error?.code ?? "Gagal membuat draf.");
        setCreating(false);
        return;
      }
      pendingIntentRef.current = null;
      setItems((prev) => [
        {
          id: payload.data!.id,
          kind: "project",
          slug: slug.trim() || null,
          title: title.trim() || null,
          publicationStatus: "draft",
          visibility: "private",
          lockVersion: payload.data!.lockVersion,
          updatedAt: new Date().toISOString(),
          publishedAt: null,
          summary: null,
        },
        ...prev,
      ]);
      router.push(`/admin/content/${payload.data.id}`);
    } catch {
      setError("Koneksi gagal saat membuat draf.");
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createDraftHandler} className="space-y-3 rounded border border-current/15 p-4">
        <h2 className="type-functional text-base font-semibold">Buat draf baru</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-draft-title" className="type-label mb-1 block">
              Judul (opsional untuk draf)
            </label>
            <input
              id="new-draft-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul draf..."
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-draft-slug" className="type-label mb-1 block">
              Slug (opsional untuk draf)
            </label>
            <input
              id="new-draft-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="contoh-proyek"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>
        {error ? (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={creating}
          className="rounded border border-current px-4 py-2 text-sm font-medium transition hover:bg-current/10 disabled:opacity-50"
        >
          {creating ? "Membuat draf..." : "Buat Draf"}
        </button>
      </form>

      <section aria-labelledby="content-list-heading" className="space-y-3">
        <h2 id="content-list-heading" className="type-functional text-base font-semibold">
          Daftar konten ({items.length})
        </h2>
        {items.length === 0 ? (
          <div className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
            Belum ada konten tersimpan. Buat draf baru untuk memulai.
          </div>
        ) : (
          <ul className="divide-y divide-current/15 rounded border border-current/15">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 space-y-1">
                  <Link
                    href={`/admin/content/${item.id}`}
                    className="type-functional text-link block truncate font-medium underline underline-offset-4"
                  >
                    {item.title?.trim() || "(Draf tanpa judul)"}
                  </Link>
                  <p className="font-mono text-xs opacity-75">
                    {item.kind} · {item.publicationStatus} · {item.visibility} · v{item.lockVersion}
                  </p>
                </div>
                <Link
                  href={`/admin/content/${item.id}`}
                  className="rounded border border-current/25 px-3 py-1.5 text-xs font-medium hover:bg-current/5"
                >
                  Sunting
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
