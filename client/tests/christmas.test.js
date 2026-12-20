import { test } from "node:test";
import assert from "node:assert/strict";
import { CHRISTMAS_CONFIG, isCampaignActive, getCountdown } from "../src/components/christmas/config.js";

const ist = (s) => Date.parse(`${s}+05:30`);

test("campaign is active only inside the IST window (end date inclusive)", () => {
  assert.equal(isCampaignActive(ist("2026-12-18T23:59:59")), false);
  assert.equal(isCampaignActive(ist("2026-12-19T00:00:00")), true);
  assert.equal(isCampaignActive(ist("2026-12-26T23:59:59")), true);
  assert.equal(isCampaignActive(ist("2026-12-27T00:00:00")), false);
});

test("a UTC instant is judged by IST, not UTC", () => {
  // 2026-12-18T19:00Z is already 2026-12-19 00:30 in India.
  assert.equal(isCampaignActive(Date.parse("2026-12-18T19:00:00Z")), true);
});

test("disabling the config switches everything off", () => {
  assert.equal(isCampaignActive(ist("2026-12-20T12:00:00"), { ...CHRISTMAS_CONFIG, enabled: false }), false);
});

test("countdown reaches zero at 00:00 IST on 25 December", () => {
  const c = getCountdown(ist("2026-12-24T22:58:55"));
  assert.deepEqual([c.done, c.days, c.hours, c.minutes, c.seconds], [false, 0, 1, 1, 5]);
  assert.equal(getCountdown(ist("2026-12-25T00:00:00")).done, true);
  assert.equal(getCountdown(ist("2026-12-26T10:00:00")).done, true);
});
