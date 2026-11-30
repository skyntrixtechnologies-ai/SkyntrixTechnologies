// One-off backfill: discountAmount was computed in computeInvoiceFinance but
// was never a field on the Invoice schema, so it was silently dropped on save
// for every invoice ever created - meaning the "Discount" row never appeared
// anywhere (PDF, email, admin detail, public invoice view) even when a real
// discount was applied. Recomputes it from the still-stored discount/
// discountType/subtotal for every existing invoice. Idempotent: safe to
// re-run (recomputes the same value each time). Usage:
//   node scripts/backfill-invoice-discount-amount.js
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import Invoice from "../models/Invoice.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skyntrix";
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

(async () => {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected: ${MONGODB_URI}`);

  const invoices = await Invoice.find({}).select("subtotal discount discountType discountAmount");
  let updated = 0;
  for (const inv of invoices) {
    const subtotal = Number(inv.subtotal) || 0;
    const discount = Number(inv.discount) || 0;
    const correct = round2(inv.discountType === "percent" ? (subtotal * discount) / 100 : discount);
    if (Number(inv.discountAmount) !== correct) {
      inv.discountAmount = correct;
      await inv.save();
      updated += 1;
    }
  }
  console.log(`Checked ${invoices.length} invoices, updated ${updated}`);

  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
