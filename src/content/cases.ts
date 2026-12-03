/**
 * Company projects. Every fact and figure is carried over from the previous portfolio and the résumé.
 * `alternative` is the usual other way to build the same part, set against the shipped design; it is not a claim
 * about a decision on the project. Rewrite it in your own voice where it was a real decision.
 * Diagram coordinates use a 640 x 300 viewBox; every node box is 160 x 48.
 */
export type CaseNode = { id: string; label: string; x: number; y: number };
export type CaseFile = {
  id: string;
  name: string;
  kind: string;
  role: string;
  summary: string;
  constraint: string;
  decision: string;
  outcome: string;
  alternative: { node: CaseNode; from: string; reason: string };
  nodes: CaseNode[];
  edges: [string, string][];
  tech: string[];
};

export const cases: CaseFile[] = [
  {
    id: "wayzon",
    name: "Wayzon Education Consultancy",
    kind: "Admissions platform",
    role: "Sole engineer: schema, API, interface and deploy",
    summary:
      "A platform for international student recruitment: course search, application tracking and secure document handling.",
    constraint:
      "Students, counsellors and university admins share one platform, and institution search has to stay fast as records grow.",
    decision:
      "Angular on Django REST Framework and PostgreSQL, JWT role-based access for all three audiences, multi-stage application tracking with automated email, and custom indexes for search.",
    outcome: "6+ university pipelines running with zero data loss.",
    alternative: {
      node: { id: "x", label: "Separate search service", x: 460, y: 16 },
      from: "api",
      reason: "One more service to run and keep in step with the database. Custom indexes in PostgreSQL keep institution search fast without it.",
    },
    nodes: [
      { id: "spa", label: "Angular SPA", x: 20, y: 126 },
      { id: "api", label: "Django REST API", x: 240, y: 126 },
      { id: "db", label: "PostgreSQL", x: 460, y: 126 },
      { id: "auth", label: "JWT roles", x: 240, y: 236 },
      { id: "mail", label: "Transactional email", x: 460, y: 236 },
    ],
    edges: [
      ["spa", "api"],
      ["api", "db"],
      ["auth", "api"],
      ["api", "mail"],
    ],
    tech: ["Angular", "Django", "Python", "PostgreSQL", "Django REST Framework"],
  },
  {
    id: "foodcod",
    name: "FoodCod",
    kind: "Restaurant PWA",
    role: "Full-stack engineering: the PWA, dispatch and inventory logic",
    summary: "A progressive web app for restaurants: live kitchen orders, table reservations and inventory.",
    constraint:
      "Connectivity on the restaurant floor is unreliable, and the kitchen and billing counters must agree on every order in real time.",
    decision:
      "An offline-first Angular PWA with service-worker caching, a two-way WebSocket dispatch channel, and inventory deducted in one transaction per order.",
    outcome: "Kitchen dispatch under 100 ms, and the floor keeps working when the network drops.",
    alternative: {
      node: { id: "x", label: "Poll each counter", x: 460, y: 16 },
      from: "ws",
      reason: "Polling adds requests and still shows each counter the order late. The two-way WebSocket channel pushes every order to kitchen and billing as it happens.",
    },
    nodes: [
      { id: "pwa", label: "Angular PWA", x: 20, y: 126 },
      { id: "kitchen", label: "Kitchen screen", x: 240, y: 16 },
      { id: "ws", label: "WebSocket broker", x: 240, y: 126 },
      { id: "billing", label: "Billing counter", x: 240, y: 236 },
      { id: "svc", label: "Django + Node", x: 460, y: 126 },
      { id: "db", label: "MySQL", x: 460, y: 236 },
    ],
    edges: [
      ["pwa", "ws"],
      ["ws", "kitchen"],
      ["ws", "billing"],
      ["ws", "svc"],
      ["svc", "db"],
    ],
    tech: ["Angular", "Django", "Node.js", "PWA", "WebSockets", "MySQL"],
  },
  {
    id: "checkwriter",
    name: "Online Check Writer",
    kind: "Fintech platform",
    role: "Frontend engineering: banking modules in React and Next.js",
    summary: "Check printing, wire transfers, ACH and banking services through FDIC member banks for 1M+ users.",
    constraint: "PCI-DSS and banking compliance on every screen, for more than a million business and personal users.",
    decision:
      "Banking modules in React and Next.js with TypeScript, OAuth2 and JWT sign-in with strict token lifecycles, Chart.js cash-flow dashboards, and data sanitised end to end.",
    outcome: "Banking services for 1,000,000+ users at 99.9% transaction reliability.",
    alternative: {
      node: { id: "x", label: "Long-lived sessions", x: 460, y: 16 },
      from: "auth",
      reason: "A session that outlives its task is a standing risk across bank integrations. Strict token lifecycles end each sign-in on schedule.",
    },
    nodes: [
      { id: "ui", label: "React / Next.js", x: 20, y: 126 },
      { id: "auth", label: "OAuth2 + JWT", x: 240, y: 16 },
      { id: "api", label: "Fintech APIs", x: 240, y: 126 },
      { id: "banks", label: "FDIC member banks", x: 460, y: 126 },
      { id: "charts", label: "Chart.js dashboards", x: 240, y: 236 },
    ],
    edges: [
      ["ui", "auth"],
      ["ui", "api"],
      ["api", "banks"],
      ["ui", "charts"],
    ],
    tech: ["React", "Next.js", "TypeScript", "OAuth2 / JWT", "Chart.js"],
  },
  {
    id: "fraud",
    name: "Fraud detection",
    kind: "Machine-learning risk scoring",
    role: "Engineering lead: built and led the team",
    summary: "Risk scoring that flags fraudulent transactions for a commercial banking platform.",
    constraint: "Fraudulent transactions on a high-stakes banking platform have to be scored and stopped in real time.",
    decision:
      "FastAPI feature-ingestion services and risk-scoring pipelines with Redis, models shipped in Docker to Kubernetes, and alert dashboards with automated escalation for the security team.",
    outcome: "Risk scores in under 50 ms at 99.4% accuracy.",
    alternative: {
      node: { id: "x", label: "Score inside payment", x: 20, y: 236 },
      from: "stream",
      reason: "Scoring inside each payment request adds the model's time to every payment. Separate scoring pipelines do that work beside the payment path, not in it.",
    },
    nodes: [
      { id: "stream", label: "Transaction stream", x: 20, y: 126 },
      { id: "api", label: "FastAPI pipeline", x: 240, y: 126 },
      { id: "cache", label: "Redis", x: 460, y: 16 },
      { id: "k8s", label: "Models on Kubernetes", x: 460, y: 126 },
      { id: "alerts", label: "Alert dashboard", x: 460, y: 236 },
    ],
    edges: [
      ["stream", "api"],
      ["api", "cache"],
      ["api", "k8s"],
      ["api", "alerts"],
    ],
    tech: ["Python", "FastAPI", "Machine learning", "Docker", "Kubernetes", "Redis"],
  },
];
