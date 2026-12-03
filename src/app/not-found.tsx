import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ArcMark } from "@/components/hud/SocialIcons";
import s from "./not-found.module.css";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className={s.page}>
      <div className={`wrap ${s.inner}`}>
        <ArcMark size={44} />
        <p className={`numeral ${s.code}`} aria-hidden="true">
          404
        </p>
        <h1 className={`h2 ${s.title}`}>This page isn&apos;t in the hangar</h1>
        <p className={`lead ${s.lead}`}>
          The address may be mistyped, or the page has moved. Everything lives on the one page now.
        </p>
        <Link href="/" className="btn btn--primary">
          <ArrowLeft size={18} aria-hidden />
          Back to the start
        </Link>
      </div>
    </main>
  );
}
