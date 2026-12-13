import { notFound } from "next/navigation";

/** This page is always a 404, so there is nothing for Next.js to check for instant loading. */
export const instant = false;

/**
 * Any address the site doesn't have. The site and the admin have separate root layouts, so
 * without this page an unknown address would open a bare 404 without the taskbar.
 */
export default function MissingPage() {
  notFound();
}
