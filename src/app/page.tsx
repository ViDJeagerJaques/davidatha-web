import { ThemeSwitcher } from "./theme-switcher";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <header className="border-b border-border-subtle pb-8">
        <h1 className="type-editorial">Personal Digital Ecosystem</h1>
        <p className="mt-4 text-text-muted">Aplikasi ini sedang dalam pengembangan.</p>
      </header>
      <div className="mt-6"><ThemeSwitcher /></div>
    </main>
  );
}
