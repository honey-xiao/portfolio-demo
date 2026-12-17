import type { Metadata } from "next";
import { Hero } from "@/components/Hero/Hero";
import { PageMotion } from "@/components/motion/PageMotion";
import { getCards } from "@/lib/cases";
import { HOME_DESCRIPTION, HOME_TITLE, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
});

export default async function Home() {
  return (
    <main>
      <PageMotion>
        <Hero cards={await getCards()} />
      </PageMotion>
    </main>
  );
}
