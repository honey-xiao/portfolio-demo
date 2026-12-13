import Image from "next/image";
import type { ReactNode } from "react";
import computer from "@/assets/hero/computer.svg";
import computerMobile from "@/assets/hero/computer-mobile.svg";
import { Button } from "@/components/Button/Button";
import { Window } from "@/components/Window/Window";
import type { ProjectKind } from "@/lib/caseCard";

export type ProjectWindowProps = {
  /** Назва файлу проєкту в заголовку вікна: LorryDesk.exe, Folio.app, VSL.app. */
  title: string;
  /** Назва кейса («що зроблено»). Без неї картка починається з рядка `meta`. */
  heading?: string;
  /** Дрібний рядок: роль і рік (`UI/UX Designer · 2026`) або тип продукту (`web > logistics platform`). */
  meta: string;
  /** Теги кейса: 1–3 короткі підписи. */
  tags?: string[];
  /** Опис проєкту, 1–2 речення. */
  description: ReactNode;
  /** Обкладинка: адреса картинки (пропорція `aspect-cover`) і її опис. Без неї — піксельна іконка `kind`. */
  cover?: { src: string; alt: string };
  /** Піксельна іконка на місці обкладинки, коли її немає: `web` — монітор, `mobile` — телефон. @default "web" */
  kind?: ProjectKind;
  /**
   * Сторінка кейса: туди ведуть «View», «Wanna see» і «□» у заголовку. Без адреси кнопки недоступні
   * (`aria-disabled`) з поясненням, що сторінка кейса ще готується, — а не посилання в нікуди.
   */
  href?: string;
  /** Закрити вікно (хрестик у заголовку). Без нього хрестик декоративний. */
  onClose?: () => void;
  /** Згорнути вікно в панель задач («_» у заголовку). Без нього «_» декоративна. */
  onMinimize?: () => void;
  /** Лише хрестик у заголовку, без «_» і «□» (на телефоні й планшеті, де вікна не згортаються). */
  closeOnly?: boolean;
};

const icons = { web: computer, mobile: computerMobile };

/** Why the buttons are unavailable while the case study page isn't there yet. */
const SOON = "The case study page is coming soon.";

/** How wide the cover is on screen, for the browser to pick the right file: full width on phones. */
const COVER_SIZES = "(min-width: 768px) 340px, 100vw";

/** Теги кейса: рамка `ink`, дрібний моноширинний підпис. Не кнопки. */
export function ProjectTags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="border border-ink px-2 font-mono text-caption text-ink">
          {tag}
        </li>
      ))}
    </ul>
  );
}

/**
 * Картка кейса у вигляді вікна ретро-ОС: обкладинка ліворуч, праворуч назва, роль і рік, теги,
 * опис і дві кнопки. Розкладка — за шириною самого вікна: вужче 448px (телефон) обкладинка над
 * текстом. Наведення — суцільна рамка `accent`, фокус усередині картки — пунктирна рамка `accent`.
 */
export function ProjectWindow({
  title,
  heading,
  meta,
  tags = [],
  description,
  cover,
  kind = "web",
  href,
  onClose,
  onMinimize,
  closeOnly,
}: ProjectWindowProps) {
  return (
    <Window
      title={title}
      titleAs="h2"
      onClose={onClose}
      onMinimize={onMinimize}
      maximizeHref={href}
      closeOnly={closeOnly}
    >
      <div className="@container">
        <div className="grid gap-4 @md:grid-cols-5">
          {/* A screen: the cover, or the pixel icon while there is none. */}
          <div className="relative flex aspect-cover flex-col items-center justify-center gap-3 self-start overflow-hidden border border-ink bg-accent @md:col-span-2">
            {cover ? (
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                sizes={COVER_SIZES}
                draggable={false}
                className="object-cover"
              />
            ) : (
              <>
                <Image src={icons[kind]} alt="" unoptimized draggable={false} className="h-1/3 w-auto" />
                {!href && <p className="font-mono text-caption text-on-accent">coming soon</p>}
              </>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-3 @md:col-span-3">
            <div className="flex flex-col gap-2">
              {heading && <h3 className="font-sans text-lead text-ink">{heading}</h3>}
              <p className="font-mono text-caption text-ink">{meta}</p>
            </div>
            <ProjectTags tags={tags} />
            <p className="font-sans text-body text-ink">{description}</p>
            <div className="mt-auto flex flex-wrap justify-end gap-3">
              {href ? (
                <>
                  <Button href={href}>View</Button>
                  <Button href={href}>Wanna see</Button>
                </>
              ) : (
                <>
                  <Button disabled disabledReason={SOON}>
                    View
                  </Button>
                  <Button disabled disabledReason={SOON}>
                    Wanna see
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Window>
  );
}
