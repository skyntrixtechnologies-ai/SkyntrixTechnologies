import crypto from "crypto";
import { env } from "../config/env.js";

// Signed, non-expiring token: an unsubscribe link in an old email must still work.
const sign = (value) => crypto.createHmac("sha256", `unsubscribe:${env.jwt.secret}`).update(value).digest("base64url");

export const createUnsubscribeToken = (email) => {
  const value = Buffer.from(email).toString("base64url");
  return `${value}.${sign(value)}`;
};

export const readUnsubscribeToken = (token) => {
  const [value, signature, extra] = String(token || "").split(".");
  if (!value || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  return Buffer.from(value, "base64url").toString("utf8");
};
