import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Admin — Alisa's portfolio",
  robots: { index: false, follow: false },
};

/** The admin is drawn per request, never at build time: Keystatic reads the address in the browser. */
async function AtRequestTime({ children }: { children: ReactNode }) {
  await connection();
  return children;
}

/**
 * Root layout of the admin only (/keystatic): full screen, without the site's styles, background
 * and taskbar. The site has its own root layout in src/app/(site)/layout.tsx.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense>
          <AtRequestTime>{children}</AtRequestTime>
        </Suspense>
      </body>
    </html>
  );
}
