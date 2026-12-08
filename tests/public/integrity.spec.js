import { test, expect } from "@playwright/test";

const project = {
  slug: "real-project", title: "Real Project", category: "Business Website", industry: "Real Estate",
  featured: true, overview: "Overview text", github: "https://github.com/example/repo",
  images: ["https://img.test/1.png", "https://img.test/2.png"],
};
const service = { slug: "website-development", title: "Website Development", short: "Sites" };

async function mockApi(page, { down = false, empty = false } = {}) {
  await page.addInitScript(() => {
    sessionStorage.setItem("skyntrix_splash_seen", "1");
    // These tests exercise client-side states, so ignore data embedded at build time.
    Object.defineProperty(window, "__PRELOAD__", { value: undefined, writable: false });
  });
  await page.route(/googletagmanager|fonts\.g|img\.test/, (r) => r.abort());
  await page.route("http://localhost:4319/**", (route) => {
    if (down) return route.fulfill({ status: 500, json: {} });
    const path = new URL(route.request().url()).pathname;
    const data = empty ? [] : path.endsWith("/portfolio") ? [project] : path.endsWith("/services") ? [service] : [];
    return route.fulfill({ json: { data }, headers: { "Access-Control-Allow-Origin": "*" } });
  });
}

const heading = (page, name) => page.getByRole("heading", { name });

test("unknown project and service slugs show not found, not the first item", async ({ page }) => {
  await mockApi(page);
  await page.goto("/portfolio/missing");
  await expect(page).toHaveTitle(/Project Not Found/);
  await expect(page.getByText("Real Project")).toHaveCount(0);
  await page.goto("/services/missing");
  await expect(page).toHaveTitle(/Service Not Found/);
});

test("project page shows its gallery and GitHub link", async ({ page }) => {
  await mockApi(page);
  await page.goto("/portfolio/real-project");
  await expect(heading(page, "Real Project")).toBeVisible();
  await expect(page.getByRole("img", { name: /screenshot/ })).toHaveCount(2);
  await expect(page.getByRole("link", { name: "View on GitHub" })).toHaveAttribute("href", project.github);
});

test("an API failure shows an error state and no sample content", async ({ page }) => {
  await mockApi(page, { down: true });
  for (const path of ["/portfolio", "/portfolio/real-project", "/services", "/services/website-development"]) {
    await page.goto(path);
    await expect(page.getByRole("alert").getByText(/couldn.t load/), path).toBeVisible();
    await expect(page.getByText(/MediPulse|Zeva|Growthly/), path).toHaveCount(0);
  }
});

test("an empty portfolio shows an empty state", async ({ page }) => {
  await mockApi(page, { empty: true });
  await page.goto("/portfolio");
  await expect(page.getByText("Case studies will be published here soon.")).toBeVisible();
});

test("industry and location pages link live projects", async ({ page }) => {
  await mockApi(page);
  for (const path of ["/industries/real-estate", "/locations/madurai"]) {
    await page.goto(path);
    await expect(page.locator('a[href="/portfolio/real-project"]'), path).toBeVisible();
  }
  await page.goto("/industries/education");
  await expect(page.locator('a[href^="/portfolio/"]')).toHaveCount(0);
});

test("home and other public pages render without errors", async ({ page }) => {
  await mockApi(page);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/about", "/services", "/services/website-development", "/portfolio", "/pricing", "/blog", "/contact", "/careers"]) {
    await page.goto(path);
    await expect(page.locator("h1").first(), path).toBeVisible();
  }
  await page.goto("/authors/arjun-skyntrix");
  await expect(page).toHaveTitle(/Author Not Found/);
  expect(errors).toEqual([]);
});
