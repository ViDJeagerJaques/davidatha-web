import type { ReactNode } from "react";
import { connectDatabase } from "@/db/connection";
import { getPublicShellSocialLinks } from "@/lib/server/home-service";
import type { PublicSocialLinkDto } from "@/lib/server/profile-service";
import { WorkspaceShellClient } from "./WorkspaceShellClient";

export async function WorkspaceShell({
  socialLinks,
  children,
}: {
  socialLinks?: PublicSocialLinkDto[];
  children: ReactNode;
}) {
  let resolvedLinks = socialLinks;
  if (!resolvedLinks) {
    try {
      const connection = await connectDatabase();
      try {
        resolvedLinks = await getPublicShellSocialLinks(connection.db);
      } finally {
        await connection.close();
      }
    } catch {
      resolvedLinks = [];
    }
  }

  return <WorkspaceShellClient socialLinks={resolvedLinks}>{children}</WorkspaceShellClient>;
}
