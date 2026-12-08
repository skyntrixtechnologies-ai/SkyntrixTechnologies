// Local stand-in for the public API, used to build and test pre-rendered pages.
import http from "node:http";

import { content } from "./content.mjs";

http.createServer((req, res) => {
  const [, , name, , slug] = new URL(req.url, "http://x").pathname.split("/");
  const list = content[name];
  const data = slug ? list?.find((item) => item.slug === slug) : list;
  res.writeHead(data ? 200 : 404, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" });
  res.end(JSON.stringify({ data: data || null, meta: { hasNextPage: false } }));
}).listen(4319);
