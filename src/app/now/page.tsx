import {
  PublicEmptyCard,
  PublicPageHeader,
  PublicPageShell,
  PublicSectionCard,
} from "@/app/prototype/_components/public-page-layout";
import styles from "@/app/prototype/prototype.module.css";
import { RichTextRenderer } from "@/components/rich-text/RichTextRenderer";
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
    <PublicPageShell>
      <PublicPageHeader
        index="01"
        marker="NOW"
        title="Now"
        lead="Catatan aktivitas terbaru yang sedang dikerjakan saat ini."
        breadcrumbs={[{ label: "Beranda", href: "/" }]}
        relatedLinks={[
          { label: "Profil", href: "/profile" },
          { label: "Kontak", href: "/contact" },
        ]}
      />

      {!nowActivity ? (
        <PublicEmptyCard
          index="02"
          marker="KEADAAN KOSONG"
          title="Belum ada aktivitas terbaru"
          message="Aktivitas terkini belum dipublikasikan. Halaman ini tetap jujur saat kosong tanpa tanggal atau aktivitas contoh."
          action={{ label: "Kembali ke beranda", href: "/" }}
        />
      ) : (
        <PublicSectionCard
          index="02"
          marker="AKTIVITAS TERKINI"
          title={nowActivity.periodLabel ? `Periode · ${nowActivity.periodLabel}` : "Aktivitas Terkini"}
        >
          <p className={`${styles.mono} ${styles.muted}`}>
            Pembaruan terakhir: {nowActivity.updatedAt}
          </p>
          {nowActivity.activitySummary ? (
            <p className={styles.prose}>{nowActivity.activitySummary}</p>
          ) : null}
          {nowActivity.body ? (
            <RichTextRenderer doc={parseStoredRichText(nowActivity.body)} contentId={nowActivity.id} />
          ) : null}
        </PublicSectionCard>
      )}
    </PublicPageShell>
  );
}
