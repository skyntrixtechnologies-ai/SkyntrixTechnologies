// Google Analytics loads only after the visitor accepts, and never on URLs that
// can carry private tokens.
export const GA_ID = "G-MSRKHTQ3G2";
export const CONSENT_KEY = "skyntrix_analytics_consent";
export const OPEN_CONSENT_EVENT = "skyntrix:cookie-settings";
const PRIVATE_PATHS = ["admin", "invoice", "unsubscribe"];

export const readConsent = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
};

export const saveConsent = (value) => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  window[`ga-disable-${GA_ID}`] = value !== "granted";
  if (value !== "granted") removeCookies();
};

function removeCookies() {
  const host = window.location.hostname.replace("www.", "");
  for (const name of document.cookie.split(";").map((c) => c.split("=")[0].trim())) {
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=.${host}`]) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}

export function loadAnalytics(pathname = window.location.pathname) {
  if (readConsent() !== "granted" || PRIVATE_PATHS.includes(pathname.split("/")[1])) return;
  if (document.getElementById("ga-script")) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.id = "ga-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}
