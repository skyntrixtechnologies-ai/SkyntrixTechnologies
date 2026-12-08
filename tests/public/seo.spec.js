import { test, expect } from "@playwright/test";

const SITE = "https://www.skyntrixtechnologies.in";
const PAGES = [
  "/", "/about", "/services", "/services/website-development", "/portfolio", "/portfolio/real-project",
  "/pricing", "/contact", "/blog", "/blog/real-article", "/industries/education", "/locations/madurai",
];
const count = (html, re) => (html.match(re) || []).length;
const schemas = (html) =>
  [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test("raw HTML has content, unique metadata and valid structured data", async ({ request }) => {
  const titles = new Set();
  const descriptions = new Set();
  for (const route of PAGES) {
    const html = await (await request.get(route)).text();
    expect(count(html, /<title[ >]/g), `${route} title`).toBe(1);
    expect(count(html, /<meta[^>]*name="description"/g), `${route} description`).toBe(1);
    expect(count(html, /<meta[^>]*name="robots"/g), `${route} robots`).toBe(1);
    expect(count(html, /rel="canonical"/g), `${route} canonical`).toBe(1);
    expect(html, route).toContain(`href="${SITE}${route}"`);
    expect(count(html, /<h1[ >]/g), `${route} h1`).toBe(1);

    titles.add(html.match(/<title[^>]*>([^<]*)</)[1]);
    descriptions.add(html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)[1]);

    const types = schemas(html).map((s) => String(s["@type"]));
    expect(types, route).toContain("Organization,LocalBusiness");
    expect(new Set(types).size, `${route} duplicate schema`).toBe(types.length);
    if (route !== "/") expect(types, route).toContain("BreadcrumbList");
    if (route.startsWith("/services/")) expect(types).toContain("Service");
    if (route.startsWith("/blog/")) expect(types).toContain("Article");
  }
  expect(titles.size).toBe(PAGES.length);
  expect(descriptions.size).toBe(PAGES.length);
});

test("pre-rendered article body is present and contains no executable content", async ({ request }) => {
  const html = await (await request.get("/blog/real-article")).text();
  const body = html.split("window.__PRELOAD__")[0];
  expect(body).toContain("Article body text.");
  expect(body).not.toContain("<script>alert");
  expect(body).not.toContain('href="javascript:');
});

test("pre-rendered pages load in the browser without errors or duplicate tags", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("skyntrix_splash_seen", "1"));
  await page.route(/googletagmanager|fonts\.g|img\.test/, (r) => r.abort());
  const errors = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const route of PAGES) {
    await page.goto(route);
    await expect(page.locator("h1").first(), route).toBeVisible();
    await expect(page.locator('meta[name="description"]'), route).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]'), route).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test("robots.txt lets OAI-SearchBot in and keeps private paths out", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  const group = robots.split(/\n\s*\n/).find((g) => g.includes("User-agent: OAI-SearchBot"));
  for (const line of ["Allow: /", "Disallow: /admin", "Disallow: /api/", "Disallow: /invoice/"]) expect(group).toContain(line);
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("missing pages answer 404 and the sitemap matches published content", async ({ request }) => {
  for (const route of ["/portfolio/missing", "/services/missing", "/blog/missing", "/nope"]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ""));
  expect(urls).toEqual(expect.arrayContaining(PAGES));
  for (const route of urls) {
    const res = await request.get(route);
    expect(res.status(), route).toBe(200);
    expect(await res.text(), route).not.toContain("noindex");
  }
});

test("site name signals: one WebSite on the homepage only, matching Organization and Open Graph", async ({ request, page }) => {
  const read = (html) => [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const home = await (await request.get("/")).text();
  const sites = read(home).filter((s) => s["@type"] === "WebSite");
  expect(sites).toHaveLength(1);
  expect(sites[0]).toMatchObject({
    name: "Skyntrix Technologies",
    alternateName: ["Skyntrix", "skyntrixtechnologies.in"],
    url: "https://www.skyntrixtechnologies.in/",
  });
  expect(read(await (await request.get("/about")).text()).filter((s) => s["@type"] === "WebSite")).toHaveLength(0);

  // After JavaScript runs there must still be exactly one of each.
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page).toHaveTitle("Skyntrix Technologies | Web Development & Digital Solutions");
  await expect(page.locator('meta[property="og:site_name"]')).toHaveCount(1);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Skyntrix Technologies");
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((all) => all.map((s) => String(JSON.parse(s.textContent)["@type"])));
  expect(types.filter((t) => t === "WebSite")).toHaveLength(1);
  expect(types.filter((t) => t.includes("Organization"))).toHaveLength(1);
});
