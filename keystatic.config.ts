import { collection, config, fields } from "@keystatic/core";

/*
 * Keystatic — the admin at /keystatic. Each case study is one entry of the «Work» collection:
 *   text and fields → src/content/work/<slug>/index.mdoc
 *   pictures        → public/images/work/<slug>/ (Keystatic adds the <slug> folder by itself)
 *
 * Where the admin saves:
 *   the live site   → GitHub: a commit straight to main, then Vercel publishes the site
 *   `npm run dev`   → the files on this computer, no sign-in
 *   `npm run dev` with NEXT_PUBLIC_KEYSTATIC_GITHUB=1 → GitHub too (needed once, to create the
 *                     GitHub App from the admin's setup screen)
 */

const useGitHub =
  process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB === "1";

const IMAGES = {
  directory: "public/images/work",
  publicPath: "/images/work/",
};

/** Pictures inside the text keep their own name: lower case, hyphens instead of spaces. */
const cleanFilename = (name: string) => name.trim().toLowerCase().replace(/[\s_]+/g, "-");

export default config({
  storage: useGitHub
    ? { kind: "github", repo: "honey-xiao/portfolio-demo" }
    : { kind: "local" },
  locale: "en-US",
  ui: {
    brand: { name: "Alisa's portfolio" },
  },
  collections: {
    work: collection({
      label: "Work",
      path: "src/content/work/*/",
      slugField: "title",
      entryLayout: "content",
      format: { contentField: "content" },
      columns: ["order", "draft"],
      // The preview icon next to Save: the case on the site, drafts too (src/lib/preview.ts).
      previewUrl: "/api/preview/start?slug={slug}",
      schema: {
        title: fields.slug({
          name: {
            label: "Title",
            description:
              "What you did, not only the product name: «A book club app that keeps up with every reader».",
            validation: { isRequired: true },
          },
          slug: {
            label: "Page address",
            description:
              "The end of the link: /work/folio. Only small Latin letters, digits and hyphens. Type it yourself.",
            // No automatic address: from Cyrillic titles it comes out wrong.
            generate: () => "",
            validation: {
              length: { min: 1 },
              pattern: {
                regex: /^[a-z0-9]+(-[a-z0-9]+)*$/,
                message: "Use only small Latin letters, digits and hyphens, like book-club-app",
              },
            },
          },
        }),
        windowName: fields.text({
          label: "Window name",
          description: "The name in the window's title bar, like a file: Folio.app, LorryDesk.exe.",
          validation: { isRequired: true },
        }),
        role: fields.text({
          label: "Role",
          description: "What you were on this project: UI/UX Designer.",
          validation: { isRequired: true },
        }),
        year: fields.integer({
          label: "Year",
          description: "When it was made. The field shows 2,026 with a comma, but saves 2026.",
          validation: { isRequired: true, min: 2000, max: 2100 },
        }),
        tags: fields.array(fields.text({ label: "Tag", validation: { isRequired: true } }), {
          label: "Tags",
          description: "1–3 short labels, one per row: Mobile, UX Research.",
          itemLabel: (props) => props.value || "New tag",
        }),
        summary: fields.text({
          label: "Short description",
          description: "One or two short sentences for the card, Google and link previews.",
          validation: { isRequired: true, length: { max: 200 } },
        }),
        cover: fields.image({
          label: "Cover image",
          description: "The picture on the card: WebP, 1600×1200 (4:3). Without it the card shows a pixel icon.",
          ...IMAGES,
        }),
        coverAlt: fields.text({
          label: "Cover description (alt text)",
          description:
            "What is in the picture, in one sentence: «Folio app on a phone next to four book covers». Screen readers read it out loud.",
        }),
        ogImage: fields.image({
          label: "Link preview image (OG)",
          description: "Shown in Telegram, Slack and LinkedIn: JPG or PNG, 1200×630.",
          ...IMAGES,
        }),
        order: fields.integer({
          label: "Order on the site",
          description: "1 is first, 2 is second. Don't give two cases the same number.",
          validation: { isRequired: true, min: 1 },
        }),
        draft: fields.checkbox({
          label: "Draft (hide from the site)",
          description: "Hidden on the site, but the file is still visible in the public GitHub repository.",
          defaultValue: false,
        }),
        content: fields.markdoc({
          label: "Case text",
          description: "Headings, text and pictures in any order.",
          options: {
            // The page already has its h1 (the title), so the text starts from h2.
            heading: [2, 3],
            image: { ...IMAGES, transformFilename: cleanFilename },
          },
        }),
      },
    }),
  },
});
