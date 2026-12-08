// Run with: npm test (in client/). The API is stubbed.
import { test } from "node:test";
import assert from "node:assert/strict";
import middleware, { pageExists } from "../middleware.js";

const api = (data, { ok = true } = {}) => {
  globalThis.fetch = async (url) =>
    String(url).endsWith("/app.html")
      ? new Response("<app>")
      : ok ? Response.json({ data }) : new Response("", { status: 500 });
};
const run = (path) => middleware(new Request(`https://site.test${path}`));

test("known slugs pass and unknown slugs return HTTP 404", async () => {
  api([{ slug: "real" }]);
  for (const section of ["services", "portfolio", "blog"]) {
    assert.equal(await run(`/${section}/real`), undefined);
    assert.equal((await run(`/${section}/missing`)).status, 404);
  }
});

test("unknown routes, industries, locations and authors return 404", async () => {
  api([]);
  for (const p of ["/nope", "/industries/nope", "/locations/nope", "/authors/arjun-skyntrix", "/portfolio/a/b", "/constructor/x"]) {
    assert.equal((await run(p)).status, 404, p);
  }
});

test("static, admin and invoice routes pass", async () => {
  api([]);
  for (const p of ["/", "/pricing/", "/industries/education", "/locations/madurai", "/admin/login", "/invoice/abc"]) {
    assert.equal(await pageExists(p), true, p);
  }
});

test("an API outage never produces a 404", async () => {
  api([], { ok: false });
  assert.equal(await run("/portfolio/anything"), undefined);
});

test("sitemap lists published content only and escapes it", async () => {
  globalThis.fetch = async (url) => {
    const { pathname } = new URL(url);
    const data = pathname.endsWith("/services") ? [{ slug: "web", updatedAt: "2026-11-01T10:00:00Z" }]
      : pathname.endsWith("/portfolio") ? [{ slug: "a&b" }] : [];
    return Response.json({ data });
  };
  const res = await run("/sitemap.xml");
  assert.equal(res.status, 200);
  const xml = await res.text();
  assert.match(xml, /\/services\/web<\/loc><lastmod>2026-11-01</);
  assert.match(xml, /\/portfolio\/a&amp;b</);
  for (const excluded of ["/careers", "/privacy", "/terms", "/authors", "/solutions", "/admin", "/invoice", "/blog"]) {
    assert.ok(!xml.includes(`.in${excluded}`), excluded);
  }
});

test("sitemap answers 503 instead of a partial list when the API fails", async () => {
  api([], { ok: false });
  assert.equal((await run("/sitemap.xml")).status, 503);
});
