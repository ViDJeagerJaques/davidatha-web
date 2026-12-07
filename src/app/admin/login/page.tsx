import Link from "next/link";
import { SignIn } from "./sign-in";

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f7f4ec] px-5 py-12 text-[#101b3b] dark:bg-[#101b3b] dark:text-[#f7f4ec]">
      <section className="w-full max-w-md border border-current/20 p-6 sm:p-10" aria-labelledby="login-title">
        <Link href="/" className="text-sm font-medium underline underline-offset-4">davidatha.my.id</Link>
        <h1 id="login-title" className="mt-6 font-serif text-4xl">Masuk administrator</h1>
        <SignIn />
      </section>
    </main>
  );
}
