"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  Suspense,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { Taskbar, type TaskbarProps, type TaskbarQuickItem } from "@/components/Taskbar/Taskbar";
import { LINKS, OWNER } from "@/lib/site";

/** What a page tells the shared footer: its Start menu, quick bar and open windows. */
export type PageTaskbar = Pick<
  TaskbarProps,
  "startItems" | "quickItems" | "windows" | "onWindowClick" | "windowRef"
>;

/**
 * The page buttons next to Start, the same on every page (Quick Launch): Desktop (home), About me, My projects,
 * Write me (the one primary button). `current` marks the page you are on; `actions` replace a
 * link with an action on the page (the home desktop opens its cases, Contacts focuses the form).
 * `null` — a page without its own button (the 404).
 */
export function siteQuickItems(
  current: "home" | "about" | "contact" | null,
  actions: { projects?: () => void; writeMe?: () => void } = {},
): TaskbarQuickItem[] {
  return [
    // On the phone's quick bar five buttons don't fit: there Desktop is in the Start menu.
    { label: "Desktop", href: "/", current: current === "home", wideOnly: true },
    { label: "About me", shortLabel: "About", href: "/about", current: current === "about" },
    { label: "My projects", shortLabel: "Projects", href: "/#projects", onSelect: actions.projects },
    {
      label: "Write me",
      href: "/contact",
      onSelect: actions.writeMe,
      current: current === "contact",
      primary: true,
    },
  ];
}

const SetPageTaskbar = createContext<((page: PageTaskbar | null) => void) | null>(null);

/**
 * The page's part of the footer. Call it on every render: the footer then shows this page's
 * Start menu, quick bar and window buttons. Without SiteFrame around (Storybook) it does nothing.
 */
export function usePageTaskbar(page: PageTaskbar) {
  const set = useContext(SetPageTaskbar);
  // Every render: window buttons follow the page's windows.
  useLayoutEffect(() => set?.(page));
  // Leaving the page: the footer falls back to its own items until the next page speaks.
  useLayoutEffect(() => () => set?.(null), [set]);
}

const PAGES = { "/": "home", "/about": "about", "/contact": "contact" } as const;

/**
 * Before the page speaks (the server's HTML, the first paint) the footer shows the same items
 * the page will give it, so nothing jumps: the same page buttons everywhere, the current one marked.
 */
function useFallback(pathname: string | null): PageTaskbar {
  const router = useRouter();
  const go = (href: string) => () => router.push(href);
  const startItems = [
    ...(pathname === "/" ? [] : [{ label: "Desktop", onSelect: go("/") }]),
    { label: "About me", onSelect: go("/about") },
    { label: "My projects", onSelect: go("/#projects") },
    { label: "Write me", onSelect: go("/contact") },
  ];
  return {
    startItems,
    quickItems: siteQuickItems(PAGES[pathname as keyof typeof PAGES] ?? null),
  };
}

function FooterTaskbar({ page, pathname }: { page: PageTaskbar | null; pathname: string | null }) {
  const fallback = useFallback(pathname);
  const bar = page ?? fallback;
  return (
    <Taskbar
      startItems={bar.startItems}
      quickItems={bar.quickItems}
      links={LINKS}
      owner={OWNER}
      windows={bar.windows}
      onWindowClick={bar.onWindowClick}
      windowRef={bar.windowRef}
    />
  );
}

/** The taskbar that knows the address, so it can mark the current page. */
function CurrentPageTaskbar({ page }: { page: PageTaskbar | null }) {
  return <FooterTaskbar page={page} pathname={usePathname()} />;
}

/**
 * Shared frame of every page (src/app/(site)/layout.tsx): the page, then the footer — the Win98
 * taskbar (Taskbar). Links and the owner's name are the same everywhere (src/lib/site.ts);
 * each page adds its own Start items and windows through usePageTaskbar.
 */
export function SiteFrame({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<PageTaskbar | null>(null);
  return (
    <SetPageTaskbar.Provider value={setPage}>
      {children}
      {/* An address unknown at build time (the 404, a new case): the same bar, only without
          the current page marked. Without this Suspense the build of such pages fails. */}
      <Suspense fallback={<FooterTaskbar page={page} pathname={null} />}>
        <CurrentPageTaskbar page={page} />
      </Suspense>
    </SetPageTaskbar.Provider>
  );
}
