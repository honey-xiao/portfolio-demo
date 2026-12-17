import type { Metadata } from "next";
import { ViewTransition } from "react";
import { PreviewBar } from "@/components/sections/PreviewBar";
import { SiteFrame } from "@/components/sections/SiteFooter";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-canvas font-sans text-body text-ink">
        <PreviewBar />
        {/* Every page: its own <main>, then the shared footer (the taskbar). */}
        {/* The page crossfades into the next one (globals.css); the taskbar stays put. */}
        <SiteFrame>
          <ViewTransition>{children}</ViewTransition>
        </SiteFrame>
      </body>
    </html>
  );
}
