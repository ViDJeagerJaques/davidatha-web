import Link from "next/link";
import { SignIn } from "./sign-in";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={`${styles.shell} grid min-h-dvh place-items-center px-5 py-12`}>
      <section className={`${styles.panel} w-full max-w-md border p-6 sm:p-10`} aria-labelledby="login-title">
        <Link href="/" className="type-label text-link underline underline-offset-4">davidatha.my.id</Link>
        <h1 id="login-title" className="type-functional mt-6">Masuk administrator</h1>
        <SignIn />
      </section>
    </main>
  );
}
