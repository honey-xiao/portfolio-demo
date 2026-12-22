"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, MOTION_OK, useGSAP } from "@/lib/gsap";


const from = { autoAlpha: 0, y: MOTION.rise };
const to = { autoAlpha: 1, y: 0, duration: MOTION.duration, ease: MOTION.ease, clearProps: "transform" };

/**
 * The Win98 «exploding rectangle» for one window: an accent outline the size of the window, laid
 * over it (fixed, so it never moves the page), grows from the window's middle, then the window
 * shows and the outline goes. Only transform and opacity move.
 */
function frameFor(el: HTMLElement, frames: HTMLElement[]) {
  const frame = document.createElement("div");
  frame.setAttribute("aria-hidden", "true");
  // the same outline as the windows' own opening (ZoomRect in windowManager.tsx)
  frame.className = "pointer-events-none invisible fixed border-3 border-t-12 border-accent";
  frame.style.zIndex = "10000";
  document.body.append(frame);
  frames.push(frame);
  // Measured on every step, not once: in the first moment the desktop may still be scaling to the
  // screen's width, and a size taken then would be bigger than the window.
  const fit = () => {
    const r = el.getBoundingClientRect();
    Object.assign(frame.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  };
  return gsap
    .timeline()
    .call(fit)
    .fromTo(
      frame,
      { autoAlpha: 1, scale: 0.1 },
      { scale: 1, duration: MOTION.window, ease: MOTION.windowEase, onUpdate: fit },
    )
    .set(el, { autoAlpha: 1 })
    .set(frame, { autoAlpha: 0 });
}

/** How an element with `data-motion` appears. */
function appear(el: HTMLElement, frames: HTMLElement[]) {
  const tl = gsap.timeline();
  switch (el.dataset.motion) {
    case "window":
      tl.add(frameFor(el, frames));
      break;
    case "type": {
      // The whole heading keeps its place from the first paint: the letters only show up on it, so
      // nothing on the page moves (layout shift, CLS). The cursor sits after the last letter and is
      // pulled back to the one being typed by a transform, which doesn't move the page either.
      const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-char]"));
      if (!chars.length) break;
      const step = Math.min(MOTION.letter, MOTION.typeMax / chars.length);
      const caret = el.querySelector<HTMLElement>("[data-caret], .animate-caret");
      const home = caret?.offsetLeft ?? 0;
      const after = (i: number) => (i < 0 ? chars[0].offsetLeft : chars[i].offsetLeft + chars[i].offsetWidth) - home;
      if (caret) tl.set(caret, { x: after(-1), autoAlpha: 1 });
      chars.forEach((char, i) => {
        tl.set(char, { autoAlpha: 1 }, i * step);
        if (caret) tl.set(caret, { x: after(i) }, i * step);
      });
      if (caret) {
        tl.set(caret, { clearProps: "transform" });
        // The temporary cursor blinks five times and goes away.
        if (caret.hasAttribute("data-caret"))
          tl.to(caret, { autoAlpha: 0, duration: 0.5, ease: "steps(1)", repeat: 9, yoyo: true }).set(caret, { autoAlpha: 0 });
      }
      break;
    }
    case "words":
      tl.to(el.querySelectorAll("[data-word]"), { autoAlpha: 1, duration: 0, stagger: MOTION.word });
      break;
    case "list":
      tl.fromTo(el.children, from, { ...to, stagger: MOTION.item });
      break;
    case "picture":
      // Opens from the top down, like a window being drawn.
      tl.fromTo(
        el,
        { autoAlpha: 1, clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: MOTION.duration, ease: MOTION.ease, clearProps: "clipPath" },
      );
      break;
    default:
      tl.fromTo(el, from, to);
  }
  return tl;
}

/** An element whose layout isn't on screen (the other layout of the page): just show it. */
function showNow(el: HTMLElement) {
  gsap.set(el, { autoAlpha: 1 });
  // only what is there: GSAP warns about an empty list
  const chars = el.querySelectorAll("[data-char]");
  if (chars.length) gsap.set(chars, { autoAlpha: 1 });
  const words = el.querySelectorAll("[data-word]");
  if (words.length) gsap.set(words, { autoAlpha: 1 });
  if (el.dataset.motion === "list" && el.children.length) gsap.set(el.children, { autoAlpha: 1 });
}

/**
 * Рух сторінки: обгортає вміст `<main>`. Усе з `data-motion` усередині зʼявляється піксельними
 * кроками (значення — `MOTION` у `src/lib/gsap.ts`):
 * - що видно одразу — перший екран: по черзі, у порядку `data-order` (секунди від початку),
 *   увесь вихід до 1,5 с;
 * - що нижче — коли заходить в екран, один раз.
 * Види (`data-motion`): `window` (відкривається рамкою Win98 — так зʼявляються вікна), `rise` (підʼїжджає знизу), `type` (друкується по літерах, TypedText: місце
 *   під заголовок зайняте з першого кадру, курсор їде за літерами через transform — сторінка не
 *   зсувається, CLS 0),
 * `words` (по словах, Words), `list` (дочірні елементи по черзі), `picture` (розкривається згори вниз).
 * Без руху (системне «зменшити рух») нічого не ховається: CSS ховає елементи лише тоді, коли рух
 * дозволено і працює JavaScript (`globals.css`).
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const root = scope.current!;
        /** The outlines live on <body>: taken away when the page goes. */
        const frames: HTMLElement[] = [];
        const intro = gsap.timeline();
        let last = -MOTION.stagger;
        for (const el of gsap.utils.toArray<HTMLElement>("[data-motion]", root)) {
          // Inside an element that is still waiting: it comes along with its parent's turn.
          if (el.getClientRects().length === 0) {
            showNow(el);
            continue;
          }
          if (el.getBoundingClientRect().top < window.innerHeight) {
            const at = el.dataset.order ? Number(el.dataset.order) : Math.min(last + MOTION.stagger, MOTION.introLast);
            last = Math.max(last, at);
            intro.add(appear(el, frames), at);
          } else {
            gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", once: true } }).add(appear(el, frames));
          }
        }
        return () => frames.forEach((frame) => frame.remove());
      });
    },
    { scope },
  );

  return (
    <div ref={scope} data-motion-scope="" className="contents">
      {children}
    </div>
  );
}
