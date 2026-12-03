/** Skills as grouped on the résumé, each mapped to the projects it shipped in. */
export type TargetId = "wayzon" | "foodcod" | "checkwriter" | "fraud" | "neeraali" | "freelance";

export const targets: { id: TargetId; name: string; detail: string }[] = [
  { id: "freelance", name: "Freelance sites", detail: "Six live client sites" },
  { id: "neeraali", name: "Neeraali client apps", detail: "6+ apps, 2025 – 2026" },
  { id: "wayzon", name: "Wayzon", detail: "Admissions platform" },
  { id: "foodcod", name: "FoodCod", detail: "Restaurant PWA" },
  { id: "checkwriter", name: "Online Check Writer", detail: "Fintech, 1M+ users" },
  { id: "fraud", name: "Fraud detection", detail: "ML risk scoring" },
];

export type IconKey =
  | "python" | "javascript" | "typescript" | "dart" | "html5" | "css"
  | "angular" | "react" | "nextdotjs" | "nodedotjs" | "django" | "fastapi" | "flutter" | "pydantic"
  | "postgresql" | "mysql" | "sql" | "aws" | "docker" | "kubernetes"
  | "git" | "jsonwebtokens" | "chartdotjs" | "jira";

export type Skill = { name: string; icon: IconKey; usedIn: TargetId[] };
export type SkillGroup = { id: string; label: string; skills: Skill[] };

const everyFrontend: TargetId[] = ["freelance", "neeraali", "wayzon", "foodcod", "checkwriter"];

export const skillGroups: SkillGroup[] = [
  {
    id: "frameworks",
    label: "Frameworks",
    skills: [
      { name: "Angular", icon: "angular", usedIn: ["neeraali", "wayzon", "foodcod"] },
      { name: "React", icon: "react", usedIn: ["freelance", "checkwriter"] },
      { name: "Next.js", icon: "nextdotjs", usedIn: ["freelance", "checkwriter"] },
      { name: "Node.js", icon: "nodedotjs", usedIn: ["neeraali", "foodcod"] },
      { name: "Django", icon: "django", usedIn: ["neeraali", "wayzon", "foodcod"] },
      { name: "FastAPI", icon: "fastapi", usedIn: ["fraud"] },
      { name: "Pydantic", icon: "pydantic", usedIn: ["fraud"] },
      { name: "Flutter", icon: "flutter", usedIn: [] },
    ],
  },
  {
    id: "languages",
    label: "Languages",
    skills: [
      { name: "TypeScript", icon: "typescript", usedIn: ["freelance", "checkwriter"] },
      { name: "JavaScript", icon: "javascript", usedIn: ["freelance", "neeraali", "foodcod", "checkwriter"] },
      { name: "Python", icon: "python", usedIn: ["neeraali", "wayzon", "foodcod", "fraud"] },
      { name: "HTML", icon: "html5", usedIn: everyFrontend },
      { name: "CSS", icon: "css", usedIn: everyFrontend },
      { name: "Dart", icon: "dart", usedIn: [] },
    ],
  },
  {
    id: "data",
    label: "Data",
    skills: [
      { name: "PostgreSQL", icon: "postgresql", usedIn: ["wayzon"] },
      { name: "MySQL", icon: "mysql", usedIn: ["foodcod"] },
      { name: "SQL", icon: "sql", usedIn: ["wayzon", "foodcod"] },
    ],
  },
  {
    id: "cloud",
    label: "Cloud",
    skills: [
      { name: "AWS (EC2, RDS, S3)", icon: "aws", usedIn: ["neeraali"] },
      { name: "Docker", icon: "docker", usedIn: ["neeraali", "fraud"] },
      { name: "Kubernetes", icon: "kubernetes", usedIn: ["fraud"] },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    skills: [
      { name: "Django REST Framework", icon: "django", usedIn: ["wayzon"] },
      { name: "OAuth2 / JWT", icon: "jsonwebtokens", usedIn: ["checkwriter", "wayzon"] },
      { name: "Chart.js", icon: "chartdotjs", usedIn: ["checkwriter"] },
      { name: "Git and GitHub", icon: "git", usedIn: ["freelance", "neeraali", "wayzon", "foodcod", "checkwriter", "fraud"] },
      { name: "Agile and Jira", icon: "jira", usedIn: ["neeraali", "fraud"] },
    ],
  },
];

export const allSkills = skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g.id })));
