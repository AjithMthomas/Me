import {
  siAngular,
  siChartdotjs,
  siCss,
  siDart,
  siDjango,
  siDocker,
  siFastapi,
  siFlutter,
  siGit,
  siHtml5,
  siJavascript,
  siJira,
  siJsonwebtokens,
  siKubernetes,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPydantic,
  siPython,
  siReact,
  siTypescript,
} from "simple-icons";
import { Cloud, Database } from "lucide-react";
import type { IconKey } from "@/content/skills";

const brands = {
  python: siPython,
  javascript: siJavascript,
  typescript: siTypescript,
  dart: siDart,
  html5: siHtml5,
  css: siCss,
  angular: siAngular,
  react: siReact,
  nextdotjs: siNextdotjs,
  nodedotjs: siNodedotjs,
  django: siDjango,
  fastapi: siFastapi,
  flutter: siFlutter,
  pydantic: siPydantic,
  postgresql: siPostgresql,
  mysql: siMysql,
  docker: siDocker,
  kubernetes: siKubernetes,
  git: siGit,
  jsonwebtokens: siJsonwebtokens,
  chartdotjs: siChartdotjs,
  jira: siJira,
} as const;

/**
 * The tool's own mark in its own colour (simple-icons). simple-icons carries no AWS mark,
 * so AWS is a cloud in AWS orange; plain SQL has no brand, so it is a database glyph.
 */
export function BrandIcon({ name, size = 20 }: { name: IconKey; size?: number }) {
  if (name === "aws") return <Cloud size={size} color="#E8830C" strokeWidth={2.2} aria-hidden />;
  if (name === "sql") return <Database size={size} color="#336791" strokeWidth={2.2} aria-hidden />;
  const icon = brands[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={`#${icon.hex}`} aria-hidden="true" focusable="false">
      <path d={icon.path} />
    </svg>
  );
}
