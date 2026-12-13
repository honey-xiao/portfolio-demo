import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

const isDev = process.env.NODE_ENV === "development";

/**
 * Local mode has no sign-in: whoever reaches this address can list the project's files. So it
 * answers only under `npm run dev`. On the live site the admin is in GitHub mode, and GitHub
 * checks who signs in.
 */
const isOpen = config.storage.kind !== "local" || isDev;

/**
 * Outside development Keystatic throws when the GitHub App's values aren't set, and the whole
 * build fails. Without them the site works as usual and only the admin's sign-in is off.
 */
const isSetUp =
  config.storage.kind === "local" ||
  isDev ||
  Boolean(
    process.env.KEYSTATIC_GITHUB_CLIENT_ID &&
      process.env.KEYSTATIC_GITHUB_CLIENT_SECRET &&
      process.env.KEYSTATIC_SECRET,
  );

const answer = (text: string, status: number) => async () => new Response(text, { status });

/** Signs in and, in local mode, reads and saves the entries for the admin. */
const { GET, POST } = !isOpen
  ? { GET: answer("Not Found", 404), POST: answer("Not Found", 404) }
  : !isSetUp
    ? {
        GET: answer("The admin's GitHub sign-in isn't set up yet.", 503),
        POST: answer("The admin's GitHub sign-in isn't set up yet.", 503),
      }
    : makeRouteHandler({ config });

export { GET, POST };
