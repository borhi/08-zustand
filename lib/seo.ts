// Vercel provides the production domain of the project during the build.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = vercelDomain
  ? `https://${vercelDomain}`
  : "http://localhost:3000";

export const OG_IMAGE = {
  url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
  width: 1536,
  height: 1024,
  alt: "NoteHub",
};
