// Controls who can fetch files from server/uploads.
// Public: images stored at the top level (the local fallback for website images).
// Everything else (invoices, quotations, receipts, resumes, attachments) needs a
// signed, expiring URL: /uploads/s/<expiry>.<signature>/<path>
// The signature sits in the path so callers can still append "?v=..." safely.
import crypto from "crypto";
import path from "path";
import { env } from "../config/env.js";

const PUBLIC_FILE = /^[\w-]+(\.[\w-]+)*\.(png|jpe?g|gif|webp|avif|svg)$/i;
const SIGNED_PATH = /^s\/(\d+)\.([A-Za-z0-9_-]+)\/(.+)$/;
const UPLOAD_URL = /^((?:https?:\/\/[^/\s]+)?\/uploads\/)(?:s\/\d+\.[A-Za-z0-9_-]+\/)?([^?#\s]+)(?:[?#]\S*)?$/;

const hmac = (value) =>
  crypto.createHmac("sha256", env.documentLinkSecret).update(value).digest("base64url");

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

const nowSeconds = () => Math.floor(Date.now() / 1000);

export const signUploadUrl = (url, ttlSeconds = env.documentLinkTtlSeconds) => {
  const match = typeof url === "string" && url.match(UPLOAD_URL);
  if (!match) return url;
  const [, prefix, file] = match;
  if (PUBLIC_FILE.test(file)) return url;
  const expires = nowSeconds() + ttlSeconds;
  return `${prefix}s/${expires}.${hmac(`file:${decodeURIComponent(file)}:${expires}`)}/${file}`;
};

// Express middleware mounted at /uploads, in front of express.static.
export const guardUploads = (req, res, next) => {
  let file;
  try {
    file = decodeURIComponent(req.path).replace(/^\/+/, "");
  } catch {
    return res.sendStatus(400);
  }
  if (PUBLIC_FILE.test(file)) return next();

  const match = file.match(SIGNED_PATH);
  if (match) {
    const [, expires, signature, target] = match;
    const normalised = path.posix.normalize(target);
    if (
      normalised === target &&
      !target.startsWith("..") &&
      !target.includes("\\") &&
      Number(expires) > nowSeconds() &&
      safeEqual(signature, hmac(`file:${target}:${expires}`))
    ) {
      req.url = `/${target.split("/").map(encodeURIComponent).join("/")}`;
      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      return next();
    }
  }
  return res.status(403).json({ success: false, statusCode: 403, message: "This link is invalid or has expired." });
};

// Token for the public invoice page: /invoice/<id>?t=<expiry>.<signature>
export const createShareToken = (invoiceId, ttlSeconds = env.invoiceShareTtlSeconds) => {
  const expires = nowSeconds() + ttlSeconds;
  return `${expires}.${hmac(`invoice:${invoiceId}:${expires}`)}`;
};

export const verifyShareToken = (invoiceId, token) => {
  const [expires, signature] = String(token || "").split(".");
  return Number(expires) > nowSeconds() && safeEqual(signature || "", hmac(`invoice:${invoiceId}:${expires}`));
};

const signDeep = (value) => {
  if (typeof value === "string") return signUploadUrl(value);
  if (Array.isArray(value)) return value.map(signDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, signDeep(v)]));
  }
  return value;
};

// Signs private file URLs in JSON sent to a logged-in admin.
export const signResponsesForAdmins = (req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body) => {
    if (!req.admin || body === undefined) return json(body);
    return json(signDeep(JSON.parse(JSON.stringify(body))));
  };
  next();
};
