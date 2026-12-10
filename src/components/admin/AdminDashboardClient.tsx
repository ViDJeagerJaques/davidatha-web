"use client";

import Link from "next/link";
import { useState } from "react";
import type { AdminDashboardSummary } from "@/lib/server/admin-dashboard-service";

const P0_ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Konten CMS", href: "/admin/content" },
  { label: "Profil & Now", href: "/admin/profile" },
  { label: "Proyek & Portfolio", href: "/admin/projects" },
  { label: "Backup & Pemulihan", href: "/admin/backup" },
  { label: "Pengaturan & Keamanan", href: "/admin/settings" },
] as const;

const PLANNED_ADMIN_AREAS = [
  { label: "Campus Management", priority: "P1" },
  { label: "Personal Management", priority: "P1" },
  { label: "Digital Library", priority: "P1" },
  { label: "Roadmap Management", priority: "P1" },
  { label: "Media Management", priority: "P1" },
  { label: "Guestbook & Feedback", priority: "P1" },
  { label: "Website Management", priority: "P1" },
  { label: "Integrations", priority: "P1" },
  { label: "Compiler Management", priority: "P2" },
  { label: "Analytics", priority: "P2" },
] as const;

const P0_SETTING_LABELS: Record<keyof AdminDashboardSummary["p0Settings"], string> = {
  public_projects: "Tampilkan halaman Proyek publik",
  public_now: "Tampilkan halaman Now publik",
};

export function AdminDashboardClient({
  initialSummary,
}: {
  initialSummary: AdminDashboardSummary;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [savingFlag, setSavingFlag] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalContent =
    Object.values(summary.contentCounts.project).reduce((a, b) => a + b, 0) +
    Object.values(summary.contentCounts.profile).reduce((a, b) => a + b, 0) +
    Object.values(summary.contentCounts.now_activity).reduce((a, b) => a + b, 0);

  const totalMedia =
    summary.mediaCounts.pending +
    summary.mediaCounts.verified +
    summary.mediaCounts.rejected +
    summary.mediaCounts.orphan;

  async function toggleP0Setting(key: keyof AdminDashboardSummary["p0Settings"]) {
    const nextValue = !summary.p0Settings[key];
    setSavingFlag(key);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-feature-flags",
          flags: { [key]: nextValue },
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        data?: { featureFlags?: Record<string, boolean> };
        error?: { code?: string };
      };
      if (!res.ok || !body.ok || !body.data?.featureFlags) {
        setErrorMessage(`Gagal memperbarui pengaturan (${body.error?.code ?? res.status}).`);
        return;
      }
      setSummary((prev) => ({
        ...prev,
        p0Settings: {
          public_projects: Boolean(body.data!.featureFlags!.public_projects),
          public_now: Boolean(body.data!.featureFlags!.public_now),
        },
      }));
      setStatusMessage("Pengaturan dasar P0 diperbarui.");
    } catch {
      setErrorMessage("Koneksi terputus saat menyimpan pengaturan.");
    } finally {
      setSavingFlag(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="space-y-2 border-b border-border-subtle pb-4">
        <p className="type-label text-text-muted">FullAdmin · {summary.actorEmail}</p>
        <h1 className="type-editorial text-4xl">Dashboard Admin P0</h1>
        <nav aria-label="Navigasi domain admin" className="flex flex-wrap gap-4 pt-2 text-sm">
          {P0_ADMIN_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === "/admin" ? "page" : undefined}
              className={`text-link underline underline-offset-4 ${
                item.href === "/admin" ? "font-semibold" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {statusMessage ? (
        <p role="status" className="rounded border border-border-subtle bg-surface p-3 text-sm">
          {statusMessage}
        </p>
      ) : null}
      {errorMessage ? (
        <p role="alert" className="rounded border border-error-fg/40 bg-error-bg p-3 text-sm text-error-fg">
          {errorMessage}
        </p>
      ) : null}

      <section aria-labelledby="dashboard-content-heading" className="space-y-3">
        <h2 id="dashboard-content-heading" className="type-functional text-lg font-semibold">
          Ringkasan Konten P0 (Data Aktual)
        </h2>
        {totalContent === 0 ? (
          <p className="rounded border border-dashed border-border-subtle p-4 text-sm text-text-muted">
            Belum ada konten tersimpan di database.
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              { key: "project", label: "Proyek" },
              { key: "profile", label: "Profil" },
              { key: "now_activity", label: "Aktivitas Now" },
            ] as const
          ).map((domain) => {
            const c = summary.contentCounts[domain.key];
            return (
              <div key={domain.key} className="rounded border border-border-subtle bg-surface p-4 text-sm">
                <h3 className="font-semibold">{domain.label}</h3>
                <dl className="mt-2 space-y-1 text-xs text-text-muted">
                  <div className="flex justify-between">
                    <dt>Draft</dt>
                    <dd className="font-mono text-text">{c.draft}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Published</dt>
                    <dd className="font-mono text-text">{c.published}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Archived</dt>
                    <dd className="font-mono text-text">{c.archived}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Trash</dt>
                    <dd className="font-mono text-text">{c.trash}</dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="dashboard-media-heading" className="space-y-3">
        <h2 id="dashboard-media-heading" className="type-functional text-lg font-semibold">
          Status Media Privat
        </h2>
        {totalMedia === 0 ? (
          <p className="rounded border border-dashed border-border-subtle p-4 text-sm text-text-muted">
            Belum ada aset media terdata. Asset Picker diakses melalui editor Profil atau Proyek.
          </p>
        ) : (
          <dl className="grid grid-cols-2 gap-3 rounded border border-border-subtle bg-surface p-4 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-text-muted">Verified</dt>
              <dd className="mt-1 font-mono text-base text-text">{summary.mediaCounts.verified}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Pending</dt>
              <dd className="mt-1 font-mono text-base text-text">{summary.mediaCounts.pending}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Rejected</dt>
              <dd className="mt-1 font-mono text-base text-text">{summary.mediaCounts.rejected}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Orphan</dt>
              <dd className="mt-1 font-mono text-base text-text">{summary.mediaCounts.orphan}</dd>
            </div>
          </dl>
        )}
      </section>

      <section aria-labelledby="dashboard-settings-heading" className="space-y-4 rounded border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="dashboard-settings-heading" className="type-functional text-lg font-semibold">
            Pengaturan Dasar P0 &amp; Kontrol Keamanan
          </h2>
          <Link href="/admin/settings" className="text-xs text-link underline underline-offset-4">
            Pengaturan akun &amp; sesi lengkap
          </Link>
        </div>

        <div className="rounded border border-border-subtle bg-canvas p-3 text-sm">
          <span className="font-medium">Distribution Hold (Kontrol Keamanan): </span>
          <span className="font-mono">
            {summary.distributionHoldActive === false
              ? "Nonaktif (distribusi publik diizinkan sesuai kebijakan)"
              : summary.distributionHoldActive === true
                ? "Aktif (distribusi publik ditahan)"
                : "Belum dikonfigurasi (fail-closed menahan distribusi)"}
          </span>
        </div>

        <ul className="space-y-3">
          {(Object.keys(P0_SETTING_LABELS) as Array<keyof AdminDashboardSummary["p0Settings"]>).map((key) => (
            <li key={key} className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-sm">
              <span>{P0_SETTING_LABELS[key]}</span>
              <button
                type="button"
                disabled={savingFlag !== null}
                aria-pressed={summary.p0Settings[key]}
                onClick={() => toggleP0Setting(key)}
                className="rounded border border-border-control bg-raised px-3 py-1.5 text-xs font-medium hover:bg-hover-bg disabled:opacity-50"
              >
                {savingFlag === key
                  ? "Menyimpan..."
                  : summary.p0Settings[key]
                    ? "Aktif (Nonaktifkan)"
                    : "Nonaktif (Aktifkan)"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dashboard-planned-heading" className="space-y-3">
        <h2 id="dashboard-planned-heading" className="type-functional text-base font-semibold text-text-muted">
          Domain Admin Belum Aktif (P1 / P2)
        </h2>
        <ul className="flex flex-wrap gap-2 text-xs">
          {PLANNED_ADMIN_AREAS.map((area) => (
            <li
              key={area.label}
              className="rounded border border-border-subtle bg-disabled-bg px-2.5 py-1 text-disabled-fg"
            >
              {area.label} ({area.priority} — Belum aktif)
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dashboard-audit-heading" className="space-y-3">
        <h2 id="dashboard-audit-heading" className="type-functional text-base font-semibold">
          Audit Keamanan Terbaru
        </h2>
        {summary.recentAudits.length === 0 ? (
          <p className="rounded border border-dashed border-border-subtle p-4 text-sm text-text-muted">
            Belum ada catatan audit keamanan.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {summary.recentAudits.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-2 rounded border border-border-subtle bg-surface p-3">
                <span className="font-mono">
                  {entry.action} ({entry.outcome})
                </span>
                <span className="text-text-muted">{entry.createdAt}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
