// Phase 6 behaviour against the local build with a mocked API.
import { test, expect } from "@playwright/test";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
const answer = (page, path, body, sent) =>
  page.route(`http://localhost:4319/api${path}`, (route) => {
    if (route.request().method() === "POST") sent.push(route.request().postData() || "");
    return route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  });

const watchAnalytics = async (page) => {
  const hits = [];
  await page.route("https://www.googletagmanager.com/**", (route) => {
    hits.push(route.request().url());
    return route.fulfill({ body: "" });
  });
  return hits;
};

test("analytics waits for consent and stays off after declining", async ({ page }) => {
  const hits = await watchAnalytics(page);
  await page.goto("/about");
  const banner = page.getByRole("region", { name: "Cookie consent" });
  await expect(banner).toBeVisible();
  expect(hits).toEqual([]);
  await banner.getByRole("button", { name: "Decline" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Cookie settings" })).toBeVisible();
  await expect(banner).toHaveCount(0);
  expect(hits).toEqual([]);

  await page.getByRole("button", { name: "Cookie settings" }).click();
  await banner.getByRole("button", { name: "Accept" }).click();
  await expect.poll(() => hits.length).toBe(1);
});

test("the consultation popup traps focus, closes on Escape and returns focus", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("skyntrix_analytics_consent", "denied"));
  await page.goto("/pricing");
  const opener = page.getByRole("main").getByRole("button", { name: /get started|consult|quote|choose/i }).first();
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("careers: a PDF is required, then the application is sent", async ({ page }) => {
  const sent = [];
  await answer(page, "/careers/apply", { message: "ok" }, sent);
  await page.goto("/careers");
  await page.getByLabel("Full name").fill("Test Person");
  await page.getByLabel("Email *").fill("t@test.invalid");
  const file = page.locator('input[name="resume"]');
  await file.setInputFiles({ name: "cv.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByRole("alert")).toContainText("PDF");
  expect(sent).toHaveLength(0);
  await file.setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  await page.getByRole("button", { name: "Send application" }).click();
  await expect(page.getByRole("status")).toContainText("received");
  expect(sent).toHaveLength(1);
});

test("unsubscribe needs a button press and hides the token", async ({ page }) => {
  const sent = [];
  const hits = await watchAnalytics(page);
  await page.addInitScript(() => localStorage.setItem("skyntrix_analytics_consent", "granted"));
  await answer(page, "/newsletter/unsubscribe", { message: "You have been unsubscribed." }, sent);
  await page.goto("/unsubscribe?t=abc.def");
  await expect(page).toHaveURL(/\/unsubscribe$/);
  expect(sent).toHaveLength(0);
  await page.getByRole("button", { name: "Unsubscribe me" }).click();
  await expect(page.getByRole("status")).toContainText("unsubscribed");
  expect(JSON.parse(sent[0])).toEqual({ token: "abc.def" });
  expect(hits).toEqual([]);
});

test("every phone link dials with the country code", async ({ page }) => {
  for (const path of ["/", "/contact", "/locations/madurai"]) {
    await page.goto(path);
    const links = await page.locator('a[href^="tel:"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    for (const href of links) expect(href, path).toMatch(/^tel:\+91\d{10}$/);
  }
});

test("public pages do not download the admin panel", async ({ page }) => {
  const scripts = [];
  page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(scripts.filter((url) => url.includes("AdminRoutes"))).toEqual([]);
  await page.goto("/admin/login");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect(scripts.some((url) => url.includes("AdminRoutes"))).toBe(true);
});
