/**
 * Pixel "!" in a round badge, 9×9 art pixels. Painted with the text colour (`currentColor`),
 * so next to an error it is `danger`. Decorative: the error text says it in words.
 */
const ROWS = [
  "..XXXXX..",
  ".XXXXXXX.",
  "XXXX.XXXX",
  "XXXX.XXXX",
  "XXXX.XXXX",
  "XXXXXXXXX",
  "XXXX.XXXX",
  ".XXXXXXX.",
  "..XXXXX..",
];

export function ErrorIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      className="size-4 shrink-0 fill-current"
    >
      {ROWS.flatMap((row, y) =>
        [...row].map((cell, x) => (cell === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)),
      )}
    </svg>
  );
}
