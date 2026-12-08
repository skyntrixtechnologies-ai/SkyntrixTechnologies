// Links static pages to live records by meaning, not by hard-coded record slugs.

// Older slugs used in static copy -> the slug of the live service.
const SERVICE_ALIASES = { seo: "seo-optimization" };

export const findService = (services, slug) =>
  services.find((s) => s.slug === slug) || services.find((s) => s.slug === SERVICE_ALIASES[slug]);

const INDUSTRY_MATCH = {
  education: (p) => /education|school|college/i.test(p.industry),
  ecommerce: (p) => /e-?commerce/i.test(`${p.category} ${p.industry}`),
  restaurants: (p) => /restaurant|food|hospitality/i.test(p.industry),
  "real-estate": (p) => /real ?estate|property/i.test(p.industry),
};

export const projectsForIndustry = (projects, slug) =>
  INDUSTRY_MATCH[slug] ? projects.filter(INDUSTRY_MATCH[slug]) : [];

const SERVICE_MATCH = {
  "website-development": /website|web app/i,
  "mobile-app-development": /mobile/i,
  "social-media-marketing": /marketing/i,
  "ecommerce-development": /e-?commerce/i,
};

export const projectsForService = (projects, slug) =>
  SERVICE_MATCH[slug] ? projects.filter((p) => SERVICE_MATCH[slug].test(p.category)) : [];
