// Admin screens against the local build; every API call is answered by the test.
import { test, expect } from "@playwright/test";

const json = (route, body, status = 200) =>
  route.fulfill({
    status,
    contentType: "application/json",
    headers: { "Access-Control-Allow-Origin": "http://localhost:4318", "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE" },
    body: JSON.stringify(body),
  });

const mockApi = async (page, handler) => {
  const calls = [];
  await page.route("http://localhost:4319/api/**", async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return json(route, {});
    const path = new URL(request.url()).pathname.replace("/api", "");
    calls.push({ method: request.method(), path, body: request.postData() || "" });
    const answer = await handler(path, request.method());
    return answer ? json(route, answer.body, answer.status) : route.fallback();
  });
  return calls;
};

test("password reset: request a link, then set a new password", async ({ page }) => {
  const analytics = [];
  page.on("request", (r) => r.url().includes("googletagmanager") && analytics.push(r.url()));
  const calls = await mockApi(page, (path) => ({
    body: path === "/auth/forgot-password" ? { message: "If that email exists, a reset link has been sent." } : { message: "ok" },
  }));

  await page.goto("/admin/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await page.getByLabel("Email").fill("someone@test.invalid");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("reset link has been sent");

  await page.goto(`/admin/reset-password?token=${"c".repeat(64)}`);
  await expect(page).toHaveURL(/\/admin\/reset-password$/);
  await page.getByLabel("New password").fill("new-password-123");
  await page.getByLabel("Confirm password").fill("different-123456");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByRole("alert")).toContainText("do not match");
  await page.getByLabel("Confirm password").fill("new-password-123");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page.getByRole("status")).toContainText("Password updated");

  expect(JSON.parse(calls.find((c) => c.path === "/auth/reset-password").body).token).toBe("c".repeat(64));
  expect(analytics).toEqual([]);
});

test("portfolio editor: preview, draft default, one request, modal closes", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const calls = await mockApi(page, async (path, method) => {
    if (path === "/auth/me") return { body: { data: { _id: "1", name: "Test", email: "a@test.invalid", role: "super-admin", permissions: {} } } };
    if (path === "/portfolio/admin" && method === "POST") {
      await new Promise((r) => setTimeout(r, 400));
      return { body: { data: {} }, status: 201 };
    }
    return { body: { data: [] } };
  });
  await page.addInitScript(() => localStorage.setItem("skyntrix_admin_token", "test"));

  await page.goto("/admin/portfolio");
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Title").fill("A project");
  await page.locator('input[type="file"]').first().setInputFiles({ name: "t.png", mimeType: "image/png", buffer: Buffer.from("png") });
  await expect(page.getByAltText("Thumbnail preview")).toHaveAttribute("src", /^blob:/);
  await page.getByRole("button", { name: "Save" }).dblclick();
  await expect(page.getByRole("button", { name: "Save" })).toHaveCount(0);

  const posts = calls.filter((c) => c.method === "POST" && c.path === "/portfolio/admin");
  expect(posts).toHaveLength(1);
  expect(posts[0].body).toContain("draft");
  expect(errors).toEqual([]);
});

test("approved contact settings reach the public site", async ({ page }) => {
  await mockApi(page, (path) =>
    path === "/settings" ? { body: { data: { published: true, company: { email: "approved@test.invalid" }, social: {} } } } : null
  );
  await page.goto("/contact");
  await expect(page.getByText("approved@test.invalid").first()).toBeVisible();
});
