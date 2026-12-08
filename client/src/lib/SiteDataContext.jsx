import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchAll } from "./site-data";
import { preload } from "./preload";
import { applySettings } from "./applySettings";
import { SITE } from "../config/site";

const SiteDataContext = createContext({ data: null, loading: true, error: null });

export function useSiteData() {
  return useContext(SiteDataContext);
}

export function SiteDataProvider({ children }) {
  const [data, setData] = useState(() => {
    applySettings(SITE, preload().site?.settings);
    return preload().site || null;
  });
  const [loading, setLoading] = useState(() => !preload().site);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!preload().site) setLoading(true);
    try {
      const result = await fetchAll();
      applySettings(SITE, result.settings);
      // A failed refresh keeps content that is already on screen.
      setData((previous) => {
        if (!previous) return result;
        const next = { ...result, errors: { ...result.errors } };
        for (const key of Object.keys(result.errors)) {
          if (result.errors[key] && !previous.errors[key]) {
            next[key] = previous[key];
            next.errors[key] = false;
            if (key === "projects") next.categories = previous.categories;
          }
        }
        return next;
      });
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return <SiteDataContext.Provider value={{ data, loading, error, reload: load }}>{children}</SiteDataContext.Provider>;
}