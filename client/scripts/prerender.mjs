// Runs after `vite build`. Writes complete HTML for public pages so crawlers that
// do not run JavaScript receive the content, metadata and structured data.
// build/app.html stays an empty shell for every other route.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build, loadEnv } from "vite";
import { publicRoutes } from "../src/lib/publicRoutes.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "build");
const ssrDir = path.join(root, "build-ssr");

const shell = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
fs.writeFileSync(path.join(outDir, "app.html"), shell);

const env = loadEnv("production", root, "VITE_");
const API = (env.VITE_API_URL || "https://skyntrixtechnologies.onrender.com/api").replace(/\/$/, "");

await build({
  root,
  logLevel: "warn",
  ssr: { noExternal: ["react-helmet-async", "react-icons"] },
  build: { ssr: "src/entry-server.jsx", outDir: ssrDir, emptyOutDir: true },
});
const server = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

// JSON safe to place inside a <script> element.
const inline = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

try {
  const site = await server.fetchAll();
  if (Object.values(site.errors).some(Boolean)) throw new Error("the API did not return all content");

  const articles = [];
  for (let page = 1, more = true; more && page <= 20; page++) {
    const res = await fetch(`${API}/blogs?limit=100&page=${page}`, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`blog list failed (${res.status})`);
    const body = await res.json();
    articles.push(...body.data.map(server.toBlogPost));
    more = body.meta?.hasNextPage;
  }

  const routes = publicRoutes({ services: site.services, projects: site.projects, articles: articles.filter((a) => a.content) });
  for (const url of routes) {
    const article = articles.find((a) => url === `/blog/${a.slug}`);
    const preloaded = { site, ...(article ? { article } : {}), ...(url === "/blog" ? { articles } : {}) };
    const { html, helmet } = server.render(url, preloaded);
    const head = [helmet.title, helmet.meta, helmet.link, helmet.script].map((h) => h.toString()).join("");
    const page = shell
      .replace(/<title>[\s\S]*?<\/title>/, "")
      .replace(/<meta[^>]*data-rh="true"[^>]*>\s*/g, "")
      .replace("</head>", () => `${head}\n<noscript><style>#root [style*="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript>\n</head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${html}</div>\n<script>window.__PRELOAD__=${inline(preloaded)}</script>`);
    const file = path.join(outDir, url, "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page);
  }
  console.log(`Pre-rendered ${routes.length} pages.`);
} catch (error) {
  // An unreachable API must not block a deploy: the site still works client-side.
  console.warn(`WARNING: pages were NOT pre-rendered: ${error.message}`);
} finally {
  fs.rmSync(ssrDir, { recursive: true, force: true });
}
process.exit(0);
