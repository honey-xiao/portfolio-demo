import type { Metadata } from "next";
import Image from "next/image";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Button } from "@/components/Button/Button";
import { ProjectTags } from "@/components/ProjectWindow/ProjectWindow";
import { CaseWindow } from "@/components/sections/CaseWindow";
import { CaseFrame } from "@/components/sections/CaseFrame";
import { CaseText } from "@/components/sections/CaseText";
import { PageMotion } from "@/components/motion/PageMotion";
import { TypedText } from "@/components/motion/TypedText";
import {
  contentVersion,
  findPicture,
  getCase,
  getCases,
  getCaseText,
  getPublishedCases,
} from "@/lib/cases";
import { getPreview, type Preview } from "@/lib/preview";
import { pageMetadata } from "@/lib/seo";

/** An address without a case has to wait for the answer "not found": nothing to show instantly. */
export const instant = false;

/** Every published case is built in advance. Next.js needs at least one address here. */
export async function generateStaticParams() {
  const cases = await getPublishedCases();
  return cases.length > 0 ? cases.map(({ slug }) => ({ slug })) : [{ slug: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const item = await getCase((await params).slug);
  if (!item) return {};
  return pageMetadata({
    path: item.href,
    title: `${item.heading} — Alisa (Xiao), UI/UX Designer`,
    description: item.description,
    image: item.ogImage,
    type: "article",
  });
}

async function Text({ slug, preview }: { slug: string; preview: Preview }) {
  const node = await getCaseText(slug, preview);
  return node && <CaseText node={node} findPicture={findPicture(preview)} />;
}

/** For visitors the text is read from its file once per version (see contentVersion). */
async function PublishedText({ slug, version }: { slug: string; version: string }) {
  "use cache";
  cacheLife("max");
  void version;
  return <Text slug={slug} preview={{ state: "off" }} />;
}

/**
 * A case page: one big window with the title, role, year and tags, the cover, then the text and
 * pictures from the admin. Under the window — the other cases that already have a page.
 */
export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const item = await getCase(slug);
  if (!item) notFound();
  const preview = await getPreview();
  const others = (await getCases()).filter((c) => c.slug !== slug);

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-8 px-4 pt-4 pb-section md:px-8 md:pt-8">
      <PageMotion>
      <article data-motion="window" data-order="0">
        <CaseFrame title={item.windowName}>
          <header className="grid items-center gap-6 md:grid-cols-2 md:gap-8 md:p-4">
            <div className="flex min-w-0 flex-col gap-4">
              <h1 className="font-pixel text-title text-ink" data-motion="type" data-wrap="" data-order="0.35">
                <TypedText text={item.heading} />
              </h1>
              <p className="font-mono text-body text-ink">
                {item.meta}
              </p>
              <ProjectTags tags={item.tags} />
              <p className="font-sans text-lead text-ink">
                {item.description}
              </p>
            </div>
            {item.cover && (
              <div
                className="relative aspect-cover overflow-hidden border border-ink"
              >
                <Image
                  src={item.cover.src}
                  alt={item.cover.alt}
                  fill
                  preload
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </header>
          {/* The file itself: a sunken light sheet, like in the windows of About me. */}
          <div className="bg-line p-4 shadow-bevel-pressed md:p-8">
            {preview.state === "github" || preview.state === "local" ? (
              <Text slug={slug} preview={preview} />
            ) : (
              <PublishedText slug={slug} version={contentVersion()} />
            )}
          </div>
        </CaseFrame>
      </article>

      {others.length > 0 && (
        <section aria-labelledby="other-projects" className="flex flex-col gap-6">
          <h2 id="other-projects" className="font-pixel text-heading text-ink" data-motion="type" data-wrap="">
            <TypedText text="Other projects" />
          </h2>
          <ul className="grid gap-8 xl:grid-cols-2">
            {others.map((card) => (
              <li key={card.slug} data-motion="window">
                <CaseWindow card={card} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="After the case" className="flex flex-wrap gap-4">
        <Button href="/work">All projects</Button>
        <Button href="/contact">Write me</Button>
      </nav>
      </PageMotion>
    </main>
  );
}
