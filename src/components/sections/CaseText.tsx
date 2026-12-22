import Markdoc, { Tag, type Config, type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import Image from "next/image";
import React, { type ReactNode } from "react";
import { TypedChildren } from "@/components/motion/TypedText";
import type { FindPicture } from "@/lib/cases";

/*
 * The case text from the admin (Markdoc) in the site's styles. Text keeps a comfortable line
 * length in the middle of the sheet; pictures take its whole width.
 */

const column = "mx-auto w-full max-w-2xl";

/** A paragraph that is only a picture becomes the picture itself, not a narrow paragraph around it. */
const paragraph: Config["nodes"] = {
  paragraph: {
    transform(node, config) {
      const children = node.transformChildren(config);
      const parts = children.filter((c) => !(typeof c === "string" && !c.trim()));
      const onlyPictures = parts.length > 0 && parts.every((c) => Tag.isTag(c) && c.name === "Picture");
      return onlyPictures ? (parts as unknown as RenderableTreeNode) : new Tag("Paragraph", {}, children);
    },
  },
};

const config: Config = {
  nodes: {
    ...paragraph,
    heading: { render: "Heading", attributes: { level: { type: Number } } },
    list: { render: "List", attributes: { ordered: { type: Boolean } } },
    blockquote: { render: "Quote" },
    image: { render: "Picture", attributes: { src: { type: String }, alt: { type: String } } },
    link: { render: "TextLink", attributes: { href: { type: String } } },
    hr: { render: "Divider" },
  },
};

const components = (findPicture: FindPicture) => ({
  Paragraph: ({ children }: { children: ReactNode }) => (
    <p className={column}>
      {children}
    </p>
  ),
  Heading: ({ level, children }: { level: number; children: ReactNode }) =>
    level <= 2 ? (
      <h2 className={`${column} pt-8 font-pixel text-heading first:pt-0`} data-motion="type" data-wrap="">
        <TypedChildren>{children}</TypedChildren>
      </h2>
    ) : (
      <h3 className={`${column} pt-2 font-pixel text-lead`} data-motion="type" data-wrap="">
        <TypedChildren>{children}</TypedChildren>
      </h3>
    ),
  List: ({ ordered, children }: { ordered?: boolean; children: ReactNode }) =>
    ordered ? (
      <ol className={`${column} flex list-decimal flex-col gap-2 pl-6`}>
        {children}
      </ol>
    ) : (
      <ul className={`${column} flex list-disc flex-col gap-2 pl-6`}>
        {children}
      </ul>
    ),
  /** A person's words: a dark cmd.exe block. */
  Quote: ({ children }: { children: ReactNode }) => (
    <blockquote className={`${column} bg-ink p-4 text-line shadow-bevel-pressed`}>
      {children}
    </blockquote>
  ),
  Picture: async ({ src, alt = "" }: { src: string; alt?: string }) => (
    <Image
      data-motion="window"
      {...await findPicture(src)}
      alt={alt}
      sizes="(min-width: 1440px) 1290px, 100vw"
      className="h-auto w-full"
    />
  ),
  TextLink: ({ href, children }: { href: string; children: ReactNode }) => (
    <a
      href={href}
      className="underline underline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-accent"
    >
      {children}
    </a>
  ),
  Divider: () => <hr className={`${column} border-ink-muted`} />,
});

export function CaseText({ node, findPicture }: { node: Node; findPicture: FindPicture }) {
  const tree = Markdoc.transform(node, config);
  // The tree's root is an <article>; its children go straight into the sheet.
  const children = Tag.isTag(tree) ? tree.children : tree;
  return (
    <div className="flex flex-col gap-4 font-sans text-body text-ink">
      {Markdoc.renderers.react(children as RenderableTreeNode, React, {
        components: components(findPicture),
      })}
    </div>
  );
}
