import type { Metadata } from "next";
import { PageMotion } from "@/components/motion/PageMotion";
import { WorkPage } from "@/components/sections/WorkPage";
import { getCases } from "@/lib/cases";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/work",
  title: "My projects — Alisa (Xiao), UI/UX Designer",
  description:
    "Case studies by Alisa (Xiao), a UI/UX designer from Bratislava: mobile apps and web products, from the problem to the final screens.",
});

export default async function Work() {
  return (
    <main>
      <PageMotion>
        <WorkPage cards={await getCases()} />
      </PageMotion>
    </main>
  );
}
