"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, MOTION_OK, useGSAP } from "@/lib/gsap";


const from = { autoAlpha: 0, y: MOTION.rise };
const to = { autoAlpha: 1, y: 0, duration: MOTION.duration, ease: MOTION.ease, clearProps: "transform" };

/** How an element with `data-motion` appears. */
function appear(el: HTMLElement) {
  const tl = gsap.timeline();
  switch (el.dataset.motion) {
    case "type": {
      // Letters come one by one; the cursor runs ahead of them.
      const chars = el.querySelectorAll("[data-char]");
      const step = Math.min(MOTION.letter, MOTION.typeMax / Math.max(chars.length, 1));
      const caret = el.querySelector("[data-caret]");
      if (caret) tl.set(caret, { autoAlpha: 1 });
      // One line: the letters take their place as they come, the cursor runs ahead.
      // Several lines (`data-wrap`): the place is kept from the start, the letters show up on it.
      if (el.hasAttribute("data-wrap")) tl.to(chars, { autoAlpha: 1, duration: 0, stagger: step });
      else tl.to(chars, { display: "inline", duration: 0, stagger: step });
      // The temporary cursor blinks five times and goes away.
      if (caret) tl.to(caret, { autoAlpha: 0, duration: 0.5, ease: "steps(1)", repeat: 9, yoyo: true }).set(caret, { autoAlpha: 0 });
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
  if (chars.length) gsap.set(chars, { display: "inline", autoAlpha: 1 });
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
 * Види (`data-motion`): `rise` (підʼїжджає знизу), `type` (друкується по літерах, TypedText;
 *   заголовок у кілька рядків — з `data-wrap`, щоб текст під ним не зсувався),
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
            intro.add(appear(el), at);
          } else {
            gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", once: true } }).add(appear(el));
          }
        }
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
