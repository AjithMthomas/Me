/**
 * Runs before the first paint (inline in the layout). When motion is allowed it marks <html data-enter>, so the
 * hero paints in the first frame of its entrance instead of at rest and then jumping back when the script loads.
 * The hero removes the mark as soon as its timeline owns those styles; CSS settles everything if it never does.
 */
export const enterBootScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-enter","")}catch(e){}`;
