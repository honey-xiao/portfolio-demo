import cloud from "@/assets/about/cloud.svg";
import sparkleBig from "@/assets/hero/sparkle-big.svg";
import sparkleBottom from "@/assets/hero/sparkle-bottom.svg";
import sparkleTop from "@/assets/hero/sparkle-top.svg";

/*
 * The background of the inner pages (About me, My projects): pixel clouds (like in hello.exe's screen), sparkles (like by «Portfolio»
 * on the home page) and dots, scattered at random but the same on every visit (a fixed seed, so
 * the server and the browser draw the same). One colour — the surface token — as CSS masks.
 */
type Speck = { src: string; w: number; h: number; x: number; y: number };

/** A small seeded random (mulberry32): the same "chaos" every time. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Jittered grid: one piece per cell, at a random spot in it, so the page is covered evenly. */
function scatter(
  rand: () => number,
  cols: number,
  rows: number,
  art: { src: string; width: number; height: number }[],
  size: [number, number],
): Speck[] {
  const out: Speck[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = art[Math.floor(rand() * art.length)];
      const w = Math.round(size[0] + rand() * (size[1] - size[0]));
      out.push({
        src: a.src,
        w,
        h: Math.round((w * a.height) / a.width),
        x: ((c + 0.1 + rand() * 0.8) / cols) * 100,
        y: ((r + 0.1 + rand() * 0.8) / rows) * 100,
      });
    }
  }
  return out;
}

const DOT = { src: "", width: 1, height: 1 };
const SPECKS: Speck[] = (() => {
  const rand = seeded(7);
  return [
    ...scatter(rand, 3, 4, [cloud], [64, 112]),
    ...scatter(rand, 4, 4, [sparkleBig, sparkleTop, sparkleBottom], [20, 40]),
    ...scatter(rand, 7, 6, [DOT], [4, 8]),
  ];
})();

/** The background layer: behind everything, not clickable, hidden from screen readers. */
export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPECKS.map((p, i) => (
        <span
          key={i}
          className="absolute bg-surface"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.w,
            height: p.src ? p.h : p.w,
            ...(p.src && {
              maskImage: `url("${p.src}")`,
              maskSize: "contain",
              maskRepeat: "no-repeat",
            }),
          }}
        />
      ))}
    </div>
  );
}
