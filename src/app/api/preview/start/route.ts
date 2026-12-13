import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { canPreview } from "@/lib/preview";

/** The preview icon in the admin opens this: turns the preview on and goes to the case. */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  // Only a case address: the link can't send anyone to another site.
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return new Response("Unknown case", { status: 400 });
  if (!(await canPreview())) {
    return new Response("Sign in to the admin at /keystatic first, then open the preview again.", {
      status: 401,
    });
  }
  (await draftMode()).enable();
  redirect(`/work/${slug}`);
}
