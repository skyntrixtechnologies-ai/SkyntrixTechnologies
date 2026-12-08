// Run on the target host before deploying: npm run check-env
// Reports problems without printing any secret value.
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") });
const { secretProblems } = await import("../config/secrets.js");

const e = process.env;
const problems = secretProblems(e);
if (!e.MONGODB_URI) problems.push("MONGODB_URI is not set.");
if (e.NODE_ENV !== "production") problems.push("NODE_ENV is not 'production'.");
if (!e.WHATSAPP_WEBHOOK_APP_SECRET) problems.push("WHATSAPP_WEBHOOK_APP_SECRET is not set: incoming WhatsApp events will be rejected.");
if (e.SEED_ADMIN_PASSWORD === "Admin@12345") problems.push("SEED_ADMIN_PASSWORD is the published default. Change it, and change that admin's password.");
if (!/^https:/.test(e.UPLOADS_URL || e.BASE_URL || "")) problems.push("UPLOADS_URL/BASE_URL is not an https origin.");

console.log(problems.length ? problems.map((p) => `- ${p}`).join("\n") : "Environment looks complete.");
process.exit(problems.length ? 1 : 0);
