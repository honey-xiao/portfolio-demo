import { Button } from "@/components/Button/Button";
import { getPreview } from "@/lib/preview";

/**
 * The bar on top of every page while the preview is on: a reminder that this is not what
 * visitors see, with the way out. Visitors never get it.
 */
export async function PreviewBar() {
  const { state } = await getPreview();
  if (state === "off") return null;
  return (
    <aside
      aria-label="Preview mode"
      className="sticky top-0 flex flex-wrap items-center justify-between gap-3 bg-ink px-4 py-2 font-sans text-body text-line md:px-8"
      // above the desktop's windows, which count up from 10 with every click
      style={{ zIndex: 10000 }}
    >
      <p>
        {state === "expired"
          ? "Preview has run out. Sign in to the admin and open it again."
          : "Preview mode: you see drafts and your latest saves. Visitors don’t."}
      </p>
      <form action="/api/preview/end" method="post">
        <Button type="submit">Exit preview</Button>
      </form>
    </aside>
  );
}
