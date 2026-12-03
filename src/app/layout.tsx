import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import { CountWord, freelance } from "@/content/freelance";
import { themeBootScript } from "@/lib/theme";
import { enterBootScript } from "@/lib/boot";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-barlow",
  display: "swap",
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const description = `${profile.name}, full stack developer in ${profile.city}. Angular, React, Next.js, Node and Django; ${profile.experience}. ${CountWord(freelance.length)} live freelance sites, company case files and a command console to play with.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name}, full stack developer in ${profile.city}`,
  description,
  applicationName: `${profile.name} portfolio`,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: ["Ajith M T", "full stack developer", "frontend developer", "Angular", "React", "Next.js", "Django", "Bengaluru", "Kerala", "freelance web developer"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: `${profile.name}, full stack developer`,
    description,
    siteName: profile.name,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${profile.name}, full stack developer`, description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0b0d",
  colorScheme: "dark",
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Full Stack Developer",
  address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "IN" },
  email: `mailto:${profile.email}`,
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: ["Angular", "React", "Next.js", "Node.js", "Django", "FastAPI", "PostgreSQL", "Docker", "AWS"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + enterBootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        {children}
      </body>
    </html>
  );
}
