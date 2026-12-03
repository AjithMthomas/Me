import { freelance } from "@/content/freelance";
import { cases } from "@/content/cases";
import { marks } from "@/content/marks";
import { allSkills, targets } from "@/content/skills";
import { profile, whatsappLink, sections, type SectionId } from "@/content/profile";
import { THEMES, THEME_INFO, isTheme, type ThemeName } from "@/lib/theme";

export type LineKind = "out" | "dim" | "ok" | "err" | "accent" | "head";
export type OutLine = { kind: LineKind; text: string; href?: string; download?: string };

export type Effect =
  | { type: "scroll"; target: SectionId }
  | { type: "open"; url: string }
  | { type: "download"; url: string; filename: string }
  | { type: "theme"; name: ThemeName }
  | { type: "suit" }
  | { type: "clear" }
  | { type: "scan" }
  | { type: "whoami" }
  | { type: "drill" }
  | { type: "sound"; on: boolean }
  | { type: "history" };

export type Result = { lines: OutLine[]; effect?: Effect };
export type Context = { now?: Date; theme?: ThemeName };

type Command = {
  name: string;
  args?: string;
  summary: string;
  aliases?: string[];
  hidden?: boolean;
  run: (args: string[], ctx: Context) => Result;
};

const out = (text: string, kind: LineKind = "out", href?: string): OutLine => ({ kind, text, href });
const pad = (s: string, n: number) => (s.length >= n ? s : s + " ".repeat(n - s.length));
const two = (n: number) => String(n).padStart(2, "0");

export const sectionAliases: Record<string, SectionId> = {
  top: "top",
  home: "top",
  start: "top",
  about: "pilot",
  pilot: "pilot",
  work: "work",
  freelance: "work",
  projects: "work",
  phones: "phones",
  mobile: "phones",
  cases: "cases",
  experience: "experience",
  marks: "experience",
  career: "experience",
  skills: "skills",
  loadout: "skills",
  console: "console",
  arena: "console",
  contact: "contact",
  hire: "contact",
};

/** Resolves "2", "02", "pura" or "knot" to a freelance site. */
export function findSite(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const n = Number(q);
  if (Number.isInteger(n) && n >= 1 && n <= freelance.length) return freelance[n - 1];
  return freelance.find(
    (s) => s.id === q || s.name.toLowerCase() === q || s.id.startsWith(q) || s.name.toLowerCase().includes(q),
  );
}

const commands: Command[] = [
  {
    name: "help",
    args: "[command]",
    summary: "List commands, or explain one",
    aliases: ["?", "man"],
    run: ([topic]) => {
      if (topic) {
        const c = lookup(topic);
        if (!c) return { lines: [out(`No command called ${topic}. Type help for the list.`, "err")] };
        return {
          lines: [
            out(`${c.name}${c.args ? " " + c.args : ""}`, "head"),
            out(c.summary),
            ...(c.aliases?.length ? [out(`Also: ${c.aliases.join(", ")}`, "dim")] : []),
          ],
        };
      }
      return {
        lines: [
          out("Commands", "head"),
          ...commands
            .filter((c) => !c.hidden)
            .map((c) => out(`${pad(c.name + (c.args ? " " + c.args : ""), 22)}${c.summary}`)),
          out("Tab completes. Up and down walk your history.", "dim"),
        ],
      };
    },
  },
  {
    name: "about",
    summary: "Who Ajith is, in three lines",
    aliases: ["bio"],
    run: () => ({
      lines: [
        out(`${profile.name}, ${profile.role.toLowerCase()} in ${profile.city}.`, "head"),
        out(`${profile.experience}.`),
        out("Angular, React and Next.js on the front; Node, Django and FastAPI behind; Docker and AWS to ship."),
      ],
    }),
  },
  {
    name: "work",
    summary: "List the freelance sites",
    aliases: ["ls-work", "sites", "freelance", "projects"],
    run: () => ({
      lines: [
        out("Freelance sites, live now", "head"),
        ...freelance.map((s, i) => out(`${two(i + 1)}  ${pad(s.name, 20)}${s.kind}, ${s.place}`, "out", s.url)),
        out("open <number> launches one in a new tab.", "dim"),
      ],
      effect: { type: "scroll", target: "work" },
    }),
  },
  {
    name: "open",
    args: "<number|name>",
    summary: "Open a freelance site in a new tab",
    run: ([q]) => {
      if (!q) return { lines: [out("Usage: open <number|name>, for example open 3 or open pura.", "err")] };
      const site = findSite(q);
      if (!site) return { lines: [out(`No site matches "${q}". Type work for the list.`, "err")] };
      return { lines: [out(`Opening ${site.name}: ${site.host}`, "ok", site.url)], effect: { type: "open", url: site.url } };
    },
  },
  {
    name: "cases",
    summary: "Company projects and the reasoning behind them",
    run: () => ({
      lines: [
        out("Case files", "head"),
        ...cases.map((c) => out(`${pad(c.name, 30)}${c.kind}`)),
      ],
      effect: { type: "scroll", target: "cases" },
    }),
  },
  {
    name: "experience",
    summary: "Experience and education, Mark I to VI",
    aliases: ["marks", "career", "cv-log"],
    run: () => ({
      lines: [
        out("Marks", "head"),
        ...marks.map((m) => out(`Mk ${pad(m.mark, 4)}${pad(m.period, 22)}${m.title}, ${m.org}`)),
      ],
      effect: { type: "scroll", target: "experience" },
    }),
  },
  {
    name: "skills",
    args: "[filter]",
    summary: "Tools, and where each one shipped",
    aliases: ["stack-list", "loadout"],
    run: ([filter]) => {
      const name = (id: string) => targets.find((t) => t.id === id)?.name ?? id;
      if (filter) {
        const f = filter.toLowerCase();
        const hits = allSkills.filter((s) => s.name.toLowerCase().includes(f) || s.group.includes(f));
        if (!hits.length) return { lines: [out(`No skill matches "${filter}".`, "err")] };
        return {
          lines: hits.map((s) =>
            out(`${pad(s.name, 24)}${s.usedIn.length ? s.usedIn.map(name).join(", ") : "on the résumé"}`),
          ),
        };
      }
      return {
        lines: [
          out("Loadout", "head"),
          out(allSkills.map((s) => s.name).join(" · ")),
          out("skills <name> shows where one shipped, for example skills angular.", "dim"),
        ],
        effect: { type: "scroll", target: "skills" },
      };
    },
  },
  {
    name: "goto",
    args: "<section>",
    summary: "Scroll the page to a section",
    aliases: ["cd"],
    run: ([where]) => {
      if (!where)
        return {
          lines: [out(`Usage: goto <section>. Sections: ${sections.map((x) => x.label.toLowerCase()).join(", ")}.`, "err")],
        };
      const target = sectionAliases[where.toLowerCase().replace(/^[#/.]+|\/+$/g, "")];
      if (!target) return { lines: [out(`No section called ${where}. Try ls.`, "err")] };
      return { lines: [out(`Moving to ${target}.`, "ok")], effect: { type: "scroll", target } };
    },
  },
  {
    name: "ls",
    summary: "List the page's sections",
    aliases: ["dir"],
    run: () => ({
      lines: [out(sections.map((s) => `${s.label.toLowerCase()}/`).join("  ")), out("goto <section> moves there.", "dim")],
    }),
  },
  {
    name: "contact",
    summary: "Email, WhatsApp and profiles",
    run: () => ({
      lines: [
        out("Contact", "head"),
        out(`Email     ${profile.email}`, "out", `mailto:${profile.email}`),
        out(`WhatsApp  ${profile.phoneDisplay}`, "out", whatsappLink()),
        out(`GitHub    ${profile.githubHandle}`, "out", profile.github),
        out(`LinkedIn  ${profile.linkedinHandle}`, "out", profile.linkedin),
        out(profile.replyLine, "dim"),
      ],
    }),
  },
  {
    name: "hire",
    summary: "Message Ajith on WhatsApp, already written",
    run: () => {
      const url = whatsappLink("Hi Ajith, I found your portfolio and I'd like to talk about a role or a project.");
      return { lines: [out("Opening WhatsApp with a message ready to send.", "ok", url)], effect: { type: "open", url } };
    },
  },
  {
    name: "resume",
    summary: "Download the résumé (PDF)",
    aliases: ["cv", "résumé"],
    run: () => ({
      lines: [out(`Downloading ${profile.resumeFile}.`, "ok", profile.resume)],
      effect: { type: "download", url: profile.resume, filename: profile.resumeFile },
    }),
  },
  {
    name: "theme",
    args: "[name]",
    summary: "Repaint the suit: mark, stealth, gold, silver",
    aliases: ["paint"],
    run: ([name], ctx) => {
      if (!name)
        return {
          lines: [
            out("Paint jobs", "head"),
            ...THEMES.map((t) => out(`${t === (ctx.theme ?? "mark") ? "▸ " : "  "}${pad(t, 9)}${THEME_INFO[t]}`)),
            out("theme <name> applies one.", "dim"),
          ],
        };
      const t = name.toLowerCase();
      if (!isTheme(t)) return { lines: [out(`No paint called ${name}. Choose ${THEMES.join(", ")}.`, "err")] };
      return { lines: [out(`Repainting: ${t}.`, "ok")], effect: { type: "theme", name: t } };
    },
  },
  {
    name: "suit",
    args: "[up]",
    summary: "Run the suit-up sequence over the page",
    aliases: ["suitup", "armor", "armour"],
    run: () => ({ lines: [out("Plates closing.", "accent")], effect: { type: "suit" } }),
  },
  {
    name: "scan",
    summary: "Live readout of this page: DOM, memory, frame rate",
    aliases: ["diag", "diagnostics"],
    run: () => ({ lines: [out("Scanning…", "dim")], effect: { type: "scan" } }),
  },
  {
    name: "whoami",
    summary: "What your browser tells this page (nothing is sent)",
    run: () => ({ lines: [], effect: { type: "whoami" } }),
  },
  {
    name: "drill",
    summary: "Typing drill: 30 seconds of developer words",
    aliases: ["game", "play", "type"],
    run: () => ({ lines: [out("Drill armed. Type each word, then space or Enter. Esc quits.", "accent")], effect: { type: "drill" } }),
  },
  {
    name: "stack",
    summary: "How this page is built",
    aliases: ["source", "colophon"],
    run: () => ({
      lines: [
        out("This page", "head"),
        out("Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4"),
        out("GSAP ScrollTrigger and SplitText for scroll scenes; Lenis for smooth scrolling"),
        out("Motion for state changes; a WebGL2 shader for the reactor core"),
        out("Web Audio for the intro analyser and the UI sounds"),
        out("CSS scroll-driven animation, View Transitions, @property, container queries"),
        out("Vitest covers this console's parser.", "dim"),
      ],
    }),
  },
  {
    name: "sound",
    args: "on|off",
    summary: "Turn interface sounds on or off",
    run: ([state]) => {
      const s = state?.toLowerCase();
      if (s !== "on" && s !== "off") return { lines: [out("Usage: sound on, or sound off.", "err")] };
      return { lines: [out(`Sound ${s}.`, "ok")], effect: { type: "sound", on: s === "on" } };
    },
  },
  {
    name: "github",
    summary: "Open Ajith's GitHub",
    run: () => ({ lines: [out(`Opening ${profile.github}`, "ok", profile.github)], effect: { type: "open", url: profile.github } }),
  },
  {
    name: "linkedin",
    summary: "Open Ajith's LinkedIn",
    run: () => ({ lines: [out(`Opening ${profile.linkedin}`, "ok", profile.linkedin)], effect: { type: "open", url: profile.linkedin } }),
  },
  {
    name: "date",
    summary: "Ajith's local time (IST)",
    aliases: ["time"],
    run: (_, ctx) => {
      const now = ctx.now ?? new Date();
      const ist = now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
      return { lines: [out(`${ist} in ${profile.city} (IST, UTC+5:30)`)] };
    },
  },
  {
    name: "echo",
    args: "<text>",
    summary: "Print text back",
    hidden: true,
    run: (args) => ({ lines: [out(args.join(" "))] }),
  },
  {
    name: "history",
    summary: "Show the commands you've typed",
    run: () => ({ lines: [], effect: { type: "history" } }),
  },
  {
    name: "clear",
    summary: "Clear the console",
    aliases: ["cls"],
    run: () => ({ lines: [], effect: { type: "clear" } }),
  },
  {
    name: "sudo",
    summary: "",
    hidden: true,
    run: () => ({ lines: [out("Permission denied. This suit has one pilot.", "err")] }),
  },
  {
    name: "exit",
    summary: "",
    aliases: ["quit", "logout"],
    hidden: true,
    run: () => ({ lines: [out("There's no exit from a portfolio. Try goto contact.", "dim")] }),
  },
];

function lookup(name: string) {
  const n = name.toLowerCase();
  return commands.find((c) => c.name === n || c.aliases?.includes(n));
}

export function commandNames() {
  return commands.filter((c) => !c.hidden).map((c) => c.name);
}

/** Damerau-free Levenshtein distance; enough for "did you mean". */
export function distance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export function suggest(name: string) {
  const pool = commands.flatMap((c) => (c.hidden ? [] : [c.name, ...(c.aliases ?? [])]));
  let best: string | null = null;
  let bestD = Infinity;
  for (const p of pool) {
    const d = distance(name.toLowerCase(), p);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return bestD <= 2 ? best : null;
}

export function tokenize(input: string) {
  return input.trim().split(/\s+/).filter(Boolean);
}

export function run(input: string, ctx: Context = {}): Result {
  const [name, ...args] = tokenize(input);
  if (!name) return { lines: [] };
  const cmd = lookup(name);
  if (!cmd) {
    const hint = suggest(name);
    return {
      lines: [out(`command not found: ${name}.${hint ? ` Did you mean ${hint}?` : " Type help."}`, "err")],
    };
  }
  return cmd.run(args, ctx);
}

/** Tab completion: returns the candidates for what has been typed so far. */
export function complete(partial: string): string[] {
  const endsWithSpace = /\s$/.test(partial);
  const parts = tokenize(partial);
  if (parts.length === 0) return commandNames();
  if (parts.length === 1 && !endsWithSpace) {
    return commandNames().filter((n) => n.startsWith(parts[0].toLowerCase()));
  }
  const cmd = lookup(parts[0]);
  if (!cmd) return [];
  const arg = endsWithSpace ? "" : (parts[parts.length - 1] ?? "").toLowerCase();
  let pool: string[] = [];
  if (cmd.name === "open") pool = freelance.map((s) => s.id);
  if (cmd.name === "goto") pool = [...new Set(Object.keys(sectionAliases))];
  if (cmd.name === "theme") pool = [...THEMES];
  if (cmd.name === "sound") pool = ["on", "off"];
  if (cmd.name === "help") pool = commandNames();
  return pool.filter((p) => p.startsWith(arg)).map((p) => `${cmd.name} ${p}`);
}

export const quickCommands = ["help", "work", "open 3", "theme gold", "suit", "scan", "drill", "hire"];
