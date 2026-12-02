import Image, { type StaticImageData } from "next/image";
import { Fragment, type ReactNode } from "react";
import screenDecor from "@/assets/hero/info-bg-decor.svg";
import { Window } from "@/components/Window/Window";

export type AboutFact = {
  /** Назва поля анкети: Type, Makes, Lives in, Speaks, Status. */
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
   * Шари поверх іконки (або замість неї), кожен — силует того самого розміру кадру й свій
   * рожевий токен: очі в AI-assisted design (`ink`), пʼять фігур логотипа Figma різними
   * відтінками, як кольори оригіналу.
   */
  layers?: AboutIconLayer[];
};

/** Рожеві токени для шарів іконки, від темного до світлого (світліші за `accent` на плитці `canvas` майже не видно). */
export type AboutIconTone = "ink" | "ink-muted" | "accent";

export type AboutIconLayer = {
  /** Силует шару (SVG з `src/assets`), той самий кадр, що й інші шари іконки. */
  src: StaticImageData;
  /** Колір шару — токен. */
  tone: AboutIconTone;
};

const toneClass: Record<AboutIconTone, string> = {
  ink: "bg-ink",
  "ink-muted": "bg-ink-muted",
  accent: "bg-accent",
};

/** Hover: solid `accent` frame. Focus inside the window (Tab to the close button): dashed `accent` frame. */
const windowStates =
  "rounded-card hover:outline-2 hover:outline-offset-2 hover:outline-solid hover:outline-accent " +
  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-dashed focus-within:outline-accent";

/** Paints an SVG shape (used as a CSS mask) in a token colour, fitted into the 32×32 box. */
function MaskedIcon({
  src,
  className,
}: {
  src: StaticImageData;
  className: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-0 ${className}`}
      style={{
        maskImage: `url("${src.src}")`,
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
  /**
   * Кадр «очі закриті» того самого розміру, що й `avatar` (лише клітинки очей): з ним аватар
   * кліпає. Без нього аватар лише «дихає».
   */
  avatarBlink?: StaticImageData;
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
 * Наведення — суцільна рамка `accent`, фокус усередині — пунктирна рамка `accent` (як у ProjectWindow).
 */
export function AboutWindow({
  title = "Alisa.exe — Properties",
  avatar,
  avatarBlink,
  avatarAlt = "Alisa’s pixel avatar",
  facts,
  tools,
  children,
  onClose,
}: AboutWindowProps) {
  return (
    // Same states as ProjectWindow: hover — solid accent frame, focus inside — dashed.
    <div className={windowStates}>
      <Window title={title} titleAs="h2" size="lg" onClose={onClose}>
        <div className="@container">
          <div className="flex flex-col gap-4 @md:flex-row">
            {/* ---------- tools: raised tiles like the Paint toolbox; a row on narrow screens ---------- */}
            <section
              aria-label="Tools"
              className="border-b border-line pb-4 @md:shrink-0 @md:border-r @md:border-b-0 @md:pr-4 @md:pb-0"
            >
              {/* 2×2 grid on narrow screens, a column beside the content on wide ones. */}
              <ul className="grid grid-cols-2 gap-4 @md:flex @md:flex-col">
                {tools.map((tool) => (
                  <li
                    key={tool.label}
                    className="flex flex-col items-center gap-2 text-center text-ink"
                  >
                    <span className="bg-canvas p-2 shadow-bevel">
                      {tool.icon || tool.layers?.length ? (
                        /* The SVGs are only shapes (masks); the colours are tokens: the icon in
                         accent, layers on top in their own pinks. */
                        <span className="relative block size-8">
                          {tool.icon && (
                            <MaskedIcon src={tool.icon} className="bg-accent" />
                          )}
                          {tool.layers?.map((layer) => (
                            <MaskedIcon
                              key={layer.src.src}
                              src={layer.src}
                              className={toneClass[layer.tone]}
                            />
                          ))}
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="block size-8 border border-dashed border-ink-muted"
                        />
                      )}
                    </span>
                    {/* Like a Windows desktop icon: the label wraps word by word under the icon
                      ("AI-assisted / design"), never inside a word. */}
                    <span className="w-min font-mono text-caption">
                      {tool.label.split(" ").map((word, i) => (
                        <Fragment key={i}>
                          {i > 0 && " "}
                          <span className="whitespace-nowrap">{word}</span>
                        </Fragment>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex min-w-0 flex-1 flex-col gap-4">
              {/* Side by side the avatar and the facts are one height: both edges line up at the bottom. */}
              <div className="flex flex-col gap-4 @lg:flex-row">
                {/* ---------- avatar: a sunken frame around a little info.exe screen ---------- */}
                {/* Half the width on narrow screens too, so the text isn't pushed far down. */}
                <div className="flex w-1/2 flex-col self-center bg-canvas p-2 shadow-bevel-pressed @lg:self-stretch">
                  <div className="relative flex aspect-portrait flex-1 items-center justify-center overflow-hidden bg-linear-to-b from-line to-canvas">
                    <Image
                      src={screenDecor}
                      alt=""
                      unoptimized
                      className="pointer-events-none absolute inset-0 size-full object-cover"
                    />
                    {avatar ? (
                      /* Padding keeps the head off the frame. Alive: breathes, and blinks with the
                       closed-eyes frame laid exactly over the avatar. */
                      <span className="absolute inset-0 animate-breathe p-4 motion-reduce:animate-none">
                        <Image
                          src={avatar}
                          alt={avatarAlt}
                          unoptimized
                          className="size-full object-contain"
                        />
                        {avatarBlink && (
                          <span className="absolute inset-0 p-4">
                            <Image
                              src={avatarBlink}
                              alt=""
                              unoptimized
                              className="size-full animate-blink object-contain opacity-0 motion-reduce:animate-none"
                            />
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="relative font-mono text-caption text-ink">
                        avatar.png
                      </span>
                    )}
                  </div>
                </div>

                {/* ---------- facts: a dark sunken cmd.exe block ---------- */}
                <div className="flex flex-col gap-3 bg-ink p-3 font-mono text-line shadow-bevel-pressed @lg:w-1/2">
                  <p className="text-caption">C:\Alisa&gt; properties</p>
                  <dl className="flex flex-col gap-2 text-body">
                    {facts.map((fact) => (
                      <div key={fact.label} className="flex flex-col">
                        <dt className="text-caption">
                          &gt; {fact.label.toLowerCase()}:
                        </dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* ---------- about text: right on the window body, under a divider ---------- */}
              <div className="border-t border-line pt-4 font-sans text-body text-ink">
                {children}
              </div>
            </div>
          </div>
        </div>
      </Window>
    </div>
  );
}
