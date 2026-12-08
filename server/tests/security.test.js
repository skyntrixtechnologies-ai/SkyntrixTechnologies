// Phase 1 security tests. No database: model lookups are stubbed, so nothing
// here can read or write real data.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_SECRET: crypto.randomBytes(32).toString("hex"),
  REFRESH_TOKEN_SECRET: crypto.randomBytes(32).toString("hex"),
  MONGODB_URI: "mongodb://127.0.0.1:1/never-connected",
  WHATSAPP_WEBHOOK_APP_SECRET: "",
  UPLOADS_URL: "http://localhost:5000",
  RATE_LIMIT_MAX: "1000",
});

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { default: app } = await import("../app.js");
const { default: Admin, rolePermissions } = await import("../models/Admin.model.js");
const { default: Career } = await import("../models/Career.model.js");
const { default: Invoice } = await import("../models/Invoice.model.js");
const { default: AuditLog } = await import("../models/AuditLog.model.js");
const { signUploadUrl, createShareToken } = await import("../utils/documentAccess.js");
const { generateAccessToken } = await import("../services/token.service.js");
const { secretProblems } = await import("../config/secrets.js");

const admins = Object.fromEntries(
  ["super-admin", "admin", "editor", "content-manager"].map((role, i) => {
    const _id = `65000000000000000000000${i}`;
    return [role, { _id, role, isActive: true, email: `${role}@test.invalid`, permissions: rolePermissions(role), changedPasswordAfter: () => false }];
  })
);
Admin.findById = (id) => ({ select: async () => Object.values(admins).find((a) => a._id === id) });
AuditLog.create = async () => ({});

const fixture = path.join(root, "uploads", "invoices", "TEST-FIXTURE.pdf");
const image = path.join(root, "uploads", "test-fixture.png");
let server, base;

before(async () => {
  fs.mkdirSync(path.dirname(fixture), { recursive: true });
  fs.writeFileSync(fixture, "%PDF-test");
  fs.writeFileSync(image, "png");
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(fixture, { force: true });
  fs.rmSync(image, { force: true });
});

const call = (url, { role, method = "GET", body, headers = {} } = {}) =>
  fetch(base + url, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(role ? { Authorization: `Bearer ${generateAccessToken(admins[role]._id, role)}` } : {}),
      ...headers,
    },
    body: typeof body === "string" ? body : body && JSON.stringify(body),
  });
const local = (url) => new URL(url, base).pathname + new URL(url, base).search;
const ID = "650000000000000000000099";

test("client PDFs are not reachable without a signature", async () => {
  for (const url of ["/uploads/invoices/TEST-FIXTURE.pdf", "/uploads/invoices%2FTEST-FIXTURE.pdf", "/uploads//invoices/TEST-FIXTURE.pdf"]) {
    assert.equal((await call(url)).status, 403, url);
  }
});

test("a signed URL works, even with a cache-busting query", async () => {
  const url = local(signUploadUrl("http://localhost:5000/uploads/invoices/TEST-FIXTURE.pdf"));
  const res = await call(`${url}?v=123`);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "%PDF-test");
});

test("expired, altered and re-targeted signatures are rejected", async () => {
  const good = local(signUploadUrl("/uploads/invoices/TEST-FIXTURE.pdf"));
  assert.equal((await call(local(signUploadUrl("/uploads/invoices/TEST-FIXTURE.pdf", -1)))).status, 403);
  assert.equal((await call(good.replace(/\.(.)/, (m, c) => `.${c === "A" ? "B" : "A"}`))).status, 403);
  assert.equal((await call(good.replace("TEST-FIXTURE", "OTHER"))).status, 403);
});

test("website images stay public", async () => {
  assert.equal((await call("/uploads/test-fixture.png")).status, 200);
});

test("public invoice page needs a valid share token", async () => {
  Invoice.findById = () => ({ lean: async () => ({ invoiceNumber: "T-1", status: "sent", pdfUrl: "/uploads/invoices/TEST-FIXTURE.pdf" }) });
  assert.equal((await call(`/api/invoices/share/${ID}`)).status, 404);
  assert.equal((await call(`/api/invoices/share/${ID}?t=${createShareToken("650000000000000000000098")}`)).status, 404);
  assert.equal((await call(`/api/invoices/share/${ID}?t=${createShareToken(ID, -1)}`)).status, 404);
  const res = await call(`/api/invoices/share/${ID}?t=${createShareToken(ID)}`);
  assert.equal(res.status, 200);
  assert.match((await res.json()).data.pdfUrl, /\/uploads\/s\//);
});

test("authenticated download endpoints reject anonymous requests", async () => {
  for (const type of ["invoices", "quotations", "receipts"]) {
    assert.equal((await call(`/api/${type}/${ID}/download`)).status, 401, type);
  }
});

test("writes are refused without the matching permission", async () => {
  const cases = [
    ["content-manager", "DELETE", `/api/leads/admin/${ID}`],
    ["editor", "DELETE", `/api/services/admin/${ID}`],
    ["editor", "DELETE", `/api/newsletter/admin/${ID}`],
    ["editor", "POST", "/api/lead-contacts/bulk-delete"],
    ["content-manager", "PUT", "/api/settings/admin"],
    ["editor", "PUT", "/api/settings/admin"],
    ["editor", "POST", "/api/receipts/generate"],
    ["content-manager", "POST", `/api/receipts/${ID}/resend`],
    ["editor", "POST", `/api/invoices/${ID}/mark-paid`],
    ["editor", "GET", "/api/auth/admins"],
  ];
  for (const [role, method, url] of cases) {
    assert.equal((await call(url, { role, method })).status, 403, `${role} ${method} ${url}`);
  }
});

test("job applications keep only allowed fields", async () => {
  let saved;
  Career.create = async (doc) => ((saved = doc), { _id: ID, ...doc });
  const res = await call("/api/careers/apply", {
    method: "POST",
    body: { name: "A Person", email: "a@test.invalid", status: "hired", notes: "x", resume: "https://evil.invalid/x" },
  });
  assert.equal(res.status, 201);
  assert.deepEqual(Object.keys(saved).sort(), ["email", "name"]);
  assert.deepEqual((await res.json()).data, { id: ID });
});

test("invalid job applications are rejected", async () => {
  for (const body of [{}, { name: "A", email: "nope" }, { name: "A", email: "a@test.invalid", portfolio: "javascript:alert(1)" }]) {
    assert.equal((await call("/api/careers/apply", { method: "POST", body })).status, 400, JSON.stringify(body));
  }
});

test("webhook rejects events when no app secret is configured", async () => {
  const res = await call("/api/whatsapp/webhook", { method: "POST", body: { entry: [] } });
  assert.equal(res.status, 503);
});

test("weak or missing secrets are reported", () => {
  assert.equal(secretProblems({}).length, 2);
  assert.ok(secretProblems({ JWT_SECRET: "skyntrix-jwt-secret", REFRESH_TOKEN_SECRET: "skyntrix-refresh-secret" }).length >= 2);
});

test("content without publish permission is saved as a draft", async () => {
  const { limitPublishing } = await import("../middleware/enforcePermissions.middleware.js");
  const run = (role, method, body) => (limitPublishing({ admin: admins[role], method, body }, {}, () => {}), body);
  assert.equal(run("content-manager", "POST", {}).status, "draft");
  assert.equal(run("content-manager", "PUT", { status: "published" }).status, undefined);
  assert.equal(run("editor", "POST", { status: "published" }).status, "published");
});
