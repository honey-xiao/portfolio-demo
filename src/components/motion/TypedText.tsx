/**
 * Text that types itself letter by letter when the page opens (PageMotion, `data-motion="type"`
 * on the parent). Screen readers and search get the whole text at once; the letters are only
 * the picture of it. Without motion (reduced motion, no JavaScript) the text is simply there.
 *
 * caret: `"blink"` — the cmd.exe `_`, blinks 5 times after the text and stays (animate-caret);
 * `"temporary"` — shows while typing, blinks and goes away (the home page's «Portfolio»).
 */
export function TypedText({ text, caret }: { text: string; caret?: "blink" | "temporary" }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text, (char, i) => (
          <span key={i} data-char="">
            {char}
          </span>
        ))}
        {/* inline-block: the cursor follows the letters by a transform, and an inline span ignores it */}
        {caret === "blink" && <span className="inline-block animate-caret motion-reduce:animate-none">_</span>}
        {caret === "temporary" && (
          <span data-caret="" className="inline-block">
            _
          </span>
        )}
      </span>
    </>
  );
}

/**
 * The same typing for a heading whose text comes from elsewhere (the case text from the admin):
 * plain text (or a list of strings) types itself; anything else is shown as it is.
 */
export function TypedChildren({ children }: { children: React.ReactNode }) {
  const parts = Array.isArray(children) ? children : [children];
  if (!parts.every((p) => typeof p === "string")) return <>{children}</>;
  return <TypedText text={parts.join("")} />;
}
