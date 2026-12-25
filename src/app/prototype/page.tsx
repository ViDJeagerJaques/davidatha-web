import type { Metadata } from "next";
import { PrototypeShell } from "./_components/prototype-shell";
import {
  AboutMe,
  Closing,
  Hero,
  LatestActivity,
  PrototypeFooter,
  SelectedProjects,
} from "./_components/sections";
import { bodyFont, displayFont, monoFont } from "./fonts";

export const metadata: Metadata = {
  title: "Prototype Homepage — David Atha",
  description: "Prototype desain homepage untuk penilaian. Bukan halaman resmi.",
  robots: { index: false, follow: false },
};

export default function PrototypePage() {
  return (
    <PrototypeShell
      className={[displayFont.variable, bodyFont.variable, monoFont.variable].join(" ")}
      footer={<PrototypeFooter isSandbox />}
    >
      <Hero />
      <LatestActivity />
      <AboutMe isSandbox />
      <SelectedProjects isSandbox />
      <Closing isSandbox />
    </PrototypeShell>
  );
}
