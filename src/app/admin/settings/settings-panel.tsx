"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import styles from "../login/login.module.css";

type SessionRow = {
  id: string;
  createdAt: string;
  expiresAt: string;
  secondFactorAt: string | null;
  isCurrent: boolean;
};

type AuditRow = {
  id: string;
  action: string;
  outcome: string;
  requestId: string | null;
  createdAt: string;
};

type SettingsPayload = {
  actor: { email: string; fresh: boolean };
  sessions: SessionRow[];
  featureFlags: Record<string, boolean>;
  auditLogs: AuditRow[];
};

const FEATURE_LABELS: Record<string, string> = {
  public_projects: "Tampilkan halaman Projects publik",
  public_now: "Tampilkan halaman Now publik",
  public_guestbook: "Aktifkan Guestbook publik (P1)",
  public_compiler: "Aktifkan Compiler terisolasi (P2)",
  public_search: "Aktifkan pencarian global (P2)",
};

export function SettingsPanel() {
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("Memeriksa sesi administrator...");
  const [unauthorized, setUnauthorized] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const applySettingsPayload = useCallback(
    (resOk: boolean, body: { ok?: boolean; data?: SettingsPayload }) => {
      if (!resOk || !body.ok || !body.data) {
        setData(null);
        setUnauthorized(true);
        setStatusMessage("Akses ditolak. Diperlukan sesi administrator penuh dengan TOTP aktif.");
        return;
      }
      setUnauthorized(false);
      setData(body.data);
      setStatusMessage("");
    },
    [],
  );

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/admin/settings", { method: "GET", cache: "no-store" });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; data?: SettingsPayload };
    applySettingsPayload(res.ok, body);
  }, [applySettingsPayload]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings", { method: "GET", cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; data?: SettingsPayload };
        if (active) applySettingsPayload(res.ok, body);
      })
      .catch(() => {
        if (active) applySettingsPayload(false, {});
      });
    return () => {
      active = false;
    };
  }, [applySettingsPayload]);

  async function submitPasswordChange(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "change-password", currentPassword, newPassword }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: { code?: string } };
      if (!res.ok || !body.ok) {
        const code = body.error?.code;
        if (code === "REAUTH_REQUIRED") {
          setStatusMessage("Verifikasi faktor kedua sudah melewati batas freshness. Silakan login ulang.");
        } else if (code === "INVALID_CURRENT_PASSWORD") {
          setStatusMessage("Kata sandi saat ini tidak cocok.");
        } else if (code === "INVALID_PASSWORD_LENGTH" || code === "PASSWORD_TOO_LARGE_BYTES") {
          setStatusMessage("Kata sandi baru harus 12–128 karakter.");
        } else if (code === "PASSWORD_UNCHANGED") {
          setStatusMessage("Kata sandi baru harus berbeda dari kata sandi saat ini.");
        } else {
          setStatusMessage("Perubahan kata sandi tidak berhasil.");
        }
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setData(null);
      setUnauthorized(true);
      setStatusMessage("Kata sandi diperbarui. Seluruh sesi dicabut; silakan masuk ulang dengan kata sandi baru dan TOTP.");
    } finally {
      setBusy(false);
    }
  }

  async function revokeOtherSessions() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "revoke-other-sessions" }),
      });
      if (res.ok) {
        setStatusMessage("Sesi lain telah dicabut.");
        await loadSettings();
      } else {
        setStatusMessage("Gagal mencabut sesi lain.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeature(key: string, nextValue: boolean) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "update-feature-flags", flags: { [key]: nextValue } }),
      });
      if (res.ok) {
        setStatusMessage("Konfigurasi fitur diperbarui.");
        await loadSettings();
      } else {
        setStatusMessage("Gagal memperbarui konfigurasi fitur.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (unauthorized || !data) {
    return (
      <div className="grid justify-items-start gap-4">
        <p role="status" className="text-sm leading-relaxed">
          {statusMessage}
        </p>
        <Link href="/admin/login" className={`${styles.button} pde-control type-button`}>
          Ke halaman login
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8">
      {statusMessage ? (
        <p role="status" className="type-small bg-info-bg p-3 text-info-fg">
          {statusMessage}
        </p>
      ) : null}

      <section aria-labelledby="password-heading" className="space-y-4 border-t border-border-subtle pt-6">
        <h2 id="password-heading" className="text-xl font-semibold">
          Ubah kata sandi
        </h2>
        <p className="type-small text-text-muted">
          Minimal 12 karakter, maksimal 128 karakter. Mengubah kata sandi akan mencabut seluruh sesi dan mewajibkan login ulang dengan TOTP.
        </p>
        <form onSubmit={submitPasswordChange} className="grid justify-items-start gap-4">
          <label className="grid w-full gap-1 text-sm">
            <span>Kata sandi saat ini</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={`${styles.field} pde-control w-full border bg-transparent`}
            />
          </label>
          <label className="grid w-full gap-1 text-sm">
            <span>Kata sandi baru</span>
            <input
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`${styles.field} pde-control w-full border bg-transparent`}
            />
          </label>
          <button type="submit" disabled={busy} className={`${styles.button} pde-control type-button`}>
            Simpan kata sandi baru
          </button>
        </form>
      </section>

      <section aria-labelledby="sessions-heading" className="space-y-4 border-t border-border-subtle pt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 id="sessions-heading" className="text-xl font-semibold">
            Sesi aktif ({data.sessions.length})
          </h2>
          <button
            type="button"
            disabled={busy || data.sessions.length <= 1}
            onClick={revokeOtherSessions}
            className="pde-control type-button border border-border-control disabled:bg-disabled-bg disabled:text-disabled-fg"
          >
            Cabut sesi lain
          </button>
        </div>
        <ul className="space-y-2 text-sm">
          {data.sessions.map((item) => (
            <li key={item.id} className="border border-border-subtle p-3">
              <div className="font-medium">{item.isCurrent ? "Sesi saat ini" : "Sesi lain"}</div>
              <div className="type-metadata text-text-muted">Kedaluwarsa: {item.expiresAt}</div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="features-heading" className="space-y-4 border-t border-border-subtle pt-6">
        <h2 id="features-heading" className="text-xl font-semibold">
          Kontrol fitur (FR-132)
        </h2>
        <div className="space-y-2">
          {Object.entries(data.featureFlags).map(([key, enabled]) => (
            <label key={key} className="pde-control flex items-center justify-between gap-4 border border-border-subtle text-sm">
              <span>{FEATURE_LABELS[key] ?? key}</span>
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={enabled}
                disabled={busy}
                onChange={(e) => void toggleFeature(key, e.target.checked)}
              />
            </label>
          ))}
        </div>
      </section>

      <section aria-labelledby="audit-heading" className="space-y-4 border-t border-border-subtle pt-6">
        <h2 id="audit-heading" className="text-xl font-semibold">
          Log audit keamanan terbaru
        </h2>
        <ul className="space-y-2 text-xs">
          {data.auditLogs.map((entry) => (
            <li key={entry.id} className="type-metadata border border-border-subtle p-2.5">
              <span className="font-semibold">{entry.action}</span> — {entry.outcome} ({entry.createdAt})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
