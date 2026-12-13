/*
 * What a case study's card needs. Plain data, so both the server (src/lib/cases.ts) and the
 * client components (Hero, /work, Storybook) can use it.
 */

export type ProjectKind = "web" | "mobile";

export type CaseCard = {
  /** End of the address: /work/<slug>. Also the window's id on the desktop: `project-<slug>`. */
  slug: string;
  /** Name in the window's title bar: Folio.app. */
  windowName: string;
  /** The case's title; a project without a page yet has none. */
  heading?: string;
  /** The small line: role and year, or what kind of product it is. */
  meta: string;
  tags: string[];
  description: string;
  cover?: { src: string; alt: string };
  /** Pixel icon shown when there is no cover. */
  kind: ProjectKind;
  /** The case page; without it the buttons say the page is coming soon. */
  href?: string;
};

/**
 * Projects whose case study isn't written yet: windows on the home desktop only. Once the admin has a published case with the same
 * address (slug), that case takes the place of the line here.
 */
export const COMING_SOON: CaseCard[] = [
  {
    slug: "lorrydesk",
    windowName: "LorryDesk.exe",
    meta: "web > logistics platform",
    tags: [],
    kind: "web",
    description:
      "My first big project: a web platform for a logistics business. So many screens. Client project, in progress.",
  },
  {
    slug: "vsl",
    windowName: "VSL.app",
    meta: "mobile > audiobook app for a publisher",
    tags: [],
    kind: "mobile",
    description:
      "Audiobook app for Old Lion Publishing House: five simple steps from “ooh, this one” to listening or reading. Partnership project.",
  },
];
