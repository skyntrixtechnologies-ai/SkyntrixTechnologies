// Used only at build time by scripts/prerender.mjs.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import PublicShell from "./PublicShell";

export { fetchAll, toBlogPost } from "./lib/site-data";

export function render(url, preloaded) {
  globalThis.__PRELOAD__ = preloaded;
  const context = {};
  const html = renderToString(
    <HelmetProvider context={context}>
      <StaticRouter location={url}>
        <PublicShell />
      </StaticRouter>
    </HelmetProvider>
  );
  return { html, helmet: context.helmet };
}
