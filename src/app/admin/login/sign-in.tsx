"use client";

import qrcode from "qrcode-generator";
import { useState, useEffect, type FormEvent } from "react";
import styles from "./login.module.css";

const field = `${styles.field} w-full rounded border bg-transparent px-3 py-2`;
const button = `${styles.button} rounded px-4 py-2 font-medium disabled:opacity-60`;
type State = "anonymous" | "enroll" | "confirm" | "challenge" | "partial" | "full";
type AuthResult = { state: State; totpURI?: string; backupCodes?: string[] };

function EnrollmentQr({ uri }: { uri: string }) {
  const matrix = qrcode(0, "M");
  matrix.addData(uri);
  matrix.make();
  const size = matrix.getModuleCount();
  const modules: string[] = [];
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) if (matrix.isDark(row, col)) modules.push(`M${col + 4} ${row + 4}h1v1h-1z`);
  }
  return <svg role="img" aria-label="Kode QR untuk aplikasi autentikator" viewBox={`0 0 ${size + 8} ${size + 8}`} className="size-48 bg-white" shapeRendering="crispEdges"><path d={modules.join("")} fill="black" /></svg>;
}

export function SignIn() {
  const [state, setState] = useState<State>("anonymous");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [uri, setUri] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/auth/get-session", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (response.ok) setState(((await response.json()) as AuthResult).state);
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const cancel = (event.nativeEvent as SubmitEvent).submitter?.id === "auth-cancel";
    const logout = cancel || state === "full" || state === "partial";
    const action = logout ? "sign-out" : state === "anonymous" ? "sign-in/email" : state === "enroll" ? "two-factor/enable"
      : recovery ? "two-factor/verify-backup-code" : "two-factor/verify-totp";
    const payload = logout ? {} : state === "anonymous" ? { email: fields.get("email"), password: fields.get("password") }
      : state === "enroll" ? { password: fields.get("password") } : { code: fields.get("code") };
    setBusy(true);
    setMessage("");
    form.reset();
    try {
      const response = await fetch(`/api/auth/${action}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Request failed");
      const result = await response.json() as AuthResult;
      setState(result.state);
      setUri(result.totpURI ?? "");
      if (result.backupCodes) setCodes(result.backupCodes);
      if (logout) { setRecovery(false); setCodes([]); setMessage("Anda sudah keluar."); }
    } catch { setMessage("Permintaan tidak berhasil. Periksa isian atau mulai ulang dari login."); }
    finally { setBusy(false); }
  }

  const factorInput = state === "confirm" || state === "challenge";
  const passwordInput = state === "anonymous" || state === "enroll";
  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      {state === "anonymous" && <label className="grid gap-1">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>}
      {state === "enroll" && <p>Siapkan aplikasi autentikator. Masukkan kembali kata sandi untuk memulai.</p>}
      {passwordInput && <>
        <label className="grid gap-1">Kata sandi<input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={field} /></label>
        <button type="button" aria-pressed={show} onClick={() => setShow(!show)} className="justify-self-start underline underline-offset-4">{show ? "Sembunyikan" : "Tampilkan"} kata sandi</button>
      </>}
      {state === "confirm" && uri && <>
        <p>Pindai kode QR atau masukkan kunci ini secara manual pada aplikasi autentikator.</p>
        <EnrollmentQr uri={uri} />
        <output className={`${styles.mono} break-all text-sm`} aria-label="Kunci enrollment manual">{new URL(uri).searchParams.get("secret")}</output>
      </>}
      {factorInput && <label className="grid gap-1">{recovery ? "Kode pemulihan" : "Kode autentikator"}
        <input name="code" autoComplete="one-time-code" inputMode={recovery ? "text" : "numeric"} required className={field} />
      </label>}
      {state === "challenge" && <button type="button" onClick={() => setRecovery(!recovery)} className="justify-self-start underline underline-offset-4">{recovery ? "Gunakan autentikator" : "Gunakan kode pemulihan"}</button>}
      {state === "full" && <p>Autentikasi administrator berhasil.</p>}
      {state === "partial" && <p>Selesaikan autentikasi ulang sebelum meneruskan.</p>}
      {state === "full" && codes.length > 0 && <section aria-label="Kode pemulihan" className="grid gap-2">
        <p>Simpan kode pemulihan secara offline. Setiap kode hanya dapat digunakan sekali.</p>
        <ul className={`${styles.mono} grid gap-1 text-sm`}>{codes.map((code) => <li key={code}>{code}</li>)}</ul>
        <button type="button" onClick={() => setCodes([])} className="justify-self-start underline underline-offset-4">Sembunyikan kode</button>
      </section>}
      <button type="submit" disabled={busy} className={button}>{busy ? "Memproses…" : state === "full" || state === "partial" ? "Keluar" : state === "anonymous" ? "Masuk" : state === "enroll" ? "Siapkan autentikator" : "Verifikasi"}</button>
      {["enroll", "challenge", "confirm"].includes(state) && <button id="auth-cancel" type="submit" formNoValidate disabled={busy} className="justify-self-start underline underline-offset-4">Batalkan login</button>}
      <p role="status" aria-live="polite">{message}</p>
    </form>
  );
}
