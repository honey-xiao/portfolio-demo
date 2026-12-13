import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

type Handler = (request: Request) => Promise<Response>;

const handlers = makeRouteHandler({ config });

/**
 * Local mode has no sign-in: whoever reaches this address can list the project's files. So it
 * answers only under `npm run dev`; on the live site it is a 404. Keystatic doesn't check this
 * itself. GitHub mode signs people in, then the check lets everything through.
 */
const isOpen = config.storage.kind !== "local" || process.env.NODE_ENV === "development";

const guard =
  (handler: Handler): Handler =>
  async (request) =>
    isOpen ? handler(request) : new Response("Not Found", { status: 404 });

/** Reads and saves the entries for the admin. */
export const GET = guard(handlers.GET);
export const POST = guard(handlers.POST);
