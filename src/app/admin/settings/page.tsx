import Link from "next/link";
import styles from "../login/login.module.css";
import { SettingsPanel } from "./settings-panel";

export default function AdminSettingsPage() {
  return (
    <main className={`${styles.shell} min-h-dvh`}>
      <section
        className={`${styles.panel} mx-auto w-full max-w-2xl border`}
        aria-labelledby="settings-title"
      >
        <header className={styles.panelHeader}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Link href="/" className="type-label text-link underline underline-offset-4">davidatha.my.id</Link>
            <Link href="/admin/login" className="type-label text-link underline underline-offset-4">Autentikasi</Link>
          </div>
          <h1 id="settings-title" className="type-functional">Pengaturan akun &amp; keamanan</h1>
        </header>
        <SettingsPanel />
      </section>
    </main>
  );
}
