"use client";

import { useState, type PointerEvent } from "react";

export type Place = { left: number; top: number };

/**
 * Dragging windows around the desktop stage, Win98 style: grab a window by its titlebar
 * (`[data-window-titlebar]` in Window and Terminal) and move it. The buttons in the titlebar
 * (minimize, close) keep working — a press on them never starts a drag.
 *
 * Positions are in stage units (the 1440×1024 desktop), so the pointer's movement is divided by
 * the stage scale. A window can't leave the stage sideways or above its top edge, and its titlebar
 * always stays on the stage (`keep` px from the bottom), so it can be grabbed again.
 * Moved windows remember their place until the page reloads.
 */
export function useDraggable<Id extends string>({
  scale,
  stage,
  keep,
}: {
  /** Stage scale (the desktop is scaled to the browser width). */
  scale: number;
  /** Stage size, in stage units. */
  stage: { width: number; height: number };
  /** How much of a window's top must stay on the stage at the bottom edge (its titlebar). */
  keep: number;
}) {
  const [moved, setMoved] = useState<Partial<Record<Id, Place>>>({});
  /** Windows in the order they were last grabbed or clicked (the last one is in front). */
  const [order, setOrder] = useState<Id[]>([]);

  /**
   * Stacking for the desktop's own windows (info.exe, cmd.exe, Error): 1 for an untouched window
   * (above the desktop's sparkles and title), higher for the ones clicked last. Never above 10,
   * so About me, chat.exe and the projects (z 11+ from the window manager) stay on top.
   */
  const layer = (id: Id) => Math.min(order.indexOf(id) + 2, 10);

  /** Where a window sits: where it was dragged to, or its place on the old layout. */
  const place = (id: Id, home: Place): Place => {
    const p = moved[id] ?? home;
    return { left: p.left, top: p.top };
  };

  /** pointerdown handler for a window's wrapper: starts a drag when the titlebar is grabbed. */
  const onPointerDown = (id: Id, home: Place) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    // Any click on a window brings it forward, like in Windows; only the titlebar drags it.
    setOrder((o) => (o.at(-1) === id ? o : [...o.filter((other) => other !== id), id]));
    const target = e.target as HTMLElement;
    if (!target.closest("[data-window-titlebar]") || target.closest("button, a")) return;
    const host = e.currentTarget;
    const start = place(id, home);
    const { clientX: x0, clientY: y0, pointerId } = e;
    // offsetWidth is the layout width: stage units, not affected by the stage's scale.
    const maxLeft = Math.max(stage.width - host.offsetWidth, 0);
    const maxTop = stage.height - keep;
    e.preventDefault(); // no text selection while dragging
    host.setPointerCapture(pointerId);

    const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
    const move = (ev: globalThis.PointerEvent) => {
      const left = clamp(start.left + (ev.clientX - x0) / scale, maxLeft);
      const top = clamp(start.top + (ev.clientY - y0) / scale, maxTop);
      setMoved((m) => ({ ...m, [id]: { left, top } }));
    };
    const end = () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", end);
      host.removeEventListener("pointercancel", end);
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", end);
    host.addEventListener("pointercancel", end);
  };

  return { place, layer, onPointerDown };
}
