"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
 * Window manager for the retro-OS desktop: one set of rules for every window on the site
 * (projects, explorer, and later About me and the chat). A window can open (the Win98 outline
 * flies out of whatever was clicked), close (the outline flies back), come to the front, and
 * has its own address: `/#<id>` opens it straight away. Each layout (desktop stage, mobile
 * dialog) runs its own manager and decides only where the windows sit.
 */

export type Phase = "closed" | "opening" | "open" | "closing";
type Entry = { phase: Phase; z: number };

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Something that can take focus back: the clicked button or link around the element
 * (a folder icon), or inside it (a wrapper around a button).
 */
const focusTarget = (el: HTMLElement | null | undefined) =>
  el?.closest<HTMLElement>("button, a") ?? el?.querySelector<HTMLElement>("button, a") ?? null;

/** The element is on screen (not inside a hidden layout). */
const isShown = (el: HTMLElement | null | undefined): el is HTMLElement =>
  !!el && el.isConnected && el.getClientRects().length > 0;

export type WindowManager<Id extends string> = ReturnType<typeof useWindowManager<Id>>;

export function useWindowManager<Id extends string>({
  ids,
  scale = 1,
  media,
}: {
  /** Every window this layout can open; also the addresses it answers to (`/#<id>`). */
  ids: readonly Id[];
  /** Layout scale (the desktop stage is scaled to the browser width). */
  scale?: number;
  /** Media query for when this layout is the visible one; only then it follows the address. */
  media?: string;
}) {
  const [wins, setWins] = useState<Partial<Record<Id, Entry>>>({});
  const zTop = useRef(10);
  /** What each window flew out of: the outline starts there and focus goes back there. */
  const origins = useRef<Partial<Record<Id, HTMLElement | null>>>({});
  /** Each window's wrapper: the outline is drawn inside it. */
  const hosts = useRef<Partial<Record<Id, HTMLDivElement | null>>>({});
  const pendingFocus = useRef<HTMLElement | null>(null);

  const phase = (id: Id): Phase => wins[id]?.phase ?? "closed";
  const isOpen = (id: Id) => phase(id) !== "closed";
  /** Stacking order of an open window (higher is in front). */
  const zIndex = (id: Id) => wins[id]?.z;
  /** Open windows, back to front. */
  const openIds = ids.filter((id) => isOpen(id)).sort((a, b) => (wins[a]?.z ?? 0) - (wins[b]?.z ?? 0));
  const top = openIds.at(-1) ?? null;

  const isActive = () => !media || window.matchMedia(media).matches;
  const writeHash = (id: Id | null) => {
    if (!isActive()) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", id ? `#${id}` : pathname + search);
  };

  const open = (id: Id, origin?: HTMLElement | null) => {
    origins.current[id] = origin ?? null;
    zTop.current += 1;
    const z = zTop.current;
    const instant = !isShown(origin) || prefersReducedMotion();
    setWins((prev) => {
      const cur = prev[id];
      if (cur && cur.phase !== "closing") return { ...prev, [id]: { ...cur, z } };
      return { ...prev, [id]: { phase: instant ? "open" : "opening", z } };
    });
    writeHash(id);
  };

  const finishClose = (id: Id) => {
    pendingFocus.current = focusTarget(origins.current[id]);
    setWins((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    const rest = openIds.filter((other) => other !== id);
    writeHash(rest.at(-1) ?? null);
  };

  const close = (id: Id) => {
    const p = phase(id);
    if (p === "closed" || p === "closing") return;
    if (!isShown(origins.current[id]) || prefersReducedMotion()) finishClose(id);
    else setWins((prev) => ({ ...prev, [id]: { ...prev[id]!, phase: "closing" } }));
  };

  /** Closes the window on top (Esc, a tap on the dimmed screen). */
  const closeTop = () => {
    if (top) close(top);
  };

  const front = (id: Id) => {
    if (!isOpen(id) || id === top) return;
    zTop.current += 1;
    const z = zTop.current;
    setWins((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id]!, z } } : prev));
  };

  /** The outline has landed: the window appears, or it's gone. */
  const done = (id: Id) => {
    const p = phase(id);
    if (p === "opening") setWins((prev) => ({ ...prev, [id]: { ...prev[id]!, phase: "open" } }));
    else if (p === "closing") finishClose(id);
  };

  /** Returns focus to where the last closed window came from. Call after the layout updated. */
  const flushFocus = () => {
    const el = pendingFocus.current;
    pendingFocus.current = null;
    el?.focus({ preventScroll: true });
  };

  // The outline's start and end, in the wrapper's own (unscaled) coordinates.
  useLayoutEffect(() => {
    for (const id of ids) {
      const p = wins[id]?.phase;
      if (p !== "opening" && p !== "closing") continue;
      const host = hosts.current[id];
      const origin = origins.current[id];
      if (!host || !isShown(origin)) continue;
      const h = host.getBoundingClientRect();
      const o = origin.getBoundingClientRect();
      const vars: Record<string, number> = {
        "--from-x": (o.left - h.left) / scale,
        "--from-y": (o.top - h.top) / scale,
        "--from-w": o.width / scale,
        "--from-h": o.height / scale,
        "--to-x": 0,
        "--to-y": 0,
        "--to-w": h.width / scale,
        "--to-h": h.height / scale,
      };
      for (const [name, value] of Object.entries(vars)) host.style.setProperty(name, `${value}px`);
    }
  }, [wins, scale, ids]);

  // Addresses: `/#<id>` opens that window on load and when the address changes.
  const openRef = useRef(open);
  useLayoutEffect(() => {
    openRef.current = open;
  });
  useEffect(() => {
    const fromHash = () => {
      if (!isActive()) return;
      const id = decodeURIComponent(window.location.hash.slice(1)) as Id;
      if (ids.includes(id)) openRef.current(id);
    };
    const frame = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    // Crossing the breakpoint (rotating a tablet, resizing the browser): the layout that
    // hides drops its windows, so a modal can't stay open out of sight; the one that shows
    // picks the open window up from the address.
    const mq = media ? window.matchMedia(media) : null;
    const onLayoutChange = (e: MediaQueryListEvent) => {
      if (e.matches) fromHash();
      else setWins({});
    };
    mq?.addEventListener("change", onLayoutChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
      mq?.removeEventListener("change", onLayoutChange);
    };
    // ids and media are fixed per layout
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Ref callback for a window's wrapper. */
  const hostRef = (id: Id) => (el: HTMLDivElement | null) => {
    hosts.current[id] = el;
  };

  return { phase, isOpen, zIndex, openIds, top, open, close, closeTop, front, done, flushFocus, hostRef };
}

/** Win98 "exploding rectangle": an outline between the --from-* and --to-* boxes of its wrapper. */
function ZoomRect({ reverse, onDone }: { reverse: boolean; onDone: () => void }) {
  return (
    <div
      aria-hidden="true"
      onAnimationEnd={onDone}
      style={{ zIndex: 1000 }}
      className={`pointer-events-none visible absolute border-3 border-t-12 border-accent ${
        reverse ? "animate-window-close" : "animate-window-open"
      }`}
    />
  );
}

/**
 * A window's wrapper: hidden while its outline flies, shown once it has landed.
 * Position and size come from the layout (`className`, `style`).
 */
export function ManagedWindow<Id extends string>({
  wm,
  id,
  className = "",
  style,
  inert,
  label,
  onPointerDown,
  onFocus,
  children,
}: {
  wm: WindowManager<Id>;
  id: Id;
  className?: string;
  style?: CSSProperties;
  inert?: boolean;
  /** Accessible name of the window (its title). */
  label?: string;
  onPointerDown?: () => void;
  onFocus?: () => void;
  children: ReactNode;
}) {
  const p = wm.phase(id);
  if (p === "closed") return null;
  const moving = p === "opening" || p === "closing";
  return (
    <div
      ref={wm.hostRef(id)}
      role="group"
      aria-label={label}
      className={`${className} ${moving ? "invisible" : ""}`}
      style={style}
      inert={inert}
      onPointerDown={onPointerDown}
      onFocus={onFocus}
    >
      {moving && <ZoomRect key={p} reverse={p === "closing"} onDone={() => wm.done(id)} />}
      {children}
    </div>
  );
}
