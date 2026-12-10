import Link from "next/link";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
import { WorkspaceShell } from "@/components/shell/WorkspaceShell";
import { connectDatabase } from "@/db/connection";
import { parseStoredRichText } from "@/lib/rich-text";
import { getPublicNowBundle } from "@/lib/server/profile-service";

export const dynamic = "force-dynamic";

export default async function PublicNowPage({
  searchParams,
}: {
  searchParams: Promise<{ context?: string }>;
}) {
  const query = await searchParams;
  const isDirect = query.context === "direct";
  let nowActivity = null;
  try {
    const connection = await connectDatabase();
    try {
      nowActivity = await getPublicNowBundle(
        connection.db,
        isDirect ? "direct" : "discovery",
        { directContextValid: isDirect },
      );
    } finally {
      await connection.close();
    }
  } catch {
    nowActivity = null;
  }

  return (
    <WorkspaceShell>
      <div className="mx-auto max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-current/15 pb-4">
        <nav aria-label="Navigasi" className="flex flex-wrap gap-4 text-xs">
          <Link href="/" className="text-link underline underline-offset-4">
            Beranda
          </Link>
          <Link href="/profile" className="text-link underline underline-offset-4">
            Profil
          </Link>
          <Link href="/contact" className="text-link underline underline-offset-4">
            Kontak
          </Link>
        </nav>
        <h1 className="type-editorial text-4xl">Now</h1>
      </header>

      {!nowActivity ? (
        <p className="rounded border border-dashed border-current/25 p-6 text-sm opacity-80">
          Aktivitas terkini belum dipublikasikan.
        </p>
      ) : (
        <article className="space-y-4">
          <div className="font-mono text-xs opacity-75">
            {nowActivity.periodLabel ? <span>Periode: {nowActivity.periodLabel} · </span> : null}
            <span>Pembaruan terakhir: {nowActivity.updatedAt}</span>
          </div>
          {nowActivity.activitySummary ? (
            <p className="text-base leading-7">{nowActivity.activitySummary}</p>
          ) : null}
          {nowActivity.body ? (
            <RichTextRenderer doc={parseStoredRichText(nowActivity.body)} contentId={nowActivity.id} />
          ) : null}
        </article>
      )}
      </div>
    </WorkspaceShell>
  );
}
