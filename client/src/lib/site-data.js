// Fetches live data from the API and maps records to the shapes the public
// components consume. There is no sample fallback: a failed request is reported
// in `errors` so pages can show an error state.
import { SERVICE_PRICE_FROM } from "../config/prices.js";
import { services as staticServices } from "../data/services";
import { API_URL } from "../config/site";

const API = (API_URL || "/api").replace(/\/$/, "");

async function get(path) {
  // Generous timeout: the API host can take a while to wake up.
  const res = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${path} failed (${res.status})`);
  return res.json();
}

function toService(s) {
  const fallback = staticServices.find((x) => x.slug === s.slug) || {};
  return {
    slug: s.slug,
    name: s.title || s.name,
    short: s.short,
    icon: s.icon || "globe",
    // The approved website and app prices win over anything typed in the admin.
    priceFrom: SERVICE_PRICE_FROM[s.slug] || s.priceFrom || "",
    overview: s.overview || "",
    features: s.features || [],
    technologies: s.technologies || [],
    benefits: s.benefits || [],
    workflow: s.workflow?.length ? s.workflow : fallback.workflow || [],
    faqs: s.faqs?.length ? s.faqs : fallback.faqs || [],
    heroImage: s.heroImage || "",
  };
}

function toProject(p, index) {
  return {
    id: p.slug || p._id || `project-${index}`,
    slug: p.slug,
    title: p.title,
    category: p.category || "Website",
    industry: p.industry || "",
    client: p.client || "",
    duration: p.duration || "",
    image: p.thumbnail || p.image || "",
    thumbnail: p.thumbnail || "",
    overview: p.overview || "",
    problem: p.problem || "",
    solution: p.solution || "",
    results: p.results || "",
    technologies: p.technologies || [],
    featured: !!p.featured,
    liveDemo: p.liveDemo || "",
    github: p.github || "",
    images: p.images || [],
    testimonial: p.testimonial && (p.testimonial.quote || p.testimonial.clientName || p.testimonial.author)
      ? { quote: p.testimonial.quote, author: p.testimonial.author, role: p.testimonial.role }
      : null,
  };
}

function toTestimonial(t) {
  const name = t.clientName || t.author || "";
  return {
    quote: t.review || t.quote || "",
    author: name,
    role: [t.designation, t.company].filter(Boolean).join(", "),
    avatar: name ? name.split(" ").map((w) => w[0]).join("").slice(0, 2) : "C",
    rating: t.rating || 5,
    image: t.image || "",
    // Admin-controlled: only testimonials marked "featured" are shown on the homepage.
    featured: !!t.featured,
  };
}

export function toBlogPost(b) {
  return {
    id: b.slug || b._id,
    slug: b.slug,
    title: b.title,
    category: b.category || "Insights",
    excerpt: b.excerpt || "",
    content: b.content || "",
    contentFormat: b.contentFormat || "markdown",
    author: b.author || "Skyntrix Team",
    authorId: b.authorId || "",
    date: b.publishedDate || b.createdAt,
    updatedAt: b.updatedAt || b.publishedDate || b.createdAt,
    readTime: b.readTime || "5 min",
    thumbnail: b.thumbnail || b.featuredImage || "",
    tags: b.tags || [],
    relatedServices: b.relatedServices || [],
    views: b.views || 0,
  };
}

export async function fetchAll() {
  const results = await Promise.allSettled([get("/services?limit=100"), get("/portfolio"), get("/testimonials"), get("/settings")]);
  const [services, projects, testimonials] = results.slice(0, 3).map((r) => (r.status === "fulfilled" ? r.value?.data || [] : []));
  const [servicesFailed, projectsFailed, testimonialsFailed] = results.map((r) => r.status === "rejected");

  return {
    // null (request failed) keeps whatever contact details are already shown.
    settings: results[3].status === "fulfilled" ? results[3].value?.data || null : null,
    services: services.map(toService),
    projects: projects.map(toProject),
    categories: ["All", ...new Set(projects.map((p) => p.category || "Website"))],
    testimonials: testimonials.map(toTestimonial),
    errors: { services: servicesFailed, projects: projectsFailed, testimonials: testimonialsFailed },
  };
}
