import dotenv from "dotenv";
import { assertSecrets } from "./secrets.js";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const bool = (v) => v === "true";

// SITE_URL is the single source of truth for the public marketing-site domain.
// Every generated document (quotation/invoice/receipt PDFs) and WhatsApp
// message must read this value (directly, or via env.whatsapp.website below)
// instead of hardcoding the domain - that was the root cause of stale/old
// domains surviving a migration. Never fall back to a third-party deployment
// host (e.g. a *.vercel.app URL) here.
const SITE_URL = (process.env.SITE_URL || "https://www.skyntrixtechnologies.in").replace(/\/+$/, "");

assertSecrets();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  // BASE_URL is the canonical public origin for generated content (PDFs, etc.).
  // In production it is the app's public domain; in development it should be a
  // public tunnel (ngrok / Cloudflare Tunnel) so Meta can download attachments.
  baseUrl: process.env.BASE_URL || process.env.UPLOADS_URL || "http://localhost:5000",
  appUrl: process.env.APP_URL || "http://localhost:5173",
  uploadUrl: process.env.UPLOADS_URL || process.env.BASE_URL || "http://localhost:5000",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  adminUrl: process.env.ADMIN_URL || "http://localhost:5173",
  apiPrefix: process.env.API_PREFIX || "/api",
  isProd: process.env.NODE_ENV === "production",
  // Canonical public website URL (no trailing slash). Use this - or
  // env.whatsapp.website, which defaults from it - everywhere a document or
  // message needs to show/link the official site.
  siteUrl: SITE_URL,

  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skyntrix",
  databaseUrl: process.env.DATABASE_URL || "",

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    refreshSecret: process.env.REFRESH_TOKEN_SECRET,
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    cookieName: process.env.JWT_COOKIE_NAME || "skyntrix_at",
    refreshCookieName: process.env.REFRESH_COOKIE_NAME || "skyntrix_rt",
    refreshSameSite: ["lax", "strict", "none"].includes(process.env.REFRESH_COOKIE_SAMESITE)
      ? process.env.REFRESH_COOKIE_SAMESITE
      : "lax",
  },

  // Signed links to private files. Defaults to a key derived from JWT_SECRET.
  documentLinkSecret: process.env.DOCUMENT_LINK_SECRET || `documents:${process.env.JWT_SECRET}`,
  documentLinkTtlSeconds: (Number(process.env.DOCUMENT_LINK_TTL_HOURS) || 168) * 3600,
  invoiceShareTtlSeconds: (Number(process.env.INVOICE_SHARE_TTL_DAYS) || 30) * 86400,

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    folder: process.env.CLOUDINARY_FOLDER || "skyntrix",
  },

  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: bool(process.env.SMTP_SECURE),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.MAIL_FROM || "Skyntrix Technologies <no-reply@skyntrix.com>",
  },

  whatsapp: {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    apiVersion: process.env.WHATSAPP_API_VERSION || "v19.0",
    website: process.env.WHATSAPP_WEBSITE || `${SITE_URL}/`,
    // Webhook verification token (set on the Meta dashboard) + optional App
    // Secret used to verify x-hub-signature-256 on incoming events.
    webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || "",
    webhookAppSecret: process.env.WHATSAPP_WEBHOOK_APP_SECRET || "",
    // Pre-approved message template used to initiate a conversation when the
    // 24-hour customer service window is closed. Body must define exactly
    // {{1}} client name, {{2}} quotation no, {{3}} project, {{4}} total amount.
    quotationTemplateName: process.env.WHATSAPP_QUOTATION_TEMPLATE_NAME || "skyntrix_quotation",
    quotationTemplateLang: process.env.WHATSAPP_QUOTATION_TEMPLATE_LANG || "en",
    invoiceTemplateName: process.env.WHATSAPP_INVOICE_TEMPLATE_NAME || "skyntrix_invoice",
    invoiceTemplateLang: process.env.WHATSAPP_INVOICE_TEMPLATE_LANG || "en",
    receiptTemplateName: process.env.WHATSAPP_RECEIPT_TEMPLATE_NAME || "skyntrix_invoice",
    receiptTemplateLang: process.env.WHATSAPP_RECEIPT_TEMPLATE_LANG || "en",
  },

  // Always allow the local Vite dev origin, even if CORS_ORIGINS on the
  // deployed server was set to a production-only list - this is what lets
  // a local admin build talk to the live backend during development.
  corsOrigins: [
    ...new Set([
      "http://localhost:5173",
      ...(process.env.CORS_ORIGINS || "")
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
    ]),
  ],

  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 200,
    authMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 50,
    formMax: Number(process.env.FORM_RATE_LIMIT_MAX) || 20,
  },

  seed: {
    name: process.env.SEED_ADMIN_NAME || "Administrator",
    email: process.env.SEED_ADMIN_EMAIL || "",
    password: process.env.SEED_ADMIN_PASSWORD || "",
    role: process.env.SEED_ADMIN_ROLE || "super-admin",
  },
};