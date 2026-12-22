import Image, { type StaticImageData } from "next/image";
import type { Ref } from "react";

export type DesktopIconProps = {
  /** Підпис під іконкою (назва проєкту). */
  label: string;
  /** Піксельна іконка папки (імпорт з `src/assets`). */
  icon: StaticImageData;
  /** Ширина іконки на екрані, px. Висота пропорційна. @default 71 */
  iconWidth?: number;
  /**
   * Колір іконки. `art` — як намальовано (кольорові папки на «столі»). `ink` — картинка стає
   * формою (CSS-маска) і зафарбовується токеном `ink`, як підпис: для світлих одноколірних іконок,
   * що на фоні `canvas` майже не видно (напр. комп'ютер «Desktop»: контраст 7,36 : 1 замість 1,2 : 1).
   * @default "art"
   */
  tone?: "art" | "ink";
  /** Дія по кліку: відкрити вікно проєкту. */
  onClick?: () => void;
  /**
   * Чи відкрите вікно цього проєкту (`aria-expanded` для екранних читачів). Без значення атрибута
   * немає — так для іконки, що просто веде на іншу сторінку (напр. «Desktop» на «Контактах»).
   */
  expanded?: boolean;
  /** Посилання на картинку іконки, щоб вікно «вилітало» з неї. */
  iconRef?: Ref<HTMLImageElement>;
};

/** Іконка-папка на «робочому столі» info.exe: картинка і підпис, натискання відкриває проєкт. */
export function DesktopIcon({
  label,
  icon,
  iconWidth = 71,
  tone = "art",
  onClick,
  expanded,
  iconRef,
}: DesktopIconProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className="group flex flex-col items-center gap-2 font-sans text-body whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent"
    >
      {tone === "ink" ? (
        // The picture is only a shape (mask); the colour is the ink token.
        <span
          aria-hidden="true"
          className="block bg-ink motion-safe:group-hover:-translate-y-2"
          style={{
            width: iconWidth,
            height: (iconWidth * icon.height) / icon.width,
            maskImage: `url("${icon.src}")`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center",
          }}
        />
      ) : (
        <Image
          ref={iconRef}
          src={icon}
          alt=""
          unoptimized
          width={iconWidth}
          height={(iconWidth * icon.height) / icon.width}
          // hops up on hover, unless the visitor asked for less motion
          className="motion-safe:group-hover:-translate-y-2"
        />
      )}
      <span>{label}</span>
    </button>
  );
}
