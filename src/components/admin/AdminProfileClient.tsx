"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { TiptapEditor } from "@/components/rich-text/TiptapEditor";
import {
  isDraftEditingDisabled,
  parseStoredRichTextResult,
  resolveLifecycleIntent,
  resolveSaveDraftIntent,
  type PendingLifecycleIntent,
  type PendingSaveIntent,
  type RichTextDoc,
} from "@/lib/rich-text";

type SocialRow = { platform: string; label: string; url: string };
type CertRow = { title: string; issuer: string; issuedDate: string; credentialUrl: string; evidenceId: string };
type ContactRow = { methodType: string; label: string; value: string; publicAllowed: boolean };

export type InitialProfileData = {
  id: string;
  headline: string | null;
  bio: string | null;
  body: string | null;
  photoId: string | null;
  cvMediaId: string | null;
  publicationStatus: string;
  visibility: string;
  lockVersion: number;
  socialLinks: Array<{ platform: string; label: string; url: string }>;
  certificates: Array<{
    title: string;
    issuer: string;
    issuedDate: string | null;
    credentialUrl: string | null;
    evidenceId: string | null;
  }>;
  contacts: Array<{ methodType: string; label: string; value: string; publicAllowed: boolean }>;
} | null;

export type InitialNowData = {
  id: string;
  periodLabel: string | null;
  activitySummary: string | null;
  body: string | null;
  publicationStatus: string;
  visibility: string;
  lockVersion: number;
} | null;

export function AdminProfileClient({
  initialProfile,
  initialNow,
}: {
  initialProfile: InitialProfileData;
  initialNow: InitialNowData;
}) {
  const [profileMeta, setProfileMeta] = useState(
    initialProfile
      ? {
          id: initialProfile.id,
          publicationStatus: initialProfile.publicationStatus,
          visibility: initialProfile.visibility,
          lockVersion: initialProfile.lockVersion,
        }
      : null,
  );
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [photoId, setPhotoId] = useState(initialProfile?.photoId ?? "");
  const [cvMediaId, setCvMediaId] = useState(initialProfile?.cvMediaId ?? "");
  const [initialProfileBodyParse] = useState(() => parseStoredRichTextResult(initialProfile?.body));
  const [profileBodyDoc, setProfileBodyDoc] = useState<RichTextDoc | null>(
    initialProfileBodyParse.ok ? initialProfileBodyParse.doc : null,
  );
  const [profileBodyError, setProfileBodyError] = useState(!initialProfileBodyParse.ok);
  const [profileBodyEdited, setProfileBodyEdited] = useState(false);

  const [socialLinks, setSocialLinks] = useState<SocialRow[]>(initialProfile?.socialLinks ?? []);
  const [certificates, setCertificates] = useState<CertRow[]>(
    (initialProfile?.certificates ?? []).map((c) => ({
      title: c.title,
      issuer: c.issuer,
      issuedDate: c.issuedDate ?? "",
      credentialUrl: c.credentialUrl ?? "",
      evidenceId: c.evidenceId ?? "",
    })),
  );
  const [contacts, setContacts] = useState<ContactRow[]>(initialProfile?.contacts ?? []);

  const [nowMeta, setNowMeta] = useState(
    initialNow
      ? {
          id: initialNow.id,
          publicationStatus: initialNow.publicationStatus,
          visibility: initialNow.visibility,
          lockVersion: initialNow.lockVersion,
        }
      : null,
  );
  const [periodLabel, setPeriodLabel] = useState(initialNow?.periodLabel ?? "");
  const [activitySummary, setActivitySummary] = useState(initialNow?.activitySummary ?? "");
  const [initialNowBodyParse] = useState(() => parseStoredRichTextResult(initialNow?.body));
  const [nowBodyDoc, setNowBodyDoc] = useState<RichTextDoc | null>(
    initialNowBodyParse.ok ? initialNowBodyParse.doc : null,
  );
  const [nowBodyError, setNowBodyError] = useState(!initialNowBodyParse.ok);
  const [nowBodyEdited, setNowBodyEdited] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingNow, setSavingNow] = useState(false);
  const [lifecyclePending, setLifecyclePending] = useState(false);

  const profileRevRef = useRef(0);
  const nowRevRef = useRef(0);
  const pendingProfileSaveRef = useRef<PendingSaveIntent | null>(null);
  const pendingNowSaveRef = useRef<PendingSaveIntent | null>(null);
  const pendingLifecycleRef = useRef<PendingLifecycleIntent | null>(null);

  const profileDisabled = profileMeta
    ? isDraftEditingDisabled(profileMeta.publicationStatus, lifecyclePending || savingProfile)
    : savingProfile || lifecyclePending;
  const nowDisabled = nowMeta
    ? isDraftEditingDisabled(nowMeta.publicationStatus, lifecyclePending || savingNow)
    : savingNow || lifecyclePending;

  const handleSaveProfile = async () => {
    const rev = profileRevRef.current;
    const intent = resolveSaveDraftIntent(
      pendingProfileSaveRef.current,
      rev,
      profileMeta?.lockVersion ?? 0,
      () => `${Date.now()}.${crypto.randomUUID()}`,
    );
    pendingProfileSaveRef.current = intent;
    setSavingProfile(true);
    setStatusMessage(null);
    try {
      const payloadBody: Record<string, unknown> = {
        action: "save-profile",
        id: profileMeta?.id ?? null,
        lockVersion: intent.lockVersion,
        idempotencyKey: intent.idempotencyKey,
        headline: headline.trim() || null,
        bio: bio.trim() || null,
        photoId: photoId.trim() || null,
        cvMediaId: cvMediaId.trim() || null,
        socialLinks,
        certificates: certificates.map((c) => ({
          title: c.title,
          issuer: c.issuer,
          issuedDate: c.issuedDate || null,
          credentialUrl: c.credentialUrl || null,
          evidenceId: c.evidenceId || null,
        })),
        contacts,
      };
      if (!(profileBodyError && !profileBodyEdited)) {
        payloadBody.body = profileBodyDoc;
      }

      const res = await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadBody),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!res.ok || !data.ok || !data.data) {
        if (res.status >= 400 && res.status < 500) pendingProfileSaveRef.current = null;
        setStatusMessage(`Gagal menyimpan profil (${data.error?.code ?? res.status}).`);
        return;
      }
      pendingProfileSaveRef.current = null;
      setProfileMeta((prev) => ({
        id: data.data!.id,
        publicationStatus: prev?.publicationStatus ?? "draft",
        visibility: prev?.visibility ?? "private",
        lockVersion: data.data!.lockVersion,
      }));
      setStatusMessage(`Draf profil tersimpan (v${data.data.lockVersion}).`);
    } catch {
      setStatusMessage("Gagal terhubung ke server saat menyimpan profil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNow = async () => {
    const rev = nowRevRef.current;
    const intent = resolveSaveDraftIntent(
      pendingNowSaveRef.current,
      rev,
      nowMeta?.lockVersion ?? 0,
      () => `${Date.now()}.${crypto.randomUUID()}`,
    );
    pendingNowSaveRef.current = intent;
    setSavingNow(true);
    setStatusMessage(null);
    try {
      const payloadBody: Record<string, unknown> = {
        action: "save-now",
        id: nowMeta?.id ?? null,
        lockVersion: intent.lockVersion,
        idempotencyKey: intent.idempotencyKey,
        periodLabel: periodLabel.trim() || null,
        activitySummary: activitySummary.trim() || null,
      };
      if (!(nowBodyError && !nowBodyEdited)) {
        payloadBody.body = nowBodyDoc;
      }
      const res = await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadBody),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!res.ok || !data.ok || !data.data) {
        if (res.status >= 400 && res.status < 500) pendingNowSaveRef.current = null;
        setStatusMessage(`Gagal menyimpan Now (${data.error?.code ?? res.status}).`);
        return;
      }
      pendingNowSaveRef.current = null;
      setNowMeta((prev) => ({
        id: data.data!.id,
        publicationStatus: prev?.publicationStatus ?? "draft",
        visibility: prev?.visibility ?? "private",
        lockVersion: data.data!.lockVersion,
      }));
      setStatusMessage(`Draf Now tersimpan (v${data.data.lockVersion}).`);
    } catch {
      setStatusMessage("Gagal terhubung ke server saat menyimpan Now.");
    } finally {
      setSavingNow(false);
    }
  };

  const runLifecycle = async (
    target: "profile" | "now",
    meta: { id: string; lockVersion: number; visibility: string },
    action: "publish" | "archive" | "visibility",
    nextVisibility?: "private" | "unlisted" | "public",
  ) => {
    const intent = resolveLifecycleIntent(
      pendingLifecycleRef.current,
      `${target}:${action}:${nextVisibility ?? ""}`,
      meta.lockVersion,
      () => `${Date.now()}.${crypto.randomUUID()}`,
    );
    pendingLifecycleRef.current = intent;
    setLifecyclePending(true);
    setStatusMessage(null);
    try {
      const body: Record<string, unknown> = {
        id: meta.id,
        lockVersion: intent.lockVersion,
        action,
        idempotencyKey: intent.idempotencyKey,
      };
      if (action === "visibility" && nextVisibility) {
        body.visibility = nextVisibility;
      }
      if (action === "publish") {
        body.confirmation = {
          confirmed: true,
          id: meta.id,
          lockVersion: intent.lockVersion,
          action: "publish",
          visibility: meta.visibility,
        };
      }
      const res = await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        data?: { id: string; lockVersion: number };
        error?: { code: string };
      };
      if (!res.ok || !data.ok || !data.data) {
        if (res.status >= 400 && res.status < 500) pendingLifecycleRef.current = null;
        setStatusMessage(`Gagal memperbarui status (${data.error?.code ?? res.status}).`);
        return;
      }
      pendingLifecycleRef.current = null;
      const updater = (prev: typeof profileMeta) =>
        prev
          ? {
              ...prev,
              lockVersion: data.data!.lockVersion,
              publicationStatus:
                action === "publish" ? "published" : action === "archive" ? "archived" : prev.publicationStatus,
              visibility: action === "visibility" && nextVisibility ? nextVisibility : prev.visibility,
            }
          : prev;
      if (target === "profile") setProfileMeta(updater);
      else setNowMeta(updater);
      setStatusMessage(`Status ${target} diperbarui (v${data.data.lockVersion}).`);
    } catch {
      setStatusMessage("Gagal terhubung ke server.");
    } finally {
      setLifecyclePending(false);
    }
  };

  return (
    <div className="space-y-8">
      {statusMessage ? (
        <p role="status" className="rounded border border-current/25 p-3 text-xs font-medium">
          {statusMessage}
        </p>
      ) : null}

      <section aria-labelledby="profile-section-heading" className="space-y-4 rounded border border-current/15 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="profile-section-heading" className="type-functional text-lg font-semibold">
            Profil Pemilik (About, Social, Certificates, CV, Contact)
          </h2>
          {profileMeta ? (
            <span className="font-mono text-xs opacity-80">
              {profileMeta.publicationStatus} · {profileMeta.visibility} · v{profileMeta.lockVersion}
            </span>
          ) : (
            <span className="font-mono text-xs opacity-70">Belum ada draf profil</span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-headline" className="type-label mb-1 block">
              Headline
            </label>
            <input
              id="profile-headline"
              type="text"
              value={headline}
              disabled={profileDisabled}
              onChange={(e) => {
                profileRevRef.current += 1;
                setHeadline(e.target.value);
              }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="profile-bio" className="type-label mb-1 block">
              Ringkasan Biografi
            </label>
            <input
              id="profile-bio"
              type="text"
              value={bio}
              disabled={profileDisabled}
              onChange={(e) => {
                profileRevRef.current += 1;
                setBio(e.target.value);
              }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="profile-photo-id" className="type-label mb-1 block">
              Media ID Foto (opsional, Verified)
            </label>
            <input
              id="profile-photo-id"
              type="text"
              value={photoId}
              disabled={profileDisabled}
              onChange={(e) => {
                profileRevRef.current += 1;
                setPhotoId(e.target.value);
              }}
              placeholder="UUID aset foto terverifikasi"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="profile-cv-id" className="type-label mb-1 block">
              Media ID CV (opsional, PDF/Gambar)
            </label>
            <input
              id="profile-cv-id"
              type="text"
              value={cvMediaId}
              disabled={profileDisabled}
              onChange={(e) => {
                profileRevRef.current += 1;
                setCvMediaId(e.target.value);
              }}
              placeholder="UUID aset CV"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 font-mono text-xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="type-label block">Biografi Lengkap (Rich Text)</span>
          <TiptapEditor
            initialDoc={profileBodyDoc}
            initialParseFailed={!initialProfileBodyParse.ok}
            disabled={profileDisabled}
            onBodyLoadErrorChange={setProfileBodyError}
            onChange={(doc) => {
              profileRevRef.current += 1;
              setProfileBodyDoc(doc);
              setProfileBodyEdited(true);
            }}
            onOpenAssetPicker={() => {}}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="type-label">Tautan Sosial ({socialLinks.length})</span>
            <button
              type="button"
              disabled={profileDisabled}
              onClick={() => {
                profileRevRef.current += 1;
                setSocialLinks((prev) => [...prev, { platform: "", label: "", url: "" }]);
              }}
              className="rounded border border-current/30 px-2 py-1 text-xs"
            >
              Tambah Social Link
            </button>
          </div>
          {socialLinks.map((row, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Platform (GitHub)"
                value={row.platform}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setSocialLinks((prev) => prev.map((r, i) => (i === idx ? { ...r, platform: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Label"
                value={row.label}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setSocialLinks((prev) => prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <input
                type="url"
                placeholder="https://..."
                value={row.url}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setSocialLinks((prev) => prev.map((r, i) => (i === idx ? { ...r, url: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 font-mono text-xs"
              />
              <button
                type="button"
                disabled={profileDisabled}
                onClick={() => {
                  profileRevRef.current += 1;
                  setSocialLinks((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="rounded border border-current/25 px-2 py-1 text-xs"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="type-label">Sertifikat ({certificates.length})</span>
            <button
              type="button"
              disabled={profileDisabled}
              onClick={() => {
                profileRevRef.current += 1;
                setCertificates((prev) => [
                  ...prev,
                  { title: "", issuer: "", issuedDate: "", credentialUrl: "", evidenceId: "" },
                ]);
              }}
              className="rounded border border-current/30 px-2 py-1 text-xs"
            >
              Tambah Sertifikat
            </button>
          </div>
          {certificates.map((cert, idx) => (
            <div key={idx} className="grid gap-2 rounded border border-current/15 p-2 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Judul Sertifikat"
                value={cert.title}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setCertificates((prev) => prev.map((r, i) => (i === idx ? { ...r, title: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Penerbit"
                value={cert.issuer}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setCertificates((prev) => prev.map((r, i) => (i === idx ? { ...r, issuer: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Evidence Media UUID"
                value={cert.evidenceId}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setCertificates((prev) => prev.map((r, i) => (i === idx ? { ...r, evidenceId: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 font-mono text-xs"
              />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="type-label">Metode Kontak ({contacts.length})</span>
            <button
              type="button"
              disabled={profileDisabled}
              onClick={() => {
                profileRevRef.current += 1;
                setContacts((prev) => [...prev, { methodType: "email", label: "", value: "", publicAllowed: false }]);
              }}
              className="rounded border border-current/30 px-2 py-1 text-xs"
            >
              Tambah Kontak
            </button>
          </div>
          {contacts.map((contact, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-5">
              <select
                value={contact.methodType}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setContacts((prev) => prev.map((r, i) => (i === idx ? { ...r, methodType: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              >
                <option value="email">email</option>
                <option value="website">website</option>
                <option value="matrix">matrix</option>
                <option value="other">other</option>
              </select>
              <input
                type="text"
                placeholder="Label"
                value={contact.label}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setContacts((prev) => prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <input
                type="text"
                placeholder="Nilai kontak"
                value={contact.value}
                disabled={profileDisabled}
                onChange={(e) => {
                  profileRevRef.current += 1;
                  setContacts((prev) => prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r)));
                }}
                className="rounded border border-current/25 bg-transparent px-2 py-1 text-xs"
              />
              <label className="flex items-center gap-1 text-xs">
                <input
                  type="checkbox"
                  checked={contact.publicAllowed}
                  disabled={profileDisabled}
                  onChange={(e) => {
                    profileRevRef.current += 1;
                    setContacts((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, publicAllowed: e.target.checked } : r)),
                    );
                  }}
                />
                <span>Publik</span>
              </label>
              <button
                type="button"
                disabled={profileDisabled}
                onClick={() => {
                  profileRevRef.current += 1;
                  setContacts((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="rounded border border-current/25 px-2 py-1 text-xs"
              >
                Hapus
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={profileDisabled}
            onClick={handleSaveProfile}
            className="rounded border border-current px-4 py-1.5 text-xs font-medium"
          >
            Simpan Draf Profil
          </button>
          {profileMeta && profileMeta.publicationStatus === "draft" ? (
            <>
              <button
                type="button"
                disabled={lifecyclePending}
                onClick={() => runLifecycle("profile", profileMeta, "visibility", "public")}
                className="rounded border border-current/40 px-3 py-1.5 text-xs"
              >
                Set Public
              </button>
              <button
                type="button"
                disabled={lifecyclePending}
                onClick={() => runLifecycle("profile", profileMeta, "publish")}
                className="rounded border border-current px-3 py-1.5 text-xs font-medium"
              >
                Publikasikan Profil
              </button>
            </>
          ) : null}
          {profileMeta && profileMeta.publicationStatus === "published" ? (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("profile", profileMeta, "archive")}
              className="rounded border border-current px-3 py-1.5 text-xs"
            >
              Arsipkan Profil
            </button>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="now-section-heading" className="space-y-4 rounded border border-current/15 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="now-section-heading" className="type-functional text-lg font-semibold">
            Aktivitas Terkini (/now)
          </h2>
          {nowMeta ? (
            <span className="font-mono text-xs opacity-80">
              {nowMeta.publicationStatus} · {nowMeta.visibility} · v{nowMeta.lockVersion}
            </span>
          ) : (
            <span className="font-mono text-xs opacity-70">Belum ada draf Now</span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="now-period" className="type-label mb-1 block">
              Periode
            </label>
            <input
              id="now-period"
              type="text"
              value={periodLabel}
              disabled={nowDisabled}
              onChange={(e) => {
                nowRevRef.current += 1;
                setPeriodLabel(e.target.value);
              }}
              placeholder="Desember 2026"
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="now-summary" className="type-label mb-1 block">
              Ringkasan Aktivitas
            </label>
            <input
              id="now-summary"
              type="text"
              value={activitySummary}
              disabled={nowDisabled}
              onChange={(e) => {
                nowRevRef.current += 1;
                setActivitySummary(e.target.value);
              }}
              className="w-full rounded border border-current/25 bg-transparent px-3 py-2 text-sm"
            />
          </div>
        </div>
        <TiptapEditor
          initialDoc={nowBodyDoc}
          initialParseFailed={!initialNowBodyParse.ok}
          disabled={nowDisabled}
          onBodyLoadErrorChange={setNowBodyError}
          onChange={(doc) => {
            nowRevRef.current += 1;
            setNowBodyDoc(doc);
            setNowBodyEdited(true);
          }}
          onOpenAssetPicker={() => {}}
        />
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={nowDisabled}
            onClick={handleSaveNow}
            className="rounded border border-current px-4 py-1.5 text-xs font-medium"
          >
            Simpan Draf Now
          </button>
          {nowMeta && nowMeta.publicationStatus === "draft" ? (
            <>
              <button
                type="button"
                disabled={lifecyclePending}
                onClick={() => runLifecycle("now", nowMeta, "visibility", "public")}
                className="rounded border border-current/40 px-3 py-1.5 text-xs"
              >
                Set Public
              </button>
              <button
                type="button"
                disabled={lifecyclePending}
                onClick={() => runLifecycle("now", nowMeta, "publish")}
                className="rounded border border-current px-3 py-1.5 text-xs font-medium"
              >
                Publikasikan Now
              </button>
            </>
          ) : null}
          {nowMeta && nowMeta.publicationStatus === "published" ? (
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={() => runLifecycle("now", nowMeta, "archive")}
              className="rounded border border-current px-3 py-1.5 text-xs"
            >
              Arsipkan Now
            </button>
          ) : null}
        </div>
      </section>

      <div className="flex flex-wrap gap-4 text-xs">
        <Link href="/profile" className="text-link underline underline-offset-4">
          Lihat /profile
        </Link>
        <Link href="/now" className="text-link underline underline-offset-4">
          Lihat /now
        </Link>
        <Link href="/contact" className="text-link underline underline-offset-4">
          Lihat /contact
        </Link>
      </div>
    </div>
  );
}
