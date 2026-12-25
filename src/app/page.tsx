import type { Metadata } from "next";
import { PrototypeShell } from "@/app/prototype/_components/prototype-shell";
import {
  AboutMe,
  Closing,
  Hero,
  LatestActivity,
  PrototypeFooter,
  SelectedProjects,
} from "@/app/prototype/_components/sections";
import { bodyFont, displayFont, monoFont } from "@/app/prototype/fonts";
import { connectDatabase } from "@/db/connection";
import { getPublicHomeData, type PublicHomeData } from "@/lib/server/home-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "David Atha — Personal Digital Ecosystem",
  description: "Website pribadi solo developer David Atha.",
};

export default async function Home() {
  let homeData: PublicHomeData = {
    profile: null,
    now: null,
    projects: { enabled: true, items: [] },
    socialLinks: [],
  };

  try {
    const connection = await connectDatabase();
    try {
      homeData = await getPublicHomeData(connection.db);
    } finally {
      await connection.close();
    }
  } catch {
    homeData = {
      profile: null,
      now: null,
      projects: { enabled: true, items: [] },
      socialLinks: [],
    };
  }

  const contactEmail =
    homeData.profile?.contacts.find(
      (item) => item.methodType.toLowerCase().includes("email") || item.value.includes("@"),
    )?.value ?? null;
  const githubUrl =
    homeData.socialLinks.find((item) => item.platform.toLowerCase().includes("github"))?.url ??
    null;

  return (
    <PrototypeShell
      className={[displayFont.variable, bodyFont.variable, monoFont.variable].join(" ")}
      footer={<PrototypeFooter socialLinks={homeData.socialLinks} />}
    >
      <Hero projectsEnabled={homeData.projects.enabled} />
      <LatestActivity now={homeData.now} />
      <AboutMe profile={homeData.profile} />
      <SelectedProjects projects={homeData.projects} />
      <Closing contactEmail={contactEmail} githubUrl={githubUrl} />
    </PrototypeShell>
  );
}
