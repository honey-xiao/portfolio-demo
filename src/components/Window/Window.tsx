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
  /** Рівень заголовка: `h2` для вікон-карток, `p` для декоративних. @default "p" */
  titleAs?: "h2" | "p";
};

const frame: Record<WindowSize, string> = {
  md: "gap-3 p-3",
  lg: "gap-4 p-4",
};
const titlebar: Record<WindowSize, string> = {
  md: "px-3",
  lg: "px-4 py-2",
};
const controlSize: Record<WindowSize, string> = {
  md: "size-6",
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
  "rounded-card hover:outline-2 hover:outline-offset-2 hover:outline-solid hover:outline-accent " +
  "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-dashed focus-within:outline-accent";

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

/**
 * Кнопки керування вікном: згорнути, розгорнути (декоративні) і закрити.
 * Хрестик — справжня кнопка: наведення світлішає (`line`), натискання інвертує фаску
 * і зсуває хрестик на піксель, фокус — пунктир `on-accent`.
 */
function WindowControls({
  onClose,
  closeLabel,
  size,
}: {
  onClose?: () => void;
  closeLabel: string;
  size: WindowSize;
}) {
  const box = `${face} ${controlSize[size]}`;
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span aria-hidden="true" className={box}>
        <Glyph kind="min" />
      </span>
      <span aria-hidden="true" className={box}>
        <Glyph kind="max" />
      </span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className={`group ${box} hover:bg-line active:shadow-bevel-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-on-accent`}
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
  titleAs: Title = "p",
}: WindowProps) {
  return (
    <div className={windowStates}>
      <div
        className={`flex flex-col rounded-card border border-line bg-surface drop-shadow-window ${frame[size]}`}
      >
        <div className={`flex items-center justify-between gap-3 bg-accent text-on-accent ${titlebar[size]}`}>
          <Title className="font-pixel text-heading whitespace-nowrap">{title}</Title>
          <WindowControls onClose={onClose} closeLabel={closeLabel ?? `Close ${title}`} size={size} />
        </div>
        {children}
      </div>
    </div>
  );
}
