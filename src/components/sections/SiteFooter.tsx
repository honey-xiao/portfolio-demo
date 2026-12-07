"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { Taskbar, type TaskbarProps } from "@/components/Taskbar/Taskbar";
import { LINKS, OWNER } from "@/lib/site";

/** What a page tells the shared footer: its Start menu, quick bar and open windows. */
export type PageTaskbar = Pick<
  TaskbarProps,
  "startItems" | "quickItems" | "windows" | "onWindowClick" | "windowRef"
>;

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

/**
 * Before the page speaks (the server's HTML, the first paint) the footer shows the same items
 * the page will give it, so nothing jumps: the home page has the quick bar with About,
 * Projects and Write me, the other pages only «Start».
 */
function useFallback(): PageTaskbar {
  const router = useRouter();
  const pathname = usePathname();
  const go = (href: string) => () => router.push(href);
  const startItems = [
    { label: "About me", onSelect: go("/about") },
    { label: "My projects", onSelect: go("/#projects") },
    { label: "Write me", onSelect: go("/contact") },
  ];
  return {
    startItems,
    quickItems:
      pathname === "/"
        ? [
            { label: "About", onSelect: go("/about") },
            { label: "Projects", onSelect: go("/#projects") },
            { label: "Write me", onSelect: go("/contact") },
          ]
        : [],
  };
}

/**
 * Shared frame of every page (src/app/layout.tsx): the page, then the footer — the Win98
 * taskbar (Taskbar). Links and the owner's name are the same everywhere (src/lib/site.ts);
 * each page adds its own Start items and windows through usePageTaskbar.
 */
export function SiteFrame({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<PageTaskbar | null>(null);
  const fallback = useFallback();
  const bar = page ?? fallback;
  return (
    <SetPageTaskbar.Provider value={setPage}>
      {children}
      <Taskbar
        startItems={bar.startItems}
        quickItems={bar.quickItems}
        links={LINKS}
        owner={OWNER}
        windows={bar.windows}
        onWindowClick={bar.onWindowClick}
        windowRef={bar.windowRef}
      />
    </SetPageTaskbar.Provider>
  );
}
