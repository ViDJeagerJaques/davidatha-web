"use client";

import { useState, type FormEvent } from "react";

const field = "w-full rounded border border-current/40 bg-transparent px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2";
const button = "rounded bg-[#203e93] px-4 py-2 font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60";

export function SignIn() {
  const [state, setState] = useState<"anonymous" | "partial">("anonymous");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/auth/${state === "partial" ? "sign-out" : "sign-in/email"}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state === "partial" ? {} : { email: fields.get("email"), password: fields.get("password") }),
      });
      form.reset();
      if (!response.ok) throw new Error("Request failed");
      setState(state === "partial" ? "anonymous" : "partial");
      if (state === "partial") setMessage("Anda sudah keluar.");
    } catch { setMessage("Permintaan tidak berhasil. Periksa isian atau coba lagi."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      {state === "partial" ? <p>Faktor kedua diperlukan sebelum mengakses halaman administrator.</p> : <>
        <label className="grid gap-1">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>
        <label className="grid gap-1">Kata sandi<input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={field} /></label>
        <button type="button" aria-pressed={show} onClick={() => setShow(!show)} className="justify-self-start underline underline-offset-4">{show ? "Sembunyikan" : "Tampilkan"} kata sandi</button>
      </>}
      <button type="submit" disabled={busy} className={button}>{busy ? "Memproses…" : state === "partial" ? "Keluar" : "Masuk"}</button>
      <p role="status" aria-live="polite">{message}</p>
    </form>
  );
}
