import { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";

/**
 * Lets a page opt out of shared site chrome (e.g. the global Footer on 404 pages).
 */
const PageChromeContext = createContext(null);

export function PageChromeProvider({ children }) {
  const [hideFooter, setHideFooter] = useState(false);
  const value = useMemo(() => ({ hideFooter, setHideFooter }), [hideFooter]);

  return <PageChromeContext.Provider value={value}>{children}</PageChromeContext.Provider>;
}

export function usePageChrome() {
  const context = useContext(PageChromeContext);
  if (!context) {
    throw new Error("usePageChrome must be used inside <PageChromeProvider>");
  }
  return context;
}

/** Hides the global footer while the calling component stays mounted. */
export function useHideFooter() {
  const { setHideFooter } = usePageChrome();

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);
}

/** Prevents the document from scrolling while the calling component stays mounted. */
export function useLockPageScroll() {
  useLayoutEffect(() => {
    const { documentElement, body } = document;
    const previousHtmlOverflow = documentElement.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    documentElement.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      documentElement.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, []);
}
