import Link from "next/link";
import type { ReactNode } from "react";

export type WindowSize = "md" | "lg";

export type WindowProps = {
  /** Назва у смузі заголовка (info.exe, VSL.app, Error). */
  title: string;
  /** Вміст вікна під смугою заголовка. */
  children: ReactNode;
  /**
   * Розмір рамки. `md` — вікна проєктів і помилок (відступи 3, кнопки керування 6),
   * `lg` — велике вікно info.exe (відступи 4, вища смуга заголовка, кнопки керування 8).
   * @default "md"
   */
  size?: WindowSize;
  /** Якщо задано, хрестик стає справжньою кнопкою «Закрити». */
  onClose?: () => void;
  /** Підпис кнопки закриття для екранних читачів. @default "Close {title}" */
  closeLabel?: string;
  /**
   * Якщо задано, «_» стає справжньою кнопкою «Згорнути» (вікно ховається в панель задач).
   * Без нього «_» декоративна.
   */
  onMinimize?: () => void;
  /** Підпис кнопки згортання для екранних читачів. @default "Minimize {title}" */
  minimizeLabel?: string;
  /**
   * Адреса повної сторінки цього вікна (напр. `/contact`): «□» стає посиланням «Розгорнути» —
   * відкриває вікно на всю сторінку. Без неї «□» декоративна.
   */
  maximizeHref?: string;
  /** Підпис «□» для екранних читачів. @default "Open {title} as a full page" */
  maximizeLabel?: string;
  /**
   * Лише хрестик, без «_» і «□» — діалогове вікно, як повідомлення про помилку в Windows 98
   * (так зроблено ErrorWindow). `"phone"` — так лише на телефоні (вужче 768px), де довгій назві
   * потрібне місце; ширше «_» і «□» є.
   * @default false
   */
  closeOnly?: boolean | "phone";
  /** Рівень заголовка: `h2` для вікон-карток, `p` для декоративних. @default "p" */
  titleAs?: "h2" | "p";
};

const frame: Record<WindowSize, string> = {
  md: "gap-3 p-3",
  lg: "gap-4 p-4",
};
const titlebar: Record<WindowSize, string> = {
  // Below xl the controls are big (size-8): the bar gets air above and below them, like lg.
  md: "px-3 max-xl:py-2",
  // On a phone a long name (LorryDesk.exe) needs the room: narrower sides.
  lg: "px-3 py-2 md:px-4",
};
/** Below xl (phones, tablets) every window gets the big controls: easier to hit with a finger. */
const controlSize: Record<WindowSize, string> = {
  md: "size-8 xl:size-6",
  lg: "size-8",
};

/** Pixel glyphs on a 22×22 grid: minimize, maximize, close. */
const glyphs = {
  min: "M4 18H18",
  max: "M4.5 5H17.5M4.5 6H17.5M4 18H18V4H4V18Z",
  close: "M4 4L18 18M18 4L4 18",
} as const;

/**
 * States shared by every window on the site (Window and the cmd.exe Terminal):
 * hover — solid `accent` frame, focus inside (Tab to a button or field) — dashed `accent` frame.
 */
export const windowStates =
  // The outline is always there, transparent: on hover its colour comes in smoothly (200 ms);
  // with focus inside it is dashed and there at once.
  "rounded-card outline-2 outline-offset-2 outline-solid outline-transparent transition-colors duration-200 " +
  "hover:outline-accent " +
  "focus-within:outline-dashed focus-within:outline-accent focus-within:transition-none";

/** Win98 control face: the same bevel as Button, drawn with tokens. */
const face = "flex rounded-control bg-canvas shadow-bevel";

function Glyph({ kind, pressable = false }: { kind: keyof typeof glyphs; pressable?: boolean }) {
  return (
    <svg
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      className={`size-full stroke-accent ${pressable ? "group-active:translate-x-px group-active:translate-y-px" : ""}`}
    >
      <path d={glyphs[kind]} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

/** A real control button: hover lightens (`line`), press inverts the bevel, focus — dashed `on-accent`. */
const pressable =
  "group hover:bg-line active:shadow-bevel-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-on-accent " +
  // Below xl the tap area reaches 8px past the button (32 → 48px), like a phone's touch target.
  "max-xl:relative max-xl:after:absolute max-xl:after:-inset-2";

/**
 * Кнопки керування вікном: згорнути, розгорнути (декоративна) і закрити.
 * «_» і хрестик стають справжніми кнопками, коли є `onMinimize` / `onClose`: наведення
 * світлішає (`line`), натискання інвертує фаску і зсуває значок на піксель, фокус — пунктир `on-accent`.
 */
function WindowControls({
  onClose,
  closeLabel,
  onMinimize,
  minimizeLabel,
  maximizeHref,
  maximizeLabel,
  closeOnly,
  size,
}: {
  onClose?: () => void;
  closeLabel: string;
  onMinimize?: () => void;
  minimizeLabel: string;
  maximizeHref?: string;
  maximizeLabel: string;
  closeOnly: boolean | "phone";
  size: WindowSize;
}) {
  const box = `${face} ${controlSize[size]}`;
  /** «_» and «□»: gone on a phone when asked. */
  const extra = closeOnly === "phone" ? `${box} max-md:hidden` : box;
  const onlyClose = closeOnly === true;
  return (
    <div className="flex shrink-0 items-center gap-2">
      {onlyClose ? null : onMinimize ? (
        <button type="button" onClick={onMinimize} aria-label={minimizeLabel} className={`${extra} ${pressable}`}>
          <Glyph kind="min" pressable />
        </button>
      ) : (
        <span aria-hidden="true" className={extra}>
          <Glyph kind="min" />
        </span>
      )}
      {onlyClose ? null : maximizeHref ? (
        <Link href={maximizeHref} aria-label={maximizeLabel} className={`${extra} ${pressable}`}>
          <Glyph kind="max" pressable />
        </Link>
      ) : (
        <span aria-hidden="true" className={extra}>
          <Glyph kind="max" />
        </span>
      )}
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className={`${box} ${pressable}`}
        >
          <Glyph kind="close" pressable />
        </button>
      ) : (
        <span aria-hidden="true" className={box}>
          <Glyph kind="close" />
        </span>
      )}
    </div>
  );
}

/**
 * Вікно ретро-ОС у стилі Windows 98: рожеве тіло `surface`, світла рамка `line`,
 * смуга заголовка `accent` з піксельною назвою і кнопками керування.
 * Стани однакові для всіх вікон сайту: наведення — суцільна рамка `accent`,
 * фокус усередині — пунктирна рамка `accent`.
 */
export function Window({
  title,
  children,
  size = "md",
  onClose,
  closeLabel,
  onMinimize,
  minimizeLabel,
  maximizeHref,
  maximizeLabel,
  closeOnly = false,
  titleAs: Title = "p",
}: WindowProps) {
  return (
    <div className={windowStates}>
      <div
        className={`flex flex-col rounded-card border border-line bg-surface drop-shadow-window ${frame[size]}`}
      >
        <div
          data-window-titlebar=""
          className={`flex items-center justify-between gap-2 bg-accent md:gap-3 text-on-accent ${titlebar[size]}`}
        >
          <Title className="min-w-0 truncate font-pixel text-heading">{title}</Title>
          <WindowControls
            onClose={onClose}
            closeLabel={closeLabel ?? `Close ${title}`}
            onMinimize={onMinimize}
            minimizeLabel={minimizeLabel ?? `Minimize ${title}`}
            maximizeHref={maximizeHref}
            maximizeLabel={maximizeLabel ?? `Open ${title} as a full page`}
            closeOnly={closeOnly}
            size={size}
          />
        </div>
        {children}
      </div>
    </div>
  );
}
