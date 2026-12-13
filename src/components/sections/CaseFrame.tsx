"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { siteQuickItems, usePageTaskbar } from "@/components/sections/SiteFooter";
import { Window } from "@/components/Window/Window";

/**
 * The case page's window: its × goes back to the list of projects. The text inside comes ready
 * from the server.
 */
export function CaseFrame({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  usePageTaskbar({
    startItems: [
      { label: "Desktop", onSelect: () => router.push("/") },
      { label: "About me", onSelect: () => router.push("/about") },
      { label: "My projects", onSelect: () => router.push("/work") },
      { label: "Write me", onSelect: () => router.push("/contact") },
    ],
    quickItems: siteQuickItems(null),
  });
  return (
    <Window
      title={title}
      size="lg"
      closeOnly="phone"
      onClose={() => router.push("/work")}
      closeLabel={`Close ${title} and go to all projects`}
    >
      {children}
    </Window>
  );
}
