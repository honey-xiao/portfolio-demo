import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "../../../../../keystatic.config";

/** Saves and reads the entries. In local mode it answers only in development. */
export const { GET, POST } = makeRouteHandler({ config });
