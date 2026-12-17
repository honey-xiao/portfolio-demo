import type { Metadata } from "next";
import { PageMotion } from "@/components/motion/PageMotion";
import { AboutPage } from "@/components/sections/AboutPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About me — Alisa (Xiao), UI/UX Designer",
  description:
    "Get to know Alisa (Xiao), a UI/UX designer from Bratislava: her story, her path into design, how she works and the tools she uses.",
});

export default function About() {
  return (
    <main>
      <PageMotion>
        <AboutPage />
      </PageMotion>
    </main>
  );
}
