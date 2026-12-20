import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CHRISTMAS_CONFIG, campaignEnd, campaignStart, isCampaignActive, readPref, writePref } from "./config";
import "./christmas.css";

const INACTIVE = { active: false, features: {}, snowOn: false, reducedMotion: false };
const ChristmasContext = createContext(INACTIVE);

/** Anything outside the provider (or outside the campaign) simply sees "inactive". */
export const useChristmas = () => useContext(ChristmasContext);

const HOUR = 3_600_000;

export function ChristmasProvider({ children }) {
  // Always false for the server render and first client render, so hydration matches
  // the prerendered HTML; the real answer is decided after mount.
  const [active, setActive] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);

  // Switch on at the start date and off again at the end date, even in a tab left open.
  useEffect(() => {
    let timer;
    const check = () => {
      const now = Date.now();
      const on = isCampaignActive(now);
      setActive(on);
      if (!on) setGiftOpen(false);
      const next = on ? campaignEnd() : now < campaignStart() ? campaignStart() : null;
      if (CHRISTMAS_CONFIG.enabled && next) timer = setTimeout(check, Math.min(next - now + 50, HOUR));
    };
    check();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setSnowOn(readPref("snow") !== "off");
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const toggleSnow = useCallback(() => {
    setSnowOn((on) => {
      writePref("snow", on ? "off" : "on");
      return !on;
    });
  }, []);

  const value = useMemo(
    () => ({ active, features: CHRISTMAS_CONFIG.features, snowOn, toggleSnow, reducedMotion, giftOpen, setGiftOpen }),
    [active, snowOn, toggleSnow, reducedMotion, giftOpen]
  );

  return <ChristmasContext.Provider value={value}>{children}</ChristmasContext.Provider>;
}

/** True when the campaign is running and the named feature is switched on in the config. */
export function useChristmasFeature(name) {
  const { active, features } = useChristmas();
  return active && Boolean(features[name]);
}
