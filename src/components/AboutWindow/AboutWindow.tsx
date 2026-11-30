import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import screenDecor from "@/assets/hero/info-bg-decor.svg";
import { Window } from "@/components/Window/Window";

export type AboutFact = {
  /** Назва поля анкети: Type, Focus, Since, Status. */
  label: string;
  /** Значення поля. */
  value: string;
};

export type AboutTool = {
  /** Назва інструмента під іконкою. */
  label: string;
  /**
   * Піксельна іконка-силует (SVG з `src/assets`): важлива лише форма, колір — токен `accent`
   * (через CSS-маску). Вписується в квадрат 32×32 зі збереженням пропорцій. Без неї — пунктирна заглушка.
   */
  icon?: StaticImageData;
  /**
   * Дрібні деталі поверх іконки (напр. очі), той самий розмір кадру, що й `icon`;
   * колір — токен `ink`. Щоб деталі не губилися в однокольоровому силуеті.
   */
  detail?: StaticImageData;
};

/** Paints an SVG shape (used as a CSS mask) in a token colour, fitted into the 32×32 box. */
function MaskedIcon({ src, className }: { src: StaticImageData; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 ${className}`}
      style={{
        maskImage: `url(${src.src})`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
    />
  );
}

export type AboutWindowProps = {
  /** Назва у смузі заголовка. На вузькому екрані — коротка, щоб влізти в рядок. @default "Alisa.exe — Properties" */
  title?: string;
  /** Піксельний аватар (квадрат, імпорт з `src/assets`). Без нього — заглушка «avatar.png». */
  avatar?: StaticImageData;
  /** Підпис аватара для екранних читачів. @default "Alisa’s pixel avatar" */
  avatarAlt?: string;
  /** Коротка анкета праворуч від аватара: 3–5 пар «поле — значення». */
  facts: AboutFact[];
  /** Інструменти в колонці ліворуч (на телефоні — рядком). */
  tools: AboutTool[];
  /** Абзац про себе внизу: 3–4 речення. */
  children: ReactNode;
  /** Закрити вікно (хрестик у заголовку). */
  onClose?: () => void;
};

/**
 * Вікно «Про мене» у вигляді вікна властивостей Windows 98. Кожна зона має свій «рельєф»:
 * інструменти — опуклі плитки з фаскою, аватар — у втиснутій рамці на «екрані» як в info.exe,
 * анкета — темний втиснутий блок у стилі cmd.exe, текст — просто на тілі вікна під розділювачем.
 * Від ширини ~450px — у дві колонки, вужче — колонкою.
 */
export function AboutWindow({
  title = "Alisa.exe — Properties",
  avatar,
  avatarAlt = "Alisa’s pixel avatar",
  facts,
  tools,
  children,
  onClose,
}: AboutWindowProps) {
  return (
    <Window title={title} titleAs="h2" size="lg" onClose={onClose}>
      <div className="@container">
        <div className="flex flex-col gap-4 @md:flex-row">
          {/* ---------- tools: raised tiles like the Paint toolbox; a row on narrow screens ---------- */}
          <section
            aria-label="Tools"
            className="border-b border-line pb-4 @md:shrink-0 @md:border-r @md:border-b-0 @md:pr-4 @md:pb-0"
          >
            <ul className="flex flex-wrap justify-around gap-4 @md:flex-col @md:flex-nowrap @md:justify-start">
              {tools.map((tool) => (
                <li key={tool.label} className="flex flex-col items-center gap-2 text-center text-ink">
                  <span className="bg-canvas p-2 shadow-bevel">
                    {tool.icon ? (
                      /* One-colour icon: the SVG is only a shape (a mask), the colour is the accent
                         token; optional details (eyes) on top in ink. */
                      <span className="relative block size-8">
                        <MaskedIcon src={tool.icon} className="bg-accent" />
                        {tool.detail && <MaskedIcon src={tool.detail} className="bg-ink" />}
                      </span>
                    ) : (
                      <span aria-hidden="true" className="block size-8 border border-dashed border-ink-muted" />
                    )}
                  </span>
                  <span className="font-mono text-caption">{tool.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4 @lg:flex-row @lg:items-start">
              {/* ---------- avatar: a sunken frame around a little info.exe screen ---------- */}
              {/* Half the width on narrow screens too, so the text isn't pushed far down. */}
              <div className="w-1/2 self-center bg-canvas p-2 shadow-bevel-pressed @lg:self-start">
                <div className="relative flex aspect-portrait items-center justify-center overflow-hidden bg-linear-to-b from-line to-canvas">
                  <Image
                    src={screenDecor}
                    alt=""
                    unoptimized
                    className="pointer-events-none absolute inset-0 size-full object-cover"
                  />
                  {avatar ? (
                    /* Padding keeps the head off the frame. */
                    <Image src={avatar} alt={avatarAlt} unoptimized className="relative size-full object-contain p-4" />
                  ) : (
                    <span className="relative font-mono text-caption text-ink">avatar.png</span>
                  )}
                </div>
              </div>

              {/* ---------- facts: a dark sunken cmd.exe block ---------- */}
              <div className="flex flex-col gap-3 bg-ink p-3 font-mono text-line shadow-bevel-pressed @lg:w-1/2">
                <p className="text-caption">C:\Alisa&gt; properties</p>
                <dl className="flex flex-col gap-2 text-body">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex flex-col">
                      <dt className="text-caption">&gt; {fact.label.toLowerCase()}:</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* ---------- about text: right on the window body, under a divider ---------- */}
            <div className="border-t border-line pt-4 font-sans text-body text-ink">{children}</div>
          </div>
        </div>
      </div>
    </Window>
  );
}
