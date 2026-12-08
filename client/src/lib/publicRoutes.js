// The single list of indexable pages, shared by the sitemap and pre-rendering.
// Noindex pages (careers, privacy, terms, authors) and duplicates (/solutions,
// which canonicalises to /pricing) are deliberately absent.
import { industryPages } from "../data/industries.js";
import { locationPages } from "../data/locations.js";

export const publicRoutes = ({ services = [], projects = [], articles = [] }) => [
  "/", "/about", "/services", "/portfolio", "/pricing", "/contact",
  ...(articles.length ? ["/blog"] : []),
  ...services.filter((s) => s.slug).map((s) => `/services/${s.slug}`),
  ...projects.filter((p) => p.slug).map((p) => `/portfolio/${p.slug}`),
  ...articles.filter((a) => a.slug).map((a) => `/blog/${a.slug}`),
  ...industryPages.map((p) => `/industries/${p.slug}`),
  ...locationPages.map((p) => `/locations/${p.slug}`),
];
