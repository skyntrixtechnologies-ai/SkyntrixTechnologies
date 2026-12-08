import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { loadAnalytics, readConsent, saveConsent, OPEN_CONSENT_EVENT } from "../lib/analytics";

export default function ConsentBanner() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  // Decided after mount, so pre-rendered pages never contain the banner.
  useEffect(() => {
    setVisible(!readConsent());
    const reopen = () => setVisible(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  useEffect(() => loadAnalytics(pathname), [pathname]);

  if (!visible) return null;

  const choose = (value) => {
    saveConsent(value);
    loadAnalytics(pathname);
    setVisible(false);
  };

  return (
    <section aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl border border-ink/10 bg-white p-4 shadow-soft sm:flex sm:items-center sm:gap-4">
      <p className="text-sm text-ink/70">
        We use Google Analytics cookies to understand how this site is used, only if you agree.{" "}
        <Link to="/privacy" className="font-semibold text-primary underline">Privacy policy</Link>
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button type="button" onClick={() => choose("denied")} className="btn-secondary !px-4 !py-2 text-sm">Decline</button>
        <button type="button" onClick={() => choose("granted")} className="btn-primary !px-4 !py-2 text-sm">Accept</button>
      </div>
    </section>
  );
}
