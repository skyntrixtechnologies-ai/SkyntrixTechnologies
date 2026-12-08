// Phase 7: every public route, blog routes, contact validation and mobile layout.
import { test, expect } from "@playwright/test";
import { content } from "./content.mjs";
import { industryPages } from "../../client/src/data/industries.js";
import { locationPages } from "../../client/src/data/locations.js";

const ROUTES = [
  "/", "/about", "/services", "/portfolio", "/pricing", "/solutions", "/blog", "/careers",
  "/contact", "/privacy", "/terms", "/unsubscribe",
  ...content.services.map((s) => `/services/${s.slug}`),
  ...content.portfolio.map((p) => `/portfolio/${p.slug}`),
  ...content.blogs.map((b) => `/blog/${b.slug}`),
  ...industryPages.map((p) => `/industries/${p.slug}`),
  ...locationPages.map((p) => `/locations/${p.slug}`),
];

test.beforeEach(async ({ page }) => {
  await page.route("https://www.googletagmanager.com/**", (route) => route.fulfill({ body: "" }));
  await page.addInitScript(() => sessionStorage.setItem("skyntrix_splash_seen", "1"));
});

for (const [device, viewport] of [["desktop", { width: 1366, height: 800 }], ["phone", { width: 360, height: 740 }], ["tablet", { width: 768, height: 1024 }]]) {
  test(`every public route renders and fits a ${device} screen`, async ({ page }) => {
    test.setTimeout(240000);
    await page.setViewportSize(viewport);
    const errors = [];
    page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
    for (const path of [...ROUTES, "/admin/login", "/admin/forgot-password"]) {
      const response = await page.goto(path);
      expect(response.status(), path).toBe(200);
      await expect(page.locator("h1").first(), path).toBeAttached();
      await expect(page.getByText("404", { exact: true }), path).toHaveCount(0);
      // Content wider than the screen can be scrolled sideways.
      const sideways = await page.evaluate(() => {
        window.scrollTo(500, 0);
        const moved = window.scrollX;
        window.scrollTo(0, 0);
        return moved;
      });
      expect(sideways, `${path} scrolls sideways`).toBe(0);
    }
    expect(errors).toEqual([]);
  });
}

test("unknown blog, industry, location and page addresses answer 404", async ({ request }) => {
  for (const path of ["/blog/missing", "/services/missing", "/portfolio/missing", "/industries/missing", "/locations/missing", "/nope"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("contact form: errors are shown and nothing is sent until valid", async ({ page }) => {
  const sent = [];
  await page.route("http://localhost:4319/api/leads", (route) => {
    if (route.request().method() === "POST") sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }, body: "{}" });
  });
  await page.goto("/contact");
  const form = page.getByRole("main").locator("form").first();
  const submit = form.getByRole("button", { name: "Send Project Inquiry" });
  await submit.click();
  await expect(form.getByText("Name is required")).toBeVisible();
  await expect(form.getByText("Enter a valid email")).toBeVisible();
  await expect(form.getByText("Select a service")).toBeVisible();
  expect(sent).toHaveLength(0);

  await form.getByLabel("Full name").fill("Test Person");
  await form.getByLabel("Email").fill("t@test.invalid");
  await form.getByLabel("Service needed").selectOption("SEO");
  await submit.click();
  await expect(page.getByText("Thank you!")).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ name: "Test Person", service: "SEO", source: "/contact" });
});
