// One-off migration: the (quotationId, type) uniqueness index on Invoice now
// exempts type "custom" (see Invoice.model.js) so multiple custom invoices can
// be raised per quotation. MongoDB rejects re-creating an index with the same
// keys but different options, so the old index must be dropped first - this
// script does that and lets Mongoose recreate it with the new definition.
// Idempotent: safe to re-run. Usage: node scripts/migrate-invoice-type-index.js
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import Invoice from "../models/Invoice.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skyntrix";

(async () => {
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected: ${MONGODB_URI}`);

  const existing = await Invoice.collection.indexes();
  const stale = existing.find((idx) => idx.name === "quotationId_1_type_1");
  if (stale) {
    await Invoice.collection.dropIndex("quotationId_1_type_1");
    console.log("Dropped stale quotationId_1_type_1 index");
  } else {
    console.log("No stale index found (already migrated or never created)");
  }

  await Invoice.syncIndexes();
  console.log("Indexes synced to current schema definition");

  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
