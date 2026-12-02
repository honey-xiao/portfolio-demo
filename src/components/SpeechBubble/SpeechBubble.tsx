import type { CSSProperties, ReactNode } from "react";

export type SpeechBubbleProps = {
  /** Текст репліки (у `chat` — будь-який вміст: текст, список, посилання). */
  children: ReactNode;
  /**
   * Розкладка: `fixed` — хмаринка заданого розміру (`cols` × `rows`) з хвостиком униз-праворуч,
   * як в info.exe; `chat` — репліка в переписці: розмір за вмістом, хвостик ліворуч унизу,
   * до того, хто говорить. @default "fixed"
   */
  layout?: "fixed" | "chat";
  /** Ширина тіла в піксель-арт пікселях (лише `fixed`). @default 39 */
  cols?: number;
  /** Висота тіла в піксель-арт пікселях, хвостик звисає ще на 3 (лише `fixed`). @default 12 */
  rows?: number;
  /** Стовпчик, з якого починається хвостик, рахуючи зліва (лише `fixed`). @default 34 */
  tail?: number;
  /** Розмір одного піксель-арт пікселя на екрані, px. @default 11 у `fixed`, 3 у `chat` */
  pixel?: number;
};

type Px = [x: number, y: number, width: number, fill: "line" | "art"];

/**
 * Піксельна хмаринка з репліками: ступінчасті кути, контур `accent`, заливка `line`.
 * Текст усередині — справжній, не картинка.
 */
export function SpeechBubble({ layout = "fixed", ...props }: SpeechBubbleProps) {
  return layout === "chat" ? <ChatBubble {...props} /> : <FixedBubble {...props} />;
}

/** `fixed`: the whole bubble is drawn as one pixel picture of a set size. */
function FixedBubble({
  children,
  cols: W = 39,
  rows: H = 12,
  tail: t = 34,
  pixel: P = 11,
}: Omit<SpeechBubbleProps, "layout">) {
  const px: Px[] = [];
  const row = (y: number, x0: number, x1: number, fill: Px[3]) => {
    if (x1 >= x0) px.push([x0, y, x1 - x0 + 1, fill]);
  };

  row(0, 2, W - 3, "art");
  row(1, 1, 1, "art");
  row(1, 2, W - 3, "line");
  row(1, W - 2, W - 2, "art");
  for (let y = 2; y <= H - 3; y++) {
    row(y, 0, 0, "art");
    row(y, 1, W - 2, "line");
    row(y, W - 1, W - 1, "art");
  }
  row(H - 2, 1, 1, "art");
  row(H - 2, 2, W - 3, "line");
  row(H - 2, W - 2, W - 2, "art");
  // bottom edge with the tail opening in it
  row(H - 1, 2, t - 1, "art");
  row(H - 1, t, t + 1, "line");
  row(H - 1, t + 2, W - 3, "art");
  // tail, leaning down-right
  row(H, t - 1, t - 1, "art");
  row(H, t, t + 1, "line");
  row(H, t + 2, t + 2, "art");
  row(H + 1, t, t, "art");
  row(H + 1, t + 1, t + 1, "line");
  row(H + 1, t + 2, t + 2, "art");
  row(H + 2, t + 1, t + 2, "art");

  return (
    <div className="relative" style={{ width: W * P, height: (H + 3) * P }}>
      <svg
        className="absolute inset-0"
        viewBox={`0 0 ${W} ${H + 3}`}
        width={W * P}
        height={(H + 3) * P}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {px.map(([x, y, w, fill]) => (
          <rect
            key={`${x}-${y}-${fill}`}
            x={x}
            y={y}
            width={w}
            height={1}
            className={fill === "art" ? "fill-accent" : "fill-line"}
          />
        ))}
      </svg>
      {/* text area: 3 px in from the sides, 2 from the top, clear of the bottom edge and tail */}
      <p
        className="absolute flex items-center font-sans text-body text-ink"
        style={{ left: 3 * P, top: 2 * P, right: 3 * P, bottom: 5 * P }}
      >
        {children}
      </p>
    </div>
  );
}

/*
 * `chat`: the same stepped outline, but built from edge strips so it stretches with the text.
 * In pixels (P): edges 1 thick, corners cut by one step, tail of 3 columns sticking out to the
 * left near the bottom (the same tail as in `fixed`, turned to face the speaker).
 */
function ChatBubble({ children, pixel: P = 3 }: Omit<SpeechBubbleProps, "layout">) {
  const art = "absolute bg-accent";
  const fill = "absolute bg-line";
  // [left, top, right, bottom, width, height] in pixels; undefined = not set.
  type Box = Partial<Record<"left" | "top" | "right" | "bottom" | "width" | "height", number>>;
  const at = (b: Box) =>
    Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v * P])) as CSSProperties;

  // Tail rows counted up from the bottom edge (row 0 = bottom edge): opening at rows 3 and 4.
  const tail: [Box, string][] = [
    // body fill under the inside of the bubble and the opening in the left edge
    [{ left: 1, top: 1, right: 1, bottom: 1 }, fill],
    [{ left: 0, bottom: 3, width: 1, height: 2 }, fill],
    // outline: top, bottom, right edge, left edge above and below the opening
    [{ left: 2, right: 2, top: 0, height: 1 }, art],
    [{ left: 2, right: 2, bottom: 0, height: 1 }, art],
    [{ right: 0, top: 2, bottom: 2, width: 1 }, art],
    [{ left: 0, top: 2, bottom: 5, width: 1 }, art],
    [{ left: 0, bottom: 2, width: 1, height: 1 }, art],
    // stepped corners
    [{ left: 1, top: 1, width: 1, height: 1 }, art],
    [{ right: 1, top: 1, width: 1, height: 1 }, art],
    [{ left: 1, bottom: 1, width: 1, height: 1 }, art],
    [{ right: 1, bottom: 1, width: 1, height: 1 }, art],
    // tail, leaning down-left
    [{ left: -1, bottom: 5, width: 1, height: 1 }, art],
    [{ left: -1, bottom: 3, width: 1, height: 2 }, fill],
    [{ left: -1, bottom: 2, width: 1, height: 1 }, art],
    [{ left: -2, bottom: 4, width: 1, height: 1 }, art],
    [{ left: -2, bottom: 3, width: 1, height: 1 }, fill],
    [{ left: -2, bottom: 2, width: 1, height: 1 }, art],
    [{ left: -3, bottom: 2, width: 1, height: 2 }, art],
  ];

  return (
    <div className="relative px-3 py-2" style={{ marginLeft: 3 * P }}>
      <span aria-hidden="true">
        {tail.map(([box, cls], i) => (
          <span key={i} className={cls} style={at(box)} />
        ))}
      </span>
      <div className="relative font-sans text-body text-ink">{children}</div>
    </div>
  );
}
