import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // In GitHub mode the admin moves from localhost:3000 to 127.0.0.1:3000 (dev only).
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // These pages read the cases from files. On the live site Next.js may build a page again later
  // (once a month, or for an unknown address): without the files next to the server code the
  // cases would disappear then.
  outputFileTracingIncludes: {
    "/": ["./src/content/work/**/*"],
    "/work": ["./src/content/work/**/*"],
    "/work/*": ["./src/content/work/**/*", "./public/images/work/**/*"],
  },
  // The preview of drafts takes pictures straight from the repository (src/lib/preview.ts).
  images: {
    remotePatterns: [new URL("https://raw.githubusercontent.com/honey-xiao/portfolio-demo/**")],
  },
  // Storybook is built into public/storybook; Next.js doesn't serve a folder's
  // index.html by itself, so /storybook opens the built Storybook page.
  async redirects() {
    return [{ source: "/storybook", destination: "/storybook/index.html", permanent: false }];
  },
};

export default nextConfig;
