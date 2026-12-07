import Link from "next/link";
import styles from "../login/login.module.css";
import { SettingsPanel } from "./settings-panel";

export default function AdminSettingsPage() {
  return (
    <main className={`${styles.shell} min-h-dvh px-5 py-12`}>
      <section
        className={`${styles.panel} mx-auto w-full max-w-2xl border border-current/20 p-6 sm:p-10`}
        aria-labelledby="settings-title"
      >
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="text-sm font-medium underline underline-offset-4">
            davidatha.my.id
          </Link>
          <Link href="/admin/login" className="text-sm font-medium underline underline-offset-4">
            Autentikasi
          </Link>
        </div>
        <h1 id="settings-title" className={`${styles.title} mt-6 text-4xl`}>
          Pengaturan akun &amp; keamanan
        </h1>
        <SettingsPanel />
      </section>
    </main>
  );
}
