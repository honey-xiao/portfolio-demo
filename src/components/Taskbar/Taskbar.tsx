"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";

export type TaskbarWindow = {
  /** id вікна (його ж адреса `/#<id>`). */
  id: string;
  /** Підпис кнопки: коротка назва вікна. */
  title: string;
  /** Вікно згорнуте в панель. */
  minimized: boolean;
  /** Вікно попереду всіх (кнопка натиснута). */
  active: boolean;
};

export type TaskbarStartItem = {
  /** Пункт меню Start. */
  label: string;
  /** Що зробити: відкрити вікно, показати проєкти. Меню після цього закривається. */
  onSelect: () => void;
};

export type TaskbarLink = {
  /** Назва посилання в треї й у меню Start (LinkedIn, Behance, Email). */
  label: string;
  /** Адреса: профіль або `mailto:`. */
  href: string;
};

export type TaskbarProps = {
  /** Пункти меню Start: відкрити вікна сайту. */
  startItems: TaskbarStartItem[];
  /**
   * Кнопки міні-панелі для телефону й планшета (нижче `xl`): коротка навігація поруч зі «Start»
   * (About, Projects, Write me). Порожній список — міні-панель лише зі «Start» (сторінка «Контакти»).
   * Без пропа міні-панелі немає, «Start» лишається у футері.
   */
  quickItems?: TaskbarStartItem[];
  /** Посилання в треї (і внизу меню Start): соцмережі й пошта. */
  links: TaskbarLink[];
  /** Ім'я в рядку «© рік ім'я». */
  owner: string;
  /** Рік у рядку «©». @default поточний рік (з годинника браузера) */
  year?: number;
  /** Кнопки відкритих вікон (на «столі»). Без них середина панелі порожня. */
  windows?: TaskbarWindow[];
  /** Клік по кнопці вікна: розгорнути згорнуте, згорнути активне, інше — підняти нагору. */
  onWindowClick?: (id: string) => void;
  /** Ref-обгортки кнопки вікна: туди «летить» вікно, коли згортається. */
  windowRef?: (id: string) => (el: HTMLElement | null) => void;
};

/**
 * The current time, read only in the browser after mount: the page is prerendered, so a date
 * read during render would freeze at build time (and Next.js refuses it).
 */
function useNow(every: number) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, every);
    return () => window.clearInterval(timer);
  }, [every]);
  return now;
}

/** Live clock for the tray. */
function Clock() {
  const now = useNow(15_000);
  if (!now) return null;
  return (
    <time dateTime={now.toISOString()} className="font-mono text-caption text-ink">
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}

/** «© year owner»: the year comes from the prop, or from the browser's clock after mount. */
function Copyright({ owner, year }: { owner: string; year?: number }) {
  const now = useNow(60 * 60_000);
  const shown = year ?? now?.getFullYear();
  return (
    <p className="font-mono text-caption text-ink">
      ©{shown ? ` ${shown}` : ""} {owner}
    </p>
  );
}

const trayLink =
  "font-mono text-caption text-ink underline underline-offset-2 hover:decoration-2 " +
  // Below xl the tap area grows 16px up and down (≈47px tall), the text stays small.
  "max-xl:relative max-xl:after:absolute max-xl:after:inset-x-0 max-xl:after:-inset-y-4 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent";

/** «Start» and its Win98 menu (the site's windows, then the links). Opens upwards. */
function StartMenu({
  startItems,
  links,
  size = "md",
}: {
  startItems: TaskbarStartItem[];
  links: TaskbarLink[];
  size?: "sm" | "md";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const startRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // The menu closes on Esc (focus back to Start) and on a click anywhere outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      startRef.current?.querySelector("button")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !startRef.current?.contains(target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  return (
    <div className="relative">
      <span ref={startRef} className="flex">
        <Button size={size} expanded={menuOpen} controls={menuId} onClick={() => setMenuOpen((o) => !o)}>
          <span className="font-pixel">Start</span>
        </Button>
      </span>
      {menuOpen && (
        <div
          ref={menuRef}
          id={menuId}
          className="absolute bottom-full left-0 mb-2 flex border border-line bg-surface shadow-bevel"
        >
          {/* The Win98 side stripe of the Start menu. */}
          <span aria-hidden="true" className="w-6 bg-accent" />
          <nav aria-label="Start menu" className="flex flex-col gap-2 p-2">
            <ul className="flex flex-col">
              {startItems.map((item) => (
                <li key={item.label}>
                  <Button
                    variant="menu"
                    onClick={() => {
                      setMenuOpen(false);
                      item.onSelect();
                    }}
                  >
                    {item.label}
                  </Button>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col border-t border-line pt-2">
              {links.map((link) => (
                <li key={link.label}>
                  <Button variant="menu" href={link.href}>
                    {link.label}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}

/**
 * Панель задач Windows 98 — футер сайту (`<footer id="footer">`).
 * На «столі» (від `xl`) прилипає до низу екрана: зліва «Start» з меню (вікна сайту й посилання),
 * посередині кнопки відкритих вікон (натиснута — активне; клік згортає й розгортає), справа
 * простим текстом підкреслені посилання, «© рік ім'я» і годинник.
 * На телефоні й планшеті (нижче `xl`) футер — звичайний, у кінці сторінки, лише з посиланнями,
 * «©» і годинником, а до низу екрана прилипає міні-панель (`quickItems`): «Start» і кнопки
 * швидкого переходу, завжди під пальцем.
 */
export function Taskbar({
  startItems,
  quickItems,
  links,
  owner,
  year,
  windows = [],
  onWindowClick,
  windowRef,
}: TaskbarProps) {
  return (
    <>
      <footer
        id="footer"
        className="relative z-10 flex flex-wrap items-center gap-3 border-t border-line bg-surface p-2 shadow-bevel xl:sticky xl:bottom-0"
      >
        {/* ---------- Start: here on the desktop; below xl it lives on the quick bar ---------- */}
        <div className={quickItems ? "max-xl:hidden" : undefined}>
          <StartMenu startItems={startItems} links={links} />
        </div>

        {/* ---------- open windows ---------- */}
        {windows.length > 0 && (
          <ul aria-label="Open windows" className="flex flex-1 flex-wrap gap-2">
            {windows.map((w) => (
              <li key={w.id}>
                <span ref={windowRef?.(w.id)} className="flex">
                  <Button pressed={w.active} onClick={() => onWindowClick?.(w.id)}>
                    {w.title}
                    {w.minimized && <span className="sr-only"> (minimized)</span>}
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* ---------- right side: links, © and the clock, plain text on the bar ---------- */}
        <div className="flex flex-wrap items-center gap-3 xl:ml-auto">
          <ul aria-label="Links" className="flex gap-3">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} className={trayLink}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="font-mono text-caption text-ink">
            ·
          </span>
          <Copyright owner={owner} year={year} />
          <Clock />
        </div>
      </footer>

      {/* ---------- quick bar (below xl): Start + quick buttons, stuck to the bottom of the screen ---------- */}
      {quickItems && (
        <nav
          aria-label="Quick menu"
          className="sticky bottom-0 z-10 flex items-center gap-2 border-t border-line bg-surface p-2 shadow-bevel xl:hidden"
        >
          <StartMenu startItems={startItems} links={links} size="sm" />
          {quickItems.map((item) => (
            <span key={item.label} className="flex min-w-0 flex-1">
              <Button size="sm" fullWidth onClick={item.onSelect}>
                {item.label}
              </Button>
            </span>
          ))}
        </nav>
      )}
    </>
  );
}
