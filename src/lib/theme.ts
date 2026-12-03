export const THEMES = ["mark", "stealth", "gold", "silver"] as const;
export type ThemeName = (typeof THEMES)[number];

export const THEME_INFO: Record<ThemeName, string> = {
  mark: "Hot-rod red and titanium gold. The default.",
  stealth: "Gunmetal and steel, for night work.",
  gold: "Titanium gold all over.",
  silver: "The silver prototype.",
};

export function isTheme(value: string): value is ThemeName {
  return (THEMES as readonly string[]).includes(value);
}

/** Applies a palette. Uses a View Transition when the browser has one, instantly otherwise. */
export function applyTheme(name: ThemeName, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const set = () => {
    if (name === "mark") delete root.dataset.theme;
    else root.dataset.theme = name;
    try {
      localStorage.setItem("theme", name);
    } catch {}
    window.dispatchEvent(new CustomEvent("themechange", { detail: name }));
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!doc.startViewTransition || reduced) {
    set();
    return;
  }
  if (origin) {
    root.style.setProperty("--vt-x", `${origin.x}px`);
    root.style.setProperty("--vt-y", `${origin.y}px`);
  }
  doc.startViewTransition(set);
}

export function currentTheme(): ThemeName {
  const value = document.documentElement.dataset.theme ?? "mark";
  return isTheme(value) ? value : "mark";
}

/** Inline script that restores the saved palette before first paint. */
export const themeBootScript = `try{var t=localStorage.getItem("theme");if(t&&t!=="mark"&&${JSON.stringify(
  THEMES,
)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`;
