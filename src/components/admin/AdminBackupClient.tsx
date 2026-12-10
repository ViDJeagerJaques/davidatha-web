"use client";

import Link from "next/link";
import { useState } from "react";

type BackupAuditSummary = {
  id: string;
  action: string;
  targetRef: string | null;
  outcome: string;
  createdAt: string;
};

export type AdminBackupInitialState = {
  actorEmail: string;
  fresh: boolean;
  distributionHoldActive: boolean | null;
  holdReason: string | null;
  holdBackupId: string | null;
  recentAudits: BackupAuditSummary[];
};

export function AdminBackupClient({ initialState }: { initialState: AdminBackupInitialState }) {
  const [holdActive, setHoldActive] = useState<boolean | null>(initialState.distributionHoldActive);
  const [backupId, setBackupId] = useState(initialState.holdBackupId ?? "");
  const [ownerApproved, setOwnerApproved] = useState(false);
  const [privacyReconciled, setPrivacyReconciled] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleApprovePromotion(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve-promotion",
          backupId: backupId.trim(),
          ownerApproved,
          privacyReconciled,
        }),
      });
      const payload = (await response.json()) as { ok: boolean; error?: { code?: string; message?: string } };
      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error?.message ?? payload.error?.code ?? "Persetujuan promosi ditolak.");
        return;
      }
      setHoldActive(false);
      setStatusMessage("Distribution hold dilepas setelah fresh reauth & persetujuan eksplisit pemilik.");
    } catch {
      setErrorMessage("Gagal menghubungi layanan backup admin.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="type-label text-muted-foreground">Administrasi · Operasional P0</p>
          <h1 className="type-editorial text-2xl">Backup &amp; Pemulihan Terisolasi</h1>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href="/admin" className="text-link underline underline-offset-4">
            Dasbor Admin
          </Link>
          <Link href="/admin/settings" className="text-link underline underline-offset-4">
            Pengaturan Keamanan
          </Link>
        </div>
      </header>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="type-functional text-base font-medium">Status Distribution Hold &amp; Kebijakan</h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Status Distribution Hold</dt>
            <dd className="font-mono font-medium">
              {holdActive === true ? "AKTIF (Tertahan Fail-Closed)" : holdActive === false ? "Nonaktif (Normal)" : "Belum Ditetapkan (Fail-Closed pada Distribusi)"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Sesi Fresh Reauthentication (`REV-29`)</dt>
            <dd className="font-mono font-medium">{initialState.fresh ? "Fresh (Dalam Jendela 10 Menit)" : "Perlu Reauth TOTP"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Target RPO / Perkiraan RTO</dt>
            <dd className="font-mono">24 jam / 4 jam (perkiraan)</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Retensi Minimum (`OD-04`)</dt>
            <dd className="font-mono">3 snapshot verified</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Restore produksi langsung tidak tersedia di antarmuka web. Pemulihan dijalankan ke target terisolasi dengan verifikasi HMAC-SHA256 dan AES-256-GCM terlebih dahulu.
        </p>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="type-functional text-base font-medium">Persetujuan Promosi &amp; Pelepasan Hold (`REV-29`)</h2>
        <form onSubmit={handleApprovePromotion} className="mt-4 flex flex-col gap-4 text-sm">
          <label className="flex flex-col gap-1">
            <span>Backup ID Terverifikasi</span>
            <input
              type="text"
              value={backupId}
              onChange={(e) => setBackupId(e.target.value)}
              placeholder="UUID snapshot terverifikasi"
              className="rounded border border-border bg-background px-3 py-2 font-mono text-sm"
              required
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={privacyReconciled}
              onChange={(e) => setPrivacyReconciled(e.target.checked)}
            />
            <span>Rekonsiliasi privasi &amp; penghapusan pasca-cutOffAt (`QA-011`) telah diverifikasi</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={ownerApproved}
              onChange={(e) => setOwnerApproved(e.target.checked)}
            />
            <span>Pemilik menyetujui secara eksplisit pelepasan distribution hold</span>
          </label>
          {statusMessage ? <p className="text-sm text-emerald-700 dark:text-emerald-400">{statusMessage}</p> : null}
          {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {submitting ? "Memproses..." : "Setujui Promosi & Lepas Hold"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="type-functional text-base font-medium">Audit Backup &amp; Restore Terbaru</h2>
        {initialState.recentAudits.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Belum ada catatan audit operasi backup/restore di database ini.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-xs font-mono">
            {initialState.recentAudits.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b border-border pb-1">
                <span>{item.action} ({item.outcome})</span>
                <span className="text-muted-foreground">{item.createdAt}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
