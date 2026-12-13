import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

/** «Exit preview»: turns the preview off and shows the same page the way visitors see it. */
export async function POST(request: Request) {
  (await draftMode()).disable();
  const from = request.headers.get("referer");
  const page = from && URL.canParse(from) ? new URL(from).pathname : "/";
  // A path only (one leading slash), so it always stays on this site.
  return new NextResponse(null, {
    status: 303,
    headers: { Location: `/${page.replace(/^\/+/, "")}` },
  });
}
