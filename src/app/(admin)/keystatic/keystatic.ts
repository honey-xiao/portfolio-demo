"use client";

import { makePage } from "@keystatic/next/ui/app";
import config from "../../../../keystatic.config";

/** The whole Keystatic interface, built from keystatic.config.ts. */
export default makePage(config);
