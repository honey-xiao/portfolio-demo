"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import infoDecor from "@/assets/hero/info-bg-decor.svg";
import { Backdrop } from "@/components/sections/Backdrop";
import { CaseWindow } from "@/components/sections/CaseWindow";
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";
import { SpeechBubble } from "@/components/SpeechBubble/SpeechBubble";
import { WatchingBunny } from "@/components/WatchingBunny/WatchingBunny";
import { TypedText } from "@/components/motion/TypedText";
import { Window } from "@/components/Window/Window";
import type { CaseCard } from "@/lib/caseCard";
import { OWNER } from "@/lib/site";

/** The bunny's words about the projects. */
const GREETING =
  "Here are my projects. Open one to see whose problem it was, how I dug into it and what came out in the end.";

/** The note under the cases, in more_soon.txt. */
const MORE_SOON = "More case studies are on their way.";

/* Layout geometry (not design tokens), px. */
const BUNNY_W = 230;
/** Widest the speech bubble gets, so it stays a bubble and not a banner. */
const BUBBLE_MAX_W = 400;

/**
 * Сторінка «Мої проєкти» (`/work`), рідна «Про мене»: рядок cmd угорі, велике вікно projects.exe
 * з живим зайцем, який у хмаринці пояснює, що тут, і вікна-картки кейсів, під ними — вікно
 * more_soon.txt («скоро буде більше»). Від `xl` вікно із
 * зайцем ліворуч і лишається на екрані, поки картки праворуч гортаються; нижче — одна колонка.
 */
export function WorkPage({ cards }: { cards: CaseCard[] }) {
  const router = useRouter();
  usePageTaskbar({
    startItems: [
      { label: "Desktop", onSelect: () => router.push("/") },
      { label: "About me", onSelect: () => router.push("/about") },
      { label: "Write me", onSelect: () => router.push("/contact") },
    ],
    quickItems: siteQuickItems("work"),
  });

  return (
    <div className="relative w-full pb-section">
      <Backdrop />
      <div className="relative mx-auto grid w-full max-w-content items-start gap-8 px-4 pt-4 md:px-8 md:pt-8 xl:grid-cols-5">
        {/* ---------- heading: a cmd.exe prompt, like on About me and Contacts ---------- */}
        <header className="flex flex-col gap-2 xl:col-span-5">
          <h1 className="font-terminal text-title text-ink" data-motion="type" data-order="0">
            <span className="sr-only">My projects — {OWNER}, UI/UX designer. </span>
            <TypedText text="C:\Alisa> projects" caret="blink" />
          </h1>
          <p className="font-sans text-body text-ink">{OWNER} · UI/UX designer from Bratislava</p>
        </header>

        {/* ---------- the bunny explains ---------- */}
        <div className="xl:sticky xl:top-8 xl:col-span-2" data-motion="window" data-order="0.2">
          <Window title="projects.exe" size="lg" onClose={() => router.push("/")}>
            <div className="relative flex flex-col items-center gap-4 overflow-hidden bg-linear-to-b from-line to-canvas p-4 md:flex-row md:justify-center md:gap-8 xl:flex-col xl:gap-4 xl:py-8">
              <Image
                src={infoDecor}
                alt=""
                unoptimized
                loading="eager"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />
              <div className="relative" style={{ maxWidth: BUBBLE_MAX_W }}>
                {/* The tail points at the bunny: beside the bubble on a tablet, under it elsewhere. */}
                <div className="md:max-xl:hidden">
                  <SpeechBubble layout="chat" tailSide="bottom">
                    {GREETING}
                  </SpeechBubble>
                </div>
                <div className="hidden md:max-xl:block">
                  <SpeechBubble layout="chat" tailSide="right">
                    {GREETING}
                  </SpeechBubble>
                </div>
              </div>
              <div className="relative">
                <WatchingBunny width={BUNNY_W} />
              </div>
            </div>
          </Window>
        </div>

        {/* ---------- the cases ---------- */}
        <div className="flex min-w-0 flex-col gap-8 xl:col-span-3">
          <ul aria-label="Projects" className="flex flex-col gap-8">
            {cards.map((card) => (
              // the case windows open one after another
              <li key={card.slug} data-motion="window">
                <CaseWindow card={card} />
              </li>
            ))}
          </ul>

          {/* ---------- a note under the cards: more is coming; opens when scrolled to ---------- */}
          <div data-motion="window">
            {/* only the cross on a phone, so the whole title fits */}
            <Window title="more_soon.txt" titleAs="h2" closeOnly="phone">
              <p className="px-3 font-sans text-body text-ink">{MORE_SOON}</p>
            </Window>
          </div>
        </div>
      </div>
    </div>
  );
}
