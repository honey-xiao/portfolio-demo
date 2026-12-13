import type { Metadata } from "next";
import { SiteFrame } from "@/components/sections/SiteFooter";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Alisa (Xiao) — UI/UX Designer",
  description:
    "UI/UX designer from Bratislava: websites and mobile apps that are pretty, easy to use and a little bit spooky.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-canvas font-sans text-body text-ink">
        {/* Every page: its own <main>, then the shared footer (the taskbar). */}
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
