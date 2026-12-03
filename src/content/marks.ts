export type Mark = {
  mark: string;
  period: string;
  title: string;
  org: string;
  kind: "Education" | "Full-time" | "Contract" | "Next";
  body: string;
};

/** Experience and education from the résumé, in start-date order. */
export const marks: Mark[] = [
  {
    mark: "I",
    period: "2019 – 2021",
    title: "Bachelor of Computer Applications",
    org: "SJB College of Management Studies, Bangalore University",
    kind: "Education",
    body: "Data structures, algorithms, relational databases and web programming.",
  },
  {
    mark: "II",
    period: "2022 – 2023",
    title: "Web development: Python Django + React",
    org: "Brototype",
    kind: "Education",
    body: "A project-driven programme: REST APIs and full builds shipped end to end.",
  },
  {
    mark: "III",
    period: "Sep 2023 – Oct 2024",
    title: "Software Engineer",
    org: "Zil Money",
    kind: "Full-time",
    body: "Led two company projects, a restaurant management app and a fraud detection system, on FastAPI, Django, Node.js, Angular, Docker and Kubernetes.",
  },
  {
    mark: "IV",
    period: "Jul 2025 – Aug 2026",
    title: "Full Stack Developer",
    org: "Neeraali Digital Marketing",
    kind: "Full-time",
    body: "Delivered 6+ full-stack applications end to end with Node.js, Django and Angular, and shortened time to market with shared API conventions.",
  },
  {
    mark: "V",
    period: "Jan – Feb 2026",
    title: "Senior Software Developer",
    org: "Anvenssa AI Consulting",
    kind: "Contract",
    body: "Remote time-and-material work, alongside Neeraali, delivered against client milestones.",
  },
  {
    mark: "VI",
    period: "Now",
    title: "The next role",
    org: "Open",
    kind: "Next",
    body: "Open to full stack and frontend roles, and to freelance builds.",
  },
];
