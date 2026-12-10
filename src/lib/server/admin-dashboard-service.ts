import "server-only";
import { eq, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { contentItems, mediaAssets, websiteSettings } from "../../db/schema";
import { listRecentSecurityAudits } from "./audit-log";
import { getFeatureFlags, type FeatureFlagsState } from "./feature-flags";

export type AdminContentCounts = {
  project: { draft: number; published: number; archived: number; trash: number };
  profile: { draft: number; published: number; archived: number; trash: number };
  now_activity: { draft: number; published: number; archived: number; trash: number };
};

export type AdminMediaCounts = {
  pending: number;
  verified: number;
  rejected: number;
  orphan: number;
};

export type AdminDashboardSummary = {
  actorEmail: string;
  contentCounts: AdminContentCounts;
  mediaCounts: AdminMediaCounts;
  distributionHoldActive: boolean | null;
  p0Settings: Pick<FeatureFlagsState, "public_projects" | "public_now">;
  recentAudits: Array<{
    id: string;
    action: string;
    outcome: string;
    createdAt: string;
  }>;
};

const emptyStatusCounts = () => ({ draft: 0, published: 0, archived: 0, trash: 0 });

/**
 * Mengambil ringkasan data aktual Dashboard Admin P0 untuk FullAdmin.
 * Tidak menampilkan secret, token, hash, atau identifier penyimpanan internal R2.
 */
export async function getAdminDashboardSummary(
  db: NodePgDatabase,
  actorEmail: string,
): Promise<AdminDashboardSummary> {
  const [contentRows, mediaRows, holdRow, featureFlags, audits] = await Promise.all([
    db
      .select({
        kind: contentItems.kind,
        publicationStatus: contentItems.publicationStatus,
        total: sql<number>`count(*)::int`,
      })
      .from(contentItems)
      .groupBy(contentItems.kind, contentItems.publicationStatus),
    db
      .select({
        verificationStatus: mediaAssets.verificationStatus,
        total: sql<number>`count(*)::int`,
      })
      .from(mediaAssets)
      .groupBy(mediaAssets.verificationStatus),
    db
      .select({ value: websiteSettings.value })
      .from(websiteSettings)
      .where(eq(websiteSettings.settingKey, "distribution_hold"))
      .limit(1),
    getFeatureFlags(db),
    listRecentSecurityAudits(db, 5),
  ]);

  const contentCounts: AdminContentCounts = {
    project: emptyStatusCounts(),
    profile: emptyStatusCounts(),
    now_activity: emptyStatusCounts(),
  };

  for (const row of contentRows) {
    if (
      (row.kind === "project" || row.kind === "profile" || row.kind === "now_activity") &&
      (row.publicationStatus === "draft" ||
        row.publicationStatus === "published" ||
        row.publicationStatus === "archived" ||
        row.publicationStatus === "trash")
    ) {
      contentCounts[row.kind][row.publicationStatus] = Number(row.total) || 0;
    }
  }

  const mediaCounts: AdminMediaCounts = {
    pending: 0,
    verified: 0,
    rejected: 0,
    orphan: 0,
  };
  for (const row of mediaRows) {
    if (
      row.verificationStatus === "pending" ||
      row.verificationStatus === "verified" ||
      row.verificationStatus === "rejected" ||
      row.verificationStatus === "orphan"
    ) {
      mediaCounts[row.verificationStatus] = Number(row.total) || 0;
    }
  }

  const rawHold = holdRow[0]?.value?.active;
  const distributionHoldActive = typeof rawHold === "boolean" ? rawHold : null;

  return {
    actorEmail,
    contentCounts,
    mediaCounts,
    distributionHoldActive,
    p0Settings: {
      public_projects: featureFlags.public_projects,
      public_now: featureFlags.public_now,
    },
    recentAudits: audits.map((entry) => ({
      id: entry.id,
      action: entry.action,
      outcome: entry.outcome,
      createdAt: entry.createdAt.toISOString(),
    })),
  };
}
