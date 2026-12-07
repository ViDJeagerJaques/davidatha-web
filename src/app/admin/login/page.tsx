import Link from "next/link";
import { SignIn } from "./sign-in";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={`${styles.shell} grid min-h-dvh place-items-center px-5 py-12`}>
      <section className={`${styles.panel} w-full max-w-md border border-current/20 p-6 sm:p-10`} aria-labelledby="login-title">
        <Link href="/" className="text-sm font-medium underline underline-offset-4">davidatha.my.id</Link>
        <h1 id="login-title" className={`${styles.title} mt-6 text-4xl`}>Masuk administrator</h1>
        <SignIn />
      </section>
    </main>
  );
}
