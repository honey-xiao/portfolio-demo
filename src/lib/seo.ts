import type { Metadata } from "next";
import { OWNER } from "./site";

/** The site's address: link previews (Telegram, Slack, LinkedIn) need full links to pictures. */
export const SITE_URL = "https://portfolio-demo-gilt-three.vercel.app";

export const HOME_TITLE = "Alisa (Xiao) — UI/UX Designer";
export const HOME_DESCRIPTION =
  "UI/UX designer from Bratislava: websites and mobile apps that are pretty, easy to use and a little bit spooky.";

/** Title, description and link preview of a page, so none of them can go out of step. */
export function pageMetadata({
  path,
  title,
  description,
  image,
  type = "website",
}: {
  /** The page's address, from `/`. */
  path: string;
  title: string;
  description: string;
  /** Link preview picture, 1200×630. */
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const images = image ? [{ url: image, width: 1200, height: 630 }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, title, description, siteName: OWNER, locale: "en_US", images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images },
  };
}
