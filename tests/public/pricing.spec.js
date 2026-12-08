import { test, expect } from "@playwright/test";

// Approved starting prices. Update together with client/src/config/prices.js.
const WEBSITE = "₹9,999";
const APP = "₹15,000";

test("pre-rendered pages quote only the approved starting prices", async ({ request }) => {
  const pages = ["/", "/pricing", "/services", "/services/website-development", "/industries/ecommerce",
    "/industries/restaurants", "/industries/small-business", "/locations/madurai"];
  for (const route of pages) {
    const html = await (await request.get(route)).text();
    expect(html, route).not.toContain("24,999");
    expect(html, route).toContain(WEBSITE);
  }
  const pricing = await (await request.get("/pricing")).text();
  expect(pricing).toContain(APP);
  const service = await (await request.get("/services/website-development")).text();
  expect(service).toContain('"price":"9999"');
});

test("choosing a plan prefills the enquiry form with the same price", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("skyntrix_splash_seen", "1"));
  await page.route(/googletagmanager|fonts\.g/, (r) => r.abort());
  await page.goto("/pricing");
  await page.getByRole("button", { name: "Choose This Plan" }).first().click();
  const message = await page.getByPlaceholder("Tell us about your project").inputValue();
  expect(message).toContain(`Static Website package (${WEBSITE}+)`);
});
