// Phase 6: careers upload and newsletter unsubscribe. No database or mail server.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

Object.assign(process.env, {
  NODE_ENV: "test",
  JWT_SECRET: crypto.randomBytes(32).toString("hex"),
  REFRESH_TOKEN_SECRET: crypto.randomBytes(32).toString("hex"),
  MONGODB_URI: "mongodb://127.0.0.1:1/never-connected",
  SMTP_HOST: "", SMTP_USER: "", SMTP_PASS: "",
  RATE_LIMIT_MAX: "1000", FORM_RATE_LIMIT_MAX: "1000",
});

const { default: app } = await import("../app.js");
const { default: Newsletter } = await import("../models/Newsletter.model.js");
const { default: Career } = await import("../models/Career.model.js");
const { createUnsubscribeToken, readUnsubscribeToken } = await import("../utils/unsubscribeToken.js");

let server, base;
before(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

const post = (url, body) =>
  fetch(base + url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("only a genuine token unsubscribes", async () => {
  const writes = [];
  Newsletter.updateOne = async (...args) => writes.push(args);
  const token = createUnsubscribeToken("reader@test.invalid");
  const forged = `${Buffer.from("other@test.invalid").toString("base64url")}.${token.split(".")[1]}`;
  for (const bad of [forged, "", "a.b", { $ne: null }]) {
    assert.equal((await post("/newsletter/unsubscribe", { token: bad })).status, 400);
  }
  assert.equal(writes.length, 0);
  assert.equal((await post("/newsletter/unsubscribe", { token })).status, 200);
  assert.deepEqual(writes, [[{ email: "reader@test.invalid" }, { isActive: false }]]);
  assert.equal(readUnsubscribeToken(token), "reader@test.invalid");
});

test("asking for a link does not reveal who is subscribed", async () => {
  const ask = async (found) => {
    Newsletter.findOne = async () => found;
    return (await (await post("/newsletter/unsubscribe/request", { email: "x@test.invalid" })).json()).message;
  };
  assert.equal(await ask({ isActive: true }), await ask(null));
});

test("a file that only claims to be a PDF is rejected", async () => {
  let created = 0;
  Career.create = async () => (created++, { _id: "1" });
  const form = new FormData();
  form.set("name", "Test");
  form.set("email", "t@test.invalid");
  form.set("resume", new Blob(["<html>"], { type: "application/pdf" }), "cv.pdf");
  assert.equal((await fetch(`${base}/careers/apply`, { method: "POST", body: form })).status, 400);
  assert.equal(created, 0);
});

test("the public enquiry form is validated on the server", async () => {
  const { default: Lead } = await import("../models/Lead.model.js");
  let created = 0;
  Lead.create = async (body) => (created++, { _id: "1", ...body });
  const good = { name: "Test", email: "t@test.invalid", service: "SEO", message: "Hello", source: "/contact" };
  for (const bad of [{}, { ...good, name: "" }, { ...good, email: "nope" }, { ...good, name: { $gt: "" } }, { ...good, message: "x".repeat(3001) }]) {
    assert.equal((await post("/leads", bad)).status, 400, JSON.stringify(bad).slice(0, 60));
  }
  assert.equal(created, 0);
  assert.equal((await post("/leads", good)).status, 201);
  assert.equal(created, 1);
});
