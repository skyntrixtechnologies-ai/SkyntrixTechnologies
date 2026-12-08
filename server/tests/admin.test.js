// Phase 5 admin tests. No database or mail server: model methods are stubbed.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_SECRET: crypto.randomBytes(32).toString("hex"),
  REFRESH_TOKEN_SECRET: crypto.randomBytes(32).toString("hex"),
  MONGODB_URI: "mongodb://127.0.0.1:1/never-connected",
  SMTP_HOST: "",
  SMTP_USER: "",
  SMTP_PASS: "",
  RATE_LIMIT_MAX: "1000",
  AUTH_RATE_LIMIT_MAX: "1000",
});

const { default: app } = await import("../app.js");
const { default: Admin } = await import("../models/Admin.model.js");
const { default: AuditLog } = await import("../models/AuditLog.model.js");
const { default: Service } = await import("../models/Service.model.js");
const { limitPublishing } = await import("../middleware/enforcePermissions.middleware.js");
const { toPublicSettings } = await import("../controllers/settings.controller.js");
const { generateAccessToken, generateRefreshToken, hashToken } = await import("../services/token.service.js");

const ID = "650000000000000000000001";
const user = {
  _id: ID, email: "admin@test.invalid", role: "super-admin", isActive: true, permissions: {},
  changedPasswordAfter: () => false, save: async () => {},
};
const query = (value) => Object.assign(Promise.resolve(value), { select: async () => value });
Admin.findById = () => query(user);
AuditLog.create = async () => ({});

let server, base;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const post = (url, body, headers = {}, method = "POST") =>
  fetch(base + url, { method, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const bearer = () => ({ Authorization: `Bearer ${generateAccessToken(ID, "super-admin")}` });

test("forgot password answers the same for known and unknown emails and stores only a hash", async () => {
  Admin.findOne = () => query(null);
  const unknown = await (await post("/api/auth/forgot-password", { email: "nobody@test.invalid" })).json();
  Admin.findOne = () => query(user);
  const known = await (await post("/api/auth/forgot-password", { email: user.email })).json();
  assert.equal(known.message, unknown.message);
  assert.equal(known.data, unknown.data);
  assert.match(user.resetPasswordToken, /^[0-9a-f]{64}$/);
});

test("reset password rejects missing, malformed and unknown tokens without a server error", async () => {
  Admin.findOne = async () => null;
  const password = "a-long-new-password";
  for (const token of [undefined, "short", { $ne: null }, "a".repeat(64)]) {
    const res = await post("/api/auth/reset-password", { token, password, confirmPassword: password });
    assert.ok([400, 422].includes(res.status), `${JSON.stringify(token)} -> ${res.status}`);
  }
});

test("a valid reset sets the password, ends sessions and clears the lockout", async () => {
  const token = "b".repeat(64);
  let filter;
  const target = { ...user, lockedUntil: new Date(Date.now() + 1000), failedLoginAttempts: 3, refreshToken: "x" };
  Admin.findOne = async (f) => ((filter = f), target);
  const res = await post("/api/auth/reset-password", { token, password: "new-password-123", confirmPassword: "new-password-123" });
  assert.equal(res.status, 200);
  assert.equal(filter.resetPasswordToken, hashToken(token));
  assert.equal(target.password, "new-password-123");
  assert.equal(target.refreshToken, undefined);
  assert.equal(target.lockedUntil, null);
  assert.equal(target.failedLoginAttempts, 0);
});

test("refresh uses the cookie only, rotates it and never returns it in the body", async () => {
  const token = generateRefreshToken(ID);
  user.refreshToken = hashToken(token);
  assert.equal((await post("/api/auth/refresh", { refreshToken: token })).status, 401);

  const res = await post("/api/auth/refresh", {}, { Cookie: `skyntrix_rt=${token}` });
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys((await res.json()).data), ["accessToken"]);
  assert.notEqual(user.refreshToken, hashToken(token));
  assert.equal((await post("/api/auth/refresh", {}, { Cookie: `skyntrix_rt=${token}` })).status, 401, "old token reused");
});

test("refresh is refused for deactivated accounts and after a password change", async () => {
  const token = generateRefreshToken(ID);
  const attempt = () => ((user.refreshToken = hashToken(token)), post("/api/auth/refresh", {}, { Cookie: `skyntrix_rt=${token}` }));
  user.isActive = false;
  assert.equal((await attempt()).status, 401);
  user.isActive = true;
  user.changedPasswordAfter = () => true;
  assert.equal((await attempt()).status, 401);
  user.changedPasswordAfter = () => false;
});

test("logout revokes the refresh token without a valid access token", async () => {
  const token = generateRefreshToken(ID);
  user.refreshToken = hashToken(token);
  Admin.findOne = async (f) => (f.refreshToken === user.refreshToken ? user : null);
  assert.equal((await post("/api/auth/logout", {}, { Cookie: `skyntrix_rt=${token}` })).status, 200);
  assert.equal(user.refreshToken, undefined);
});

test("the status endpoint rejects empty and unknown values", async () => {
  let written = 0;
  Service.findByIdAndUpdate = async () => (written++, { _id: ID });
  for (const status of ["", "nonsense", undefined]) {
    const res = await post(`/api/services/admin/${ID}/status`, { status }, bearer(), "PUT");
    assert.equal(res.status, 400, String(status));
  }
  assert.equal(written, 0);
  assert.equal((await post(`/api/services/admin/${ID}/status`, { status: "draft" }, bearer(), "PUT")).status, 200);
});

test("an empty status in a form is dropped instead of failing validation", () => {
  const req = { method: "PUT", admin: user, body: { status: "", title: "x" } };
  limitPublishing(req, {}, () => {});
  assert.deepEqual(req.body, { title: "x" });
});

test("public settings expose nothing until approved, then only filled contact fields", () => {
  const settings = {
    company: { email: "real@test.invalid", phone: "", name: "Ignored" },
    social: { linkedin: "https://linkedin.com/company/x", github: "javascript:alert(1)" },
    analytics: { googleAnalytics: "G-SECRET" },
    logo: { mainPublicId: "internal" },
  };
  assert.deepEqual(toPublicSettings(settings), { published: false, company: {}, social: {} });
  assert.deepEqual(toPublicSettings({ ...settings, publishToWebsite: true }), {
    published: true,
    company: { email: "real@test.invalid" },
    social: { linkedin: "https://linkedin.com/company/x" },
  });
});
