/*
 * Case studies from the admin (Keystatic, src/content/work). Server only: it reads files.
 * Visitors get published cases only: drafts are dropped here, so they can't show up in a list,
 * an address or a link. With the preview on (src/lib/preview.ts) drafts come through as well.
 */

import { readdirSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createReader } from "@keystatic/core/reader";
import { createGitHubReader } from "@keystatic/core/reader/github";
import imageSize from "image-size";
import { cacheLife } from "next/cache";
import { cache } from "react";
import config from "../../keystatic.config";
import { COMING_SOON, type CaseCard } from "./caseCard";
import { getPreview, type Preview } from "./preview";

const fileReader = createReader(process.cwd(), config);
const CONTENT = path.join(process.cwd(), "src/content/work");
const PUBLIC_IMAGES = path.join(process.cwd(), "public/images/work");

export type Case = CaseCard & { heading: string; href: string; ogImage?: string };
export type Picture = { src: string; width: number; height: number };
export type FindPicture = (src: string) => Promise<Picture>;

type GitHubPreview = Extract<Preview, { state: "github" }>;

/** One reader per version, so a page asks GitHub for the list of files only once. */
const githubReader = cache((repo: GitHubPreview["repo"], ref: string, token: string) =>
  createGitHubReader(config, { repo, ref, token }),
);

const readerFor = (preview: Preview) =>
  preview.state === "github"
    ? githubReader(preview.repo, preview.commit, preview.token)
    : fileReader;

/** In the preview a picture saved a minute ago isn't on the site yet: take it from GitHub. */
const pictureAddress = (src: string, preview: Preview) =>
  preview.state === "github"
    ? `https://raw.githubusercontent.com/${preview.repo}/${preview.commit}/public${src}`
    : src;

const isOn = (preview: Preview) => preview.state === "github" || preview.state === "local";

async function readCases(preview: Preview): Promise<Case[]> {
  const entries = await readerFor(preview).collections.work.all();
  return entries
    .filter(({ entry }) => !entry.draft || isOn(preview))
    .sort((a, b) => a.entry.order - b.entry.order || a.slug.localeCompare(b.slug))
    .map(({ slug, entry }) => ({
      slug,
      windowName: entry.windowName,
      heading: entry.title,
      meta: `${entry.role} · ${entry.year}`,
      tags: [...entry.tags],
      description: entry.summary,
      cover: entry.cover
        ? { src: pictureAddress(entry.cover, preview), alt: entry.coverAlt }
        : undefined,
      kind: entry.tags.some((tag) => tag.toLowerCase() === "mobile") ? "mobile" : "web",
      href: `/work/${slug}`,
      ogImage: entry.ogImage ?? undefined,
    }));
}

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

async function readPublished(version: string) {
  "use cache";
  cacheLife("max");
  void version; // only a part of the cache key
  return readCases({ state: "off" });
}

/** What every visitor sees, whoever asks: for building the pages in advance. */
export const getPublishedCases = () => readPublished(contentVersion());

/** Cases for this request, in the order set in the admin: published ones; drafts too in the preview. */
export async function getCases() {
  const preview = await getPreview();
  return isOn(preview) ? readCases(preview) : getPublishedCases();
}

/** One case; an unknown address (and a draft without the preview) gives undefined. */
export const getCase = async (slug: string) => (await getCases()).find((c) => c.slug === slug);

/** Cards for the home desktop: the cases, then the projects still without a page (/work has only cases). */
export async function getCards(): Promise<CaseCard[]> {
  const cases = await getCases();
  const ready = new Set(cases.map((c) => c.slug));
  return [...cases, ...COMING_SOON.filter((c) => !ready.has(c.slug))];
}

/** The case text as Markdoc's tree. Call it only for a case getCase() has found. */
export async function getCaseText(slug: string, preview: Preview) {
  const entry = await readerFor(preview).collections.work.read(slug);
  return entry ? (await entry.content()).node : null;
}

/** A picture from the text with its real size, so the page keeps its place while it loads. */
export const findPicture =
  (preview: Preview): FindPicture =>
  async (src) => {
    const address = pictureAddress(src, preview);
    const file =
      address === src
        ? await readFile(path.join(PUBLIC_IMAGES, path.posix.relative("/images/work", src)))
        : new Uint8Array(await (await fetch(address)).arrayBuffer());
    const { width, height } = imageSize(file);
    return { src: address, width, height };
  };
