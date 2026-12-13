import type { Metadata } from "next";
import { OWNER } from "./site";

/** The site's address: link previews (Telegram, Slack, LinkedIn) need full links to pictures. */
export const SITE_URL = "https://portfolio-demo-gilt-three.vercel.app";

export const HOME_TITLE = "Alisa (Xiao) — UI/UX Designer";
export const HOME_DESCRIPTION =
  "UI/UX designer from Bratislava: websites and mobile apps that are pretty, easy to use and a little bit spooky.";

/** Link preview picture of every page without its own (public/og-default.jpg). */
const SITE_IMAGE = "/og-default.jpg";

/** Title, description and link preview of a page, so none of them can go out of step. */
export function pageMetadata({
  path,
  title,
  description,
  image = SITE_IMAGE,
  type = "website",
}: {
  /** The page's address, from `/`. */
  path: string;
  title: string;
  description: string;
  /** Link preview picture, 1200×630; without it — the site's own. */
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const images = [{ url: image, width: 1200, height: 630 }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, title, description, siteName: OWNER, locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
