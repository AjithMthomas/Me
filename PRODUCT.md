# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Hiring managers and tech leads** scanning for a senior full-stack or frontend hire. They arrive from a résumé link, LinkedIn or GitHub, usually on a laptop, and decide in under a minute whether to read further.
- **Freelance prospects**: small businesses in Kerala and beyond (resorts, clinics, shops, event planners, couples) who need a site built and want to see live work they can click.
- Both groups only ever see the frontend, so the site itself is the evidence of frontend skill, design judgment and how Ajith thinks.

## Product Purpose

Personal portfolio of Ajith M T, full-stack developer. It gets a visitor to (a) believe the frontend craft by experiencing it, (b) click through to live freelance sites, and (c) contact Ajith by WhatsApp, email or phone, or download the résumé. Success: a recruiter books a call; a business owner sends a project brief.

## Positioning

A full-stack developer whose freelance sites are live and clickable, with the reasoning behind each build shown (constraint, decision, rejected option, outcome) rather than a skills wall.

## Operating Context

- Visitors arrive on desktop (recruiters) and phone (freelance prospects via WhatsApp shares).
- Contact happens over WhatsApp first; the existing contact form composes a WhatsApp message.
- Hosted on Vercel (`vercel.json`).

## Capabilities and Constraints

- Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP + Lenis for scroll scenes, Motion for small animations, lucide-react icons, Vitest + ESLint.
- Interactive arena: one bay only, a command-line console visitors type into (help, projects, skills, hire, and similar) that drives the page. Confirmed by the user 2026-12-03.
- Theme: inspired by Iron Man (arc-reactor glow, HUD overlays, hot-rod red and titanium gold, a suit-up boot sequence, "Mark" version numbering). No Marvel names, logos, film stills or character art. Confirmed by the user 2026-12-03.
- Freelance links can change; the user will add more later, so freelance projects live in one data file.

## Brand Commitments

- Name: Ajith M T. Title: Full Stack Developer.
- Experience wording, from the résumé, used everywhere: "4+ years building, 2+ years professional". Confirmed by the user 2026-12-03.
- Portrait: the stylised 3D character (`public/assets/ajith-character-transparent.png`) only; no real photo. Confirmed by the user 2026-12-03.
- Voice intro audio exists (`public/assets/ajith-intro.mp3`, about 26 seconds).

## Evidence on Hand

- Résumé PDF: `public/assets/Ajith_MT_Resume-05-10-26.pdf` (Zil Money Sep 2023 to Oct 2024; Neeraali Digital Marketing Jul 2025 to Aug 2026; Anvenssa AI Consulting Jan to Feb 2026 contract; BCA, SJB College of Management Studies / Bangalore University 2019 to 2021; Brototype Python Django + React 2022 to 2023).
- Company projects from the résumé: Wayzon Education Consultancy, FoodCod restaurant PWA, Online Check Writer (1M+ users via FDIC member banks), ML fraud detection software.
- Freelance sites (live): Tropical Retreat resort, Wayanad (resort-two-blue.vercel.app); Ullidam online counselling (ullidam.vercel.app); Pura Perfumes (parsell.in); knot&kin event planning, Kerala (knotkin.in); Akhil & Johncy wedding invitation (akhil-weds-johncy-virid.vercel.app); Carloz Travel Hub, Wayanad (carloztravelhub.in).
- Contacts: ajithmuzhayamkattil@gmail.com, +91 95624 41350 (WhatsApp), github.com/AjithMthomas, linkedin.com/in/ajithmt1.
- Absent and not to be fabricated: testimonials, client quotes, awards, certifications, visitor or revenue figures for freelance sites. The unused `AchievementsSection.tsx` (hackathon win, Meta and AWS certificates) is unverified and stays off the site.

## Product Principles

1. Show, don't list: every claim of frontend skill is something the visitor can touch on the page.
2. Freelance work leads: live sites, real screenshots, one click to open.
3. Thinking is visible: each project states the constraint, the decision and what was rejected.
4. Fast to contact: WhatsApp, email and résumé are never more than one screen away.
5. The theme serves the work; it never hides content or blocks reading.

## Accessibility & Inclusion

WCAG 2.2 AA: visible focus, keyboard reach for the console and every interactive scene, `prefers-reduced-motion` respected (scroll scenes rest in their final state), text contrast 4.5:1 on the dark ground.
