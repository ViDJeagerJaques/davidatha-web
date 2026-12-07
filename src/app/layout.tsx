import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // The head script sets data-theme before hydration. Only the root attribute differs from SSR.
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* A blocking script avoids a flash for explicit browser-local preferences. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
      </head>
      <body>{children}</body>
    </html>
  );
}
