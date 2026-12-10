"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import sparkleBig from "@/assets/hero/sparkle-big.svg";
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

export type TaskbarQuickItem = {
  /** Підпис на «столі» (About me, My projects, Write me). */
  label: string;
  /** Коротший підпис для міні-панелі телефона (About, Projects). @default label */
  shortLabel?: string;
  /** Сторінка, куди веде кнопка (`/about`, `/contact`): тоді це посилання. */
  href?: string;
  /** Дія замість переходу (напр. на «столі» головної — відкрити три кейси). Важливіша за `href`. */
  onSelect?: () => void;
  /** Людина вже на цій сторінці: кнопка вдавлена, з крапкою, `aria-current="page"`. */
  current?: boolean;
  /** Головна дія (Write me): Button `primary`. Одна на панелі. */
  primary?: boolean;
  /**
   * Лише на «столі» (від `xl`): на міні-панелі телефона для кнопки немає місця (п'ять не влазять
   * у 375 px), там цей перехід — у меню «Start». Так кнопка Desktop.
   */
  wideOnly?: boolean;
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
   * Кнопки швидкого переходу (як Quick Launch у Windows 98): сторінки сайту поруч зі «Start».
   * На «столі» — у панелі між бороздками, нижче `xl` — на міні-панелі, що прилипає до низу екрана.
   * Порожній список — лише «Start». Без пропа міні-панелі немає, «Start» лишається у футері.
   */
  quickItems?: TaskbarQuickItem[];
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
          {/* The site's sparkle, like the Windows flag: Start reads as Start, not as one more tab.
              Not on the phone's quick bar: there the groove sets Start apart, and the page buttons
              need the room. */}
          {size === "md" && <Image src={sparkleBig} alt="" unoptimized className="h-4 w-auto" />}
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

/** Win98 groove between taskbar groups: a dark line and a light one, decorative. */
function Groove() {
  return <span aria-hidden="true" className="self-stretch border-x border-r-line border-l-ink-muted" />;
}

/** Page buttons next to Start. `compact`: the phone's quick bar (short labels, equal widths). */
function QuickButtons({ items, compact = false }: { items: TaskbarQuickItem[]; compact?: boolean }) {
  return items.filter((item) => !(compact && item.wideOnly)).map((item) => {
    const label = compact ? (item.shortLabel ?? item.label) : item.label;
    const button = (
      <Button
        size={compact ? "sm" : "md"}
        fullWidth={compact}
        variant={item.primary ? "primary" : "default"}
        current={item.current}
        href={item.onSelect ? undefined : item.href}
        onClick={item.onSelect}
      >
        {label}
      </Button>
    );
    return compact ? (
      // flex-auto: each button grows from its own text width, so the longer labels get more room
      <span key={item.label} className="flex min-w-0 flex-auto">
        {button}
      </span>
    ) : (
      <li key={item.label} className="flex">
        {button}
      </li>
    );
  });
}

/**
 * Панель задач Windows 98 — футер сайту (`<footer id="footer">`).
 * На «столі» (від `xl`) прилипає до низу екрана: зліва «Start» зі значком-зірочкою і меню
 * (вікна сайту й посилання), за бороздкою — кнопки сторінок (`quickItems`: поточна вдавлена
 * з крапкою, «Write me» залита `accent`), за другою бороздкою — кнопки відкритих вікон (натиснута — активне; клік згортає й розгортає), справа
 * простим текстом підкреслені посилання, «© рік ім'я» і годинник.
 * На телефоні й планшеті (нижче `xl`) футер — звичайний, у кінці сторінки, лише з посиланнями,
 * «©» і годинником, а до низу екрана прилипає міні-панель: «Start», бороздка і ті самі кнопки
 * сторінок, завжди під пальцем.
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

        {/* ---------- page buttons (Quick Launch), desktop only: below xl they are on the quick bar ---------- */}
        {quickItems && quickItems.length > 0 && (
          <>
            <span className="flex self-stretch max-xl:hidden">
              <Groove />
            </span>
            <ul aria-label="Pages" className="flex gap-2 max-xl:hidden">
              <QuickButtons items={quickItems} />
            </ul>
          </>
        )}

        {/* ---------- open windows ---------- */}
        {windows.length > 0 && (
          <>
            <Groove />
            <ul aria-label="Open windows" className="flex flex-1 flex-wrap gap-2">
            {windows.map((w) => (
              <li key={w.id}>
                <span ref={windowRef?.(w.id)} className="flex">
                  <Button variant="task" pressed={w.active} onClick={() => onWindowClick?.(w.id)}>
                    {/* a tiny window: accent titlebar over a light body */}
                    <span aria-hidden="true" className="size-4 border border-t-4 border-ink border-t-accent bg-line" />
                    {w.title}
                    {w.minimized && <span className="sr-only"> (minimized)</span>}
                  </Button>
                </span>
              </li>
            ))}
            </ul>
          </>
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
          {quickItems.length > 0 && <Groove />}
          <QuickButtons items={quickItems} compact />
        </nav>
      )}
    </>
  );
}
