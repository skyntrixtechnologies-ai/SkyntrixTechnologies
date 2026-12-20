// Central seasonal configuration for the Christmas 2026 campaign.
// To retire the campaign: set `enabled: false` (or just let `endDate` pass).
// To remove it from the codebase entirely, see docs/christmas-2026.md.
export const CHRISTMAS_CONFIG = {
  enabled: true,
  campaignId: "xmas-2026",
  // Campaign dates are wall-clock dates in India (IST, UTC+05:30, no daylight saving).
  timezone: "Asia/Kolkata",
  utcOffset: "+05:30",
  startDate: "2026-12-19", // first day, from 00:00 IST
  endDate: "2026-12-26", // last day, until 23:59:59 IST (inclusive)
  christmasDate: "2026-12-25", // countdown target, 00:00 IST
  features: {
    snowfall: true,
    snowToggle: true,
    greetingPopup: true,
    giftBox: true,
    countdown: true,
    logoDecoration: true,
    christmasLights: true,
    footerGreeting: true,
    heroDecoration: true,
    festiveBanner: true
  }
};

const at = (date, time, c) => Date.parse(`${date}T${time}${c.utcOffset}`);

export const campaignStart = (c = CHRISTMAS_CONFIG) => at(c.startDate, "00:00:00", c);
export const campaignEnd = (c = CHRISTMAS_CONFIG) => at(c.endDate, "23:59:59.999", c);
export const christmasMoment = (c = CHRISTMAS_CONFIG) => at(c.christmasDate, "00:00:00", c);

export function isCampaignActive(now = Date.now(), c = CHRISTMAS_CONFIG) {
  if (!c.enabled) return false;
  return now >= campaignStart(c) && now <= campaignEnd(c);
}

/** Time left until Christmas morning (IST). `done` once it has arrived. */
export function getCountdown(now = Date.now(), c = CHRISTMAS_CONFIG) {
  const ms = christmasMoment(c) - now;
  if (ms <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  const s = Math.floor(ms / 1000);
  return {
    done: false,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60
  };
}

// Visitor preferences (popup seen, snow on/off), scoped to this campaign so they reset next year.
const key = (name, c) => `skyntrix_${c.campaignId}_${name}`;

export function readPref(name, c = CHRISTMAS_CONFIG) {
  try {
    return window.localStorage.getItem(key(name, c));
  } catch {
    return null; // private mode / storage blocked
  }
}

export function writePref(name, value, c = CHRISTMAS_CONFIG) {
  try {
    window.localStorage.setItem(key(name, c), value);
  } catch {
    /* ignore: the preference just won't persist */
  }
}
