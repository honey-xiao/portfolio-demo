import type { CSSProperties, ReactNode } from "react";

export type SpeechBubbleProps = {
  /** Текст репліки (у `chat` — будь-який вміст: текст, список, посилання). */
  children: ReactNode;
  /**
   * Розкладка: `fixed` — велика хмаринка заданого розміру (`cols` × `rows`) з хвостиком униз-праворуч;
   * `chat` — тонка рамка, розмір за вмістом, хвостик (`tailSide`) з боку того,
   * хто говорить. @default "fixed"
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
  /**
   * Звідки хвостик (лише `chat`) — з боку того, хто говорить: `left` — мовець ліворуч
   * (Моті в chat.exe), `right` — праворуч (заєць в info.exe на «столі»), `bottom` — під
   * хмаринкою (заєць на телефоні й планшеті). @default "left"
   */
  tailSide?: "left" | "right" | "bottom";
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
 * In pixels (P): edges 1 thick, corners cut by one step, and the tail of `fixed` (3 pixels long)
 * sticking out towards the speaker: from the bottom of the left or right edge, or from the
 * middle of the bottom edge.
 */
function ChatBubble({
  children,
  pixel: P = 3,
  tailSide = "left",
}: Omit<SpeechBubbleProps, "layout">) {
  const art = "absolute bg-accent";
  const fill = "absolute bg-line";
  // Sides in pixels; `cx` = left edge measured from the middle of the bubble.
  type Box = Partial<Record<"left" | "top" | "right" | "bottom" | "width" | "height" | "cx", number>>;
  // Side tails are drawn on the left; for the right side the shape is mirrored.
  const mirror = (k: string) =>
    tailSide === "right" ? (k === "left" ? "right" : k === "right" ? "left" : k) : k;
  const at = ({ cx, ...b }: Box): CSSProperties => ({
    ...Object.fromEntries(Object.entries(b).map(([k, v]) => [mirror(k), v * P])),
    ...(cx === undefined ? {} : { left: `calc(50% + ${cx * P}px)` }),
  });

  const frame: [Box, string][] = [
    // body fill, top edge, stepped corners
    [{ left: 1, top: 1, right: 1, bottom: 1 }, fill],
    [{ left: 2, right: 2, top: 0, height: 1 }, art],
    [{ left: 1, top: 1, width: 1, height: 1 }, art],
    [{ right: 1, top: 1, width: 1, height: 1 }, art],
    [{ left: 1, bottom: 1, width: 1, height: 1 }, art],
    [{ right: 1, bottom: 1, width: 1, height: 1 }, art],
  ];

  const side: [Box, string][] = [
    // bottom and right edges whole; the left edge has an opening at rows 3–4 (row 0 = bottom)
    [{ left: 2, right: 2, bottom: 0, height: 1 }, art],
    [{ right: 0, top: 2, bottom: 2, width: 1 }, art],
    [{ left: 0, top: 2, bottom: 5, width: 1 }, art],
    [{ left: 0, bottom: 3, width: 1, height: 2 }, fill],
    [{ left: 0, bottom: 2, width: 1, height: 1 }, art],
    // tail, leaning down-left
    [{ left: -1, bottom: 5, width: 1, height: 1 }, art],
    [{ left: -1, bottom: 3, width: 1, height: 2 }, fill],
    [{ left: -1, bottom: 2, width: 1, height: 1 }, art],
    [{ left: -2, bottom: 4, width: 1, height: 1 }, art],
    [{ left: -2, bottom: 3, width: 1, height: 1 }, fill],
    [{ left: -2, bottom: 2, width: 1, height: 1 }, art],
    [{ left: -3, bottom: 2, width: 1, height: 2 }, art],
  ];

  const bottom: [Box, string][] = [
    // side edges whole; the bottom edge has an opening of 2 pixels in the middle
    [{ left: 0, top: 2, bottom: 2, width: 1 }, art],
    [{ right: 0, top: 2, bottom: 2, width: 1 }, art],
    [{ left: 2, right: 2, bottom: 0, height: 1 }, art],
    [{ cx: -1, bottom: 0, width: 2, height: 1 }, fill],
    // tail, leaning down-right (exactly the tail of `fixed`)
    [{ cx: -2, bottom: -1, width: 1, height: 1 }, art],
    [{ cx: -1, bottom: -1, width: 2, height: 1 }, fill],
    [{ cx: 1, bottom: -1, width: 1, height: 1 }, art],
    [{ cx: -1, bottom: -2, width: 1, height: 1 }, art],
    [{ cx: 0, bottom: -2, width: 1, height: 1 }, fill],
    [{ cx: 1, bottom: -2, width: 1, height: 1 }, art],
    [{ cx: 0, bottom: -3, width: 2, height: 1 }, art],
  ];

  const room: CSSProperties =
    tailSide === "bottom"
      ? { marginBottom: 3 * P }
      : tailSide === "right"
        ? { marginRight: 3 * P }
        : { marginLeft: 3 * P };

  return (
    <div className="relative px-3 py-2" style={room}>
      <span aria-hidden="true">
        {[...frame, ...(tailSide === "bottom" ? bottom : side)].map(([box, cls], i) => (
          <span key={i} className={cls} style={at(box)} />
        ))}
      </span>
      <div className="relative font-sans text-body text-ink">{children}</div>
    </div>
  );
}
