/*
 * Case studies from the admin (Keystatic, src/content/work). Server only: it reads files.
 * Drafts never leave this file, so they can't show up in a list, an address or a link.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import imageSize from "image-size";
import { cacheLife } from "next/cache";
import config from "../../keystatic.config";
import { COMING_SOON, type CaseCard } from "./caseCard";

const reader = createReader(process.cwd(), config);
const CONTENT = path.join(process.cwd(), "src/content/work");
const PUBLIC_IMAGES = path.join(process.cwd(), "public/images/work");

export type Case = CaseCard & { heading: string; href: string; ogImage?: string };

/**
 * A key for the cache. Under `npm run dev` it changes with every save, so the page shows what was
 * just saved in the admin; on the live site the files only change with a new deploy.
 */
export function contentVersion() {
  if (process.env.NODE_ENV !== "development") return "build";
  return readdirSync(CONTENT, { recursive: true, encoding: "utf8" })
    .map((file) => `${file}:${statSync(path.join(CONTENT, file)).mtimeMs}`)
    .join("|");
}

async function readCases(version: string): Promise<Case[]> {
  "use cache";
  cacheLife("max");
  void version; // only a part of the cache key
  const entries = await reader.collections.work.all();
  return entries
    .filter(({ entry }) => !entry.draft)
    .sort((a, b) => a.entry.order - b.entry.order || a.slug.localeCompare(b.slug))
    .map(({ slug, entry }) => ({
      slug,
      windowName: entry.windowName,
      heading: entry.title,
      meta: `${entry.role} · ${entry.year}`,
      tags: [...entry.tags],
      description: entry.summary,
      cover: entry.cover ? { src: entry.cover, alt: entry.coverAlt } : undefined,
      kind: entry.tags.some((tag) => tag.toLowerCase() === "mobile") ? "mobile" : "web",
      href: `/work/${slug}`,
      ogImage: entry.ogImage ?? undefined,
    }));
}

/** Published cases, in the order set in the admin. */
export const getCases = () => readCases(contentVersion());

/** One published case; a draft or an unknown address gives undefined. */
export const getCase = async (slug: string) => (await getCases()).find((c) => c.slug === slug);

/** Cards for the home page and /work: published cases, then the projects still without a page. */
export async function getCards(): Promise<CaseCard[]> {
  const cases = await getCases();
  const published = new Set(cases.map((c) => c.slug));
  return [...cases, ...COMING_SOON.filter((c) => !published.has(c.slug))];
}

/** The case text as Markdoc's tree. Call it only for a case getCase() has found. */
export async function getCaseText(slug: string) {
  const entry = await reader.collections.work.read(slug);
  return entry ? (await entry.content()).node : null;
}

/** Real size of a picture from public/images/work, so the page keeps its place while it loads. */
export function pictureSize(src: string) {
  const file = path.join(PUBLIC_IMAGES, path.posix.relative("/images/work", src));
  const { width, height } = imageSize(readFileSync(file));
  return { width, height };
}
