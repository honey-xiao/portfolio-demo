import Image from "next/image";
import type { ReactNode } from "react";
import computer from "@/assets/hero/computer.svg";
import computerMobile from "@/assets/hero/computer-mobile.svg";
import { Button } from "@/components/Button/Button";
import { Window } from "@/components/Window/Window";

export type ProjectKind = "web" | "mobile";

export type ProjectWindowProps = {
  /** Назва файлу проєкту в заголовку: LorryDesk.exe, Folio.app, VSL.app. */
  title: string;
  /** Шлях під заголовком: тип продукту і що це, напр. `mobile > book discussion app`. */
  path: string;
  /** Опис проєкту: що за продукт і моя роль, 1–2 речення. */
  description: ReactNode;
  /** Піксельна іконка: `web` — монітор, `mobile` — телефон. @default "web" */
  kind?: ProjectKind;
  /**
   * Куди ведуть кнопки «View» і «Wanna see» (сторінка кейса). Без адреси кнопки недоступні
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

/**
 * Картка кейса у вигляді вікна ретро-ОС: назва, шлях, іконка, опис і дві кнопки.
 * Наведення — суцільна рамка `accent`, фокус усередині картки — пунктирна рамка `accent`.
 */
export function ProjectWindow({
  title,
  path,
  description,
  kind = "web",
  href,
  onClose,
  onMinimize,
  closeOnly,
}: ProjectWindowProps) {
  return (
    <Window title={title} titleAs="h2" onClose={onClose} onMinimize={onMinimize} closeOnly={closeOnly}>
      <p className="px-3 font-mono text-caption text-ink">{path}</p>
      <div className="flex items-start gap-3 px-3">
        <Image src={icons[kind]} alt="" unoptimized className="shrink-0" />
        <p className="font-sans text-lead text-ink">{description}</p>
      </div>
      <div className="flex justify-end gap-3 px-3">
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
    </Window>
  );
}
