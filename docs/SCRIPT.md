# Build script: "Mark VI" portfolio for Ajith M T

The page is a single scroll through one workshop, read through a helmet HUD. Every section is a system
coming online. The freelance sites are the payload; the HUD is the frame, never the subject.

Confirmed with Ajith (2026-12-03): résumé wording for experience ("4+ years building, 2+ years
professional"); Iron Man *inspired* only (no Marvel names, logos, stills or art); the Arena is one bay,
a command console; the 3D character is the only portrait.

## World

| Material | Value | Job |
|---|---|---|
| Workshop graphite | `#0A0B0D`, surfaces `#121418` / `#1A1D22` | default ground |
| Hot-rod red lacquer | `#C81E36` (fields `#8E1426` → `#C81E36`) | primary actions; owns the Marks section |
| Titanium gold | `#D9A441` | numerals, active states; owns the contact close |
| Mark II silver | `#E7E5DF` with ink `#121418` | owns the phone-arc section (the light beat) |
| Arc-reactor cyan | `#7FE3F5` | HUD line art, focus ring, live dots only |
| Ink | `#ECEAE4`, muted `#9A9BA1` | text |

Type: **Barlow Condensed** (display, 300–500, uppercase for headings and numerals), **Geist** (text),
**Geist Mono** (HUD readouts, data, code, the console). All self-hosted with `next/font`.

Motion grammar: expo-out entrances from an already-visible default; HUD lines *draw* (stroke-dashoffset);
headings rise from a mask once; HUD labels decode from glyphs; scroll scenes scrub, never jack.
`prefers-reduced-motion`: every scene rests in its final, readable layout.

## Scenes

### 0. Shell (always on screen)
- **Nav**: arc-ring mark + "Ajith M T" left; Work · Cases · Marks · Loadout · Console · Contact; "Hire on
  WhatsApp" red button; sound toggle (UI blips synthesised with Web Audio, off by default).
  Phone: full-screen menu with large condensed links.
- **Altimeter**: right-edge scroll gauge with a tick per section and the current section's name
  (CSS scroll-driven animation, `animation-timeline: scroll()`; JS only for the label).
- **Reticle**: a ring that trails the pointer on fine pointers, widens over anything clickable.
- **Lenis** smooth scroll synced to the GSAP ticker; anchor links scroll through Lenis.

### 1. Hero: the reactor (1 screen)
- Left: h1 in giant condensed type, "AJITH M T", with "Full stack developer, Bengaluru" set inside
  the same h1. Lead: Angular, React, Next.js, Node and Django; schema to deploy; "4+ years building,
  2+ years professional". Buttons: **See freelance sites** (red), **Download résumé** (ghost).
- Right: the 3D character standing in front of an arc reactor: WebGL fragment-shader core (plasma
  rings, bloom) behind SVG HUD rings with tick marks that counter-rotate and lean toward the cursor.
- The reactor core is a button: **Play intro (26 s)**. The existing voice file plays and an
  `AnalyserNode` drives the core's brightness and a waveform ring.
- HUD corners (reference 1's corner labels): top-left stack readout, top-right live IST clock,
  bottom-left "Scroll", bottom-right availability status.
- Entrance (once): rings draw in, h1 lines rise from a mask, readouts decode. ~1.2 s, text never hidden
  at first paint.

### 2. Pilot file: about (1 screen)
- h2 (the page's one brand line, carried from the old site): "From the database to the last pixel."
- A bio paragraph whose words light up as it scrolls through (scrubbed word highlight).
- Facts list on the right: based in, experience, degree, training, focus. Hover row lights a cyan tick.

### 3. Hangar: freelance sites (pinned, ~4 screens of scroll) — signature scene, reference 1
- Left column: project index "01"→"06" in huge condensed gold numerals, project name (two lines),
  kind + place + stack tags, what Ajith built (3–4 lines), **Open live site ↗**.
- Centre: a 3D drum of real captures of each site (4 frames each), cards on a cylinder (rotateX),
  the centre card flat and sharp, neighbours tilted, dimmed and blurred, exactly as the reference.
  Scroll turns the drum; the left column swaps project with a mask transition when the drum crosses
  into the next project. Clicking the centre card opens the site.
- Right column: vertical rule and spaced vertical readout of the project's features (reference 1's
  "MORE THAN A LOOK").
- Fallback (reduced motion / no JS): a two-column list of six cards with hero capture + link.

### 4. The same six, on a phone (1 screen, light silver ground) — reference 2
- Left: h2 "The same six, on a phone" + one line: five of six hand off to WhatsApp with the message
  already written. Gold rule. Count "06".
- Right: a giant arc (wheel off-screen right) of six real phone captures on curved tiles.
  Scroll turns the wheel inside the section; drag (pointer) spins it with inertia; the tile at
  the wheel's 9 o'clock is "active" (label + open link). Keyboard: arrow keys turn it.

### 5. Case files: company projects and the reasoning (1–2 screens)
- h2 "Company projects, and why they're built that way".
- Left: four case files (Wayzon, FoodCod, Online Check Writer, Fraud detection) as a list.
- Right: a holographic blueprint: architecture nodes drawn in cyan line, pulses travel the edges.
  Below it a decision log: constraint → decision → outcome.
- **Rejected path toggle**: shows the option Ajith turned down as a greyed branch with its reason,
  e.g. FoodCod's polling vs push. This is the "thought process" made visible.

### 6. Marks: experience and education (pinned horizontal, ~3 screens) — red lacquer ground
- Each role is a "Mark": I BCA (2019–21) · II Brototype (2022–23) · III Zil Money (2023–24) ·
  IV Neeraali (2025–26) · V Anvenssa, contract (Jan–Feb 2026) · VI Now: open to roles.
- Vertical scroll drives a horizontal track; a gold line fills; each plate locks into place with
  a slight scale and its numeral glows. Phone: plates stack vertically, no pin.

### 7. Loadout: skills and where each shipped (1 screen)
- h2 "Tools, and where each one shipped".
- Left: skills grouped as in the résumé (languages, frameworks, data, cloud, practice), real brand
  icons in their own colours. Filter chips per group.
- Right: target list of projects. Hover/focus a skill: HUD lines draw from it to every project that
  used it, and the years show. No invented percentages.

### 8. Console: the Arena (1 screen)
- h2 "ARC console" + "Type help, or tap a command."
- A real terminal: history (↑/↓), Tab completion, suggestion chips for touch.
- Commands: `help`, `about`, `work`, `open <n|name>`, `cases`, `marks`, `skills [filter]`, `goto <section>`,
  `contact`, `hire` (WhatsApp, prefilled), `resume`, `theme <mark-iii|stealth|gold|silver>` (live palette
  swap via View Transitions), `suit` (suit-up sweep across the page), `scan` (live DOM, heap, FPS, viewport),
  `whoami` (visitor's own timezone/screen/motion pref, never sent anywhere), `drill` (typing game, best
  score in localStorage), `stack` (how this page is built), `sound on|off`, `history`, `clear`, `sudo`.
- The parser is a pure module with Vitest tests.

### 9. Comms: contact + footer (1 screen, titanium-gold ground)
- h2 "Send me the role or the project". WhatsApp first: typical reply within 2 hours in IST business hours.
- Form (name, email, about: role / freelance site / other, message) → opens WhatsApp with the message
  composed. Errors under each field. Direct rows: email (copy), WhatsApp/phone, GitHub, LinkedIn, résumé.
- Footer row: © 2026 Ajith M T · built with Next.js 16, React 19, GSAP, Lenis, Motion ·
  "Fan-made armour theme. Not affiliated with Marvel."

## Tech
- Next.js 16 App Router (`cacheComponents` on), React 19, TypeScript, Tailwind CSS 4 (`@theme` tokens).
- GSAP 3 + ScrollTrigger (+ SplitText) for scroll scenes; Lenis for smooth scroll; Motion for UI state
  transitions (menu, console lines, tabs, form states); lucide-react for UI icons; simple-icons for brand
  icons; `next/image` for every capture.
- Modern platform features on show: CSS scroll-driven animations, View Transitions, `@property`,
  `text-wrap: balance`, container queries, OKLCH where useful, WebGL2 shader, Web Audio.
- Content in `src/content/*.ts`; freelance list is one array so new links are one entry.
- Vitest for the console parser and content integrity; ESLint.

## Checks
- 1440, 1024, 820, 768, 390, 320: no sideways scroll, nothing overlapping, pinned scenes behave.
- Keyboard: skip link, focus ring in arc cyan, console and both wheels operable by keys.
- Reduced motion: no pin, no drum, no scrub; everything readable.
- Lighthouse-style budget: LCP image/text in hero, CLS < 0.1, no layout thrash in scroll handlers.

## Changes after the fresh review (2026-12-03)
- Phones (< 820px): the Hangar is a plain list of the six sites using the phone captures, "Open site"
  first, no pin. The phone-arc section shows on desktop only.
- Marks is not pinned: a static grid of plates with only the gold line scrubbing. The Hangar pins for
  about 3 screens, 3 frames per site; the six names stay a real, focusable list (the drum is `aria-hidden`).
- Contact offers "Send by email" beside WhatsApp; email, GitHub and LinkedIn sit under the hero buttons.
  Nav: Work · Cases · Experience · Skills · Console · Contact. WhatsApp stays in the phone header.
- Contrast: deep-red ground (#6E0E1D) so gold numerals pass; ink focus ring on silver and gold grounds;
  ink button on gold; the bio stays fully readable, the scroll highlight is an accent only.
- Performance: blur on desktop drum cards only; shader starts after load, pauses offscreen and on hidden
  tabs, DPR capped at 1.5, static fallback; character PNG to WebP; AudioContext created on click.
- Added: opengraph image, metadataBase, not-found page, icon + apple icon, sitemap, robots, Person JSON-LD,
  updated meta description, no Google Fonts link (next/font only), View Transition fallback.
- Kept from the current site at the user's request ("take content from the current portfolio"): the
  case-file reasoning, "Bengaluru", the 2-hour reply line, "open to roles". Flagged for Ajith to verify.
- No Marvel naming anywhere, footer disclaimer dropped.
