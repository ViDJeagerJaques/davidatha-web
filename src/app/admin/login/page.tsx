import Link from "next/link";
import { SignIn } from "./sign-in";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={`${styles.shell} grid min-h-dvh place-items-center`}>
      <section className={`${styles.panel} w-full max-w-md border`} aria-labelledby="login-title">
        <header className={styles.panelHeader}>
          <Link href="/" className="type-label justify-self-start text-link underline underline-offset-4">davidatha.my.id</Link>
          <h1 id="login-title" className="type-functional">Masuk administrator</h1>
        </header>
        <SignIn />
      </section>
    </main>
  );
}
