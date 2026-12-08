// Approximates Vercel locally: middleware first, then static files (including
// directory index.html), then the app shell. A real preview deploy is still needed.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.VITE_API_URL ||= "http://localhost:4319/api";
const { default: middleware, config } = await import("../../client/middleware.js");

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../client/build");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain", ".png": "image/png", ".svg": "image/svg+xml" };
const matchers = config.matcher.map((m) => new RegExp(`^${m}$`));
const isFile = (f) => fs.existsSync(f) && fs.statSync(f).isFile();

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:4318");
  if (matchers.some((m) => m.test(url.pathname))) {
    const response = await middleware(new Request(url));
    if (response) {
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(Buffer.from(await response.arrayBuffer()));
    }
  }
  const target = path.join(root, path.normalize(url.pathname));
  const file = [target, path.join(target, "index.html")].find(isFile) || path.join(root, "app.html");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
}).listen(4318);
