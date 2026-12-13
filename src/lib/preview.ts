/*
 * Preview of drafts, only for whoever signs in to the admin. The preview icon next to Save
 * opens /api/preview/start, which turns on Next.js Draft Mode in that browser; from then on the site
 * reads the cases straight from GitHub (drafts and the latest saves), not from the last build.
 * Everyone else keeps getting the built pages.
 */

import { cookies, draftMode } from "next/headers";
import { cache } from "react";
import config from "../../keystatic.config";

/** Keystatic puts the person's GitHub sign-in here after «Log in with GitHub». */
const TOKEN_COOKIE = "keystatic-gh-access-token";

const { storage } = config;
/** "owner/name" of the repository; null when the admin saves to this computer's files. */
export const REPO = storage.kind === "github" ? (storage.repo as `${string}/${string}`) : null;

const github = (path: string, token: string) =>
  fetch(`https://api.github.com/repos/${REPO}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });

const getToken = async () => (await cookies()).get(TOKEN_COOKIE)?.value;

/**
 * May this person turn the preview on? Those who can save in the admin: the same GitHub sign-in
 * with write access to the repository. With local files — only under `npm run dev`.
 */
export async function canPreview() {
  if (!REPO) return process.env.NODE_ENV === "development";
  const token = await getToken();
  if (!token) return false;
  const res = await github("", token);
  return res.ok && (await res.json()).permissions?.push === true;
}

export type Preview =
  | { state: "off" }
  /** The preview is on, but the sign-in has run out (it lasts 8 hours): only published cases. */
  | { state: "expired" }
  | { state: "local" }
  /** `commit` — the latest save in main; text and pictures are read from this very version. */
  | { state: "github"; repo: `${string}/${string}`; commit: string; token: string };

/** What this request should show. Asked once per request. */
export const getPreview = cache(async (): Promise<Preview> => {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return { state: "off" };
  if (!REPO) return { state: "local" };
  const token = await getToken();
  if (!token) return { state: "expired" };
  const res = await github("/commits/main", token);
  if (!res.ok) return { state: "expired" };
  return { state: "github", repo: REPO, commit: (await res.json()).sha, token };
});
