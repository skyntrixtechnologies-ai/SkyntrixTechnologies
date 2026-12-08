// Vercel Routing Middleware: answer with a real HTTP 404 for pages that do not
// exist. The body is still the app, which renders its own "not found" screen.
// If the API cannot be reached, the request passes through (never 404 on outage).
import { industryPages } from "./src/data/industries.js";
import { locationPages } from "./src/data/locations.js";
import { publicRoutes } from "./src/lib/publicRoutes.js";

export const config = { matcher: ["/sitemap.xml", "/((?!api|assets|.*\\..*).*)"] };

const SITE_URL = (process.env.VITE_SITE_URL || "https://www.skyntrixtechnologies.in").replace(/\/$/, "");

const API = (process.env.VITE_API_URL || "https://skyntrixtechnologies.onrender.com/api").replace(/\/$/, "");

const STATIC_PAGES = new Set([
  "/", "/about", "/services", "/portfolio", "/pricing", "/solutions",
  "/blog", "/careers", "/contact", "/privacy", "/terms", "/unsubscribe",
]);

const LIVE = {
  services: "/services?limit=100",
  portfolio: "/portfolio",
  blog: "/blogs?limit=100", // the list endpoint, so views are not counted twice
};

async function liveSlugExists(section, slug) {
  const res = await fetch(`${API}${LIVE[section]}`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const body = await res.json();
  if (body.data.some((item) => item.slug === slug)) return true;
  if (body.meta?.hasNextPage) throw new Error("List is incomplete");
  return false;
}

export async function pageExists(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (STATIC_PAGES.has(path)) return true;
  if (path === "/admin" || path.startsWith("/admin/") || /^\/invoice\/[^/]+$/.test(path)) return true;

  const [, section, slug, extra] = path.split("/");
  if (!slug || extra) return false;
  if (section === "industries") return industryPages.some((p) => p.slug === slug);
  if (section === "locations") return locationPages.some((p) => p.slug === slug);
  if (!Object.hasOwn(LIVE, section)) return false;
  try {
    return await liveSlugExists(section, decodeURIComponent(slug));
  } catch {
    return true;
  }
}

// Every published record; the public API never returns drafts or archived items.
async function listAll(path) {
  const items = [];
  for (let page = 1; page <= 50; page++) {
    const res = await fetch(`${API}${path}?limit=100&page=${page}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const body = await res.json();
    items.push(...body.data);
    if (!body.meta?.hasNextPage) break;
  }
  return items;
}

const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function sitemap() {
  try {
    const [services, projects, articles] = await Promise.all(["/services", "/portfolio", "/blogs"].map(listAll));
    const updated = new Map([
      ...services.map((s) => [`/services/${s.slug}`, s.updatedAt]),
      ...projects.map((p) => [`/portfolio/${p.slug}`, p.updatedAt]),
      ...articles.map((a) => [`/blog/${a.slug}`, a.updatedAt]),
    ]);
    const urls = publicRoutes({ services, projects, articles }).map((route) => {
      const lastmod = updated.get(route) ? `<lastmod>${String(updated.get(route)).slice(0, 10)}</lastmod>` : "";
      return `  <url><loc>${xml(SITE_URL + route)}</loc>${lastmod}</url>`;
    });
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
      { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } }
    );
  } catch {
    // Crawlers retry a 503; a partial sitemap would look like removed pages.
    return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "Retry-After": "300" } });
  }
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === "/sitemap.xml") return sitemap();
  if (await pageExists(url.pathname)) return undefined;
  const app = await fetch(new URL("/app.html", url));
  return new Response(app.body, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}
