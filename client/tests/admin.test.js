import { test } from "node:test";
import assert from "node:assert/strict";
import { dedupeInFlight } from "../src/lib/dedupeInFlight.js";
import { createSessionRetry } from "../src/lib/sessionRetry.js";
import { applySettings } from "../src/lib/applySettings.js";

test("identical writes in flight are sent once; later ones are sent again", async () => {
  let sent = 0;
  const post = dedupeInFlight("post", async () => ++sent);
  await Promise.all([post("/a", { x: 1 }), post("/a", { x: 1 }), post("/a", { x: 2 })]);
  assert.equal(sent, 2);
  await post("/a", { x: 1 });
  assert.equal(sent, 3);
});

const harness = (refreshFails = false) => {
  const state = { token: "old", refreshes: 0, ended: 0 };
  const retry = createSessionRetry({
    getToken: () => state.token,
    refresh: async () => {
      state.refreshes++;
      if (refreshFails) throw new Error("no cookie");
      state.token = "new";
    },
    send: async (config) => config.url,
    endSession: () => { state.ended++; state.token = null; },
  });
  const failed = (url) => ({ url, headers: { Authorization: "Bearer old" } });
  return { state, retry, failed };
};

test("parallel 401s share one refresh and are resent", async () => {
  const { state, retry, failed } = harness();
  const results = await Promise.all([retry(failed("/a")), retry(failed("/b"))]);
  assert.deepEqual(results.map((r) => r.value), ["/a", "/b"]);
  assert.equal(state.refreshes, 1);
  assert.equal(state.ended, 0);
});

test("a failed refresh ends the session, and login errors are left alone", async () => {
  const { state, retry, failed } = harness(true);
  assert.equal(await retry(failed("/auth/login")), null);
  assert.equal(state.ended, 0);
  assert.equal(await retry(failed("/a")), null);
  assert.equal(state.ended, 1);
});

test("settings apply only when approved and non-empty, and can be switched off", () => {
  const site = { email: "built-in@x.in", phone: "1", address: { full: "Madurai" }, social: { github: "g" } };
  applySettings(site, { company: { email: "ignored" } }); // old API shape
  applySettings(site, null);
  assert.equal(site.email, "built-in@x.in");
  applySettings(site, { published: true, company: { email: "new@x.in", phone: "", address: "Chennai" }, social: {} });
  assert.deepEqual([site.email, site.phone, site.address.full, site.social.github], ["new@x.in", "1", "Chennai", "g"]);
  applySettings(site, { published: false });
  assert.deepEqual([site.email, site.address.full], ["built-in@x.in", "Madurai"]);
});
