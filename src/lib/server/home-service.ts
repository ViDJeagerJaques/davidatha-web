import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import {
  getPublicNowBundle,
  getPublicProfileBundle,
  type PublicNowDto,
  type PublicProfileDto,
  type PublicSocialLinkDto,
} from "./profile-service";
import { listPublicProjects, type PublicProjectSummary } from "./project-service";

export type PublicHomeData = {
  profile: PublicProfileDto | null;
  now: PublicNowDto | null;
  projects: {
    enabled: boolean;
    items: PublicProjectSummary[];
  };
  socialLinks: PublicSocialLinkDto[];
};

const MAX_HOME_PROJECTS = 3;

/**
 * Mengambil seluruh sumber data Home dari Profile, Now, dan Projects (discovery only).
 * Hanya konten Published + Public yang memenuhi kebijakan izin distribusi yang dikembalikan.
 */
export async function getPublicHomeData(db: NodePgDatabase): Promise<PublicHomeData> {
  const [profile, now, projectsResult] = await Promise.all([
    getPublicProfileBundle(db, "discovery", { directContextValid: false }),
    getPublicNowBundle(db, "discovery", { directContextValid: false }),
    listPublicProjects(db),
  ]);

  return {
    profile,
    now,
    projects: {
      enabled: projectsResult.enabled,
      items: projectsResult.items.slice(0, MAX_HOME_PROJECTS),
    },
    socialLinks: profile?.socialLinks ?? [],
  };
}

export async function getPublicShellSocialLinks(db: NodePgDatabase): Promise<PublicSocialLinkDto[]> {
  try {
    const profile = await getPublicProfileBundle(db, "discovery", { directContextValid: false });
    return profile?.socialLinks ?? [];
  } catch {
    return [];
  }
}
