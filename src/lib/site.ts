/** The public address: Vercel's production domain when deployed, localhost in development. */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/** Bump when the page content changes; the sitemap reports it. */
export const lastUpdated = "2026-12-03";
