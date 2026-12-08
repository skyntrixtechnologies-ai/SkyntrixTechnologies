import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import Admin, { rolePermissions, ROLES } from "../models/Admin.model.js";
import Service from "../models/Service.model.js";
import WebsiteSettings from "../models/WebsiteSettings.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const seed = [
  {
    name: "Services",
    run: async () => {
      if (await Service.countDocuments()) return console.log("Services: skip (exists)");
      await Service.insertMany([
        {
          title: "Website Development",
          slug: "website-development",
          short: "High-performance websites that load fast and convert.",
          icon: "globe",
          overview: "Conversion-focused websites built on modern stacks.",
          features: ["Custom design", "E-commerce", "SEO-ready"],
          technologies: ["React", "Next.js", "Node.js", "Tailwind CSS"],
          benefits: ["Fast", "Secure"],
          status: "published",
          featured: true,
          displayOrder: 1,
        },
        {
          title: "Mobile App Development",
          slug: "mobile-app-development",
          short: "Native & cross-platform apps users love.",
          icon: "phone",
          overview: "Apps built for iOS, Android and the web.",
          features: ["iOS & Android", "Backend APIs", "Push notifications"],
          technologies: ["React Native", "Flutter", "Node.js"],
          benefits: ["Faster time to market"],
          status: "published",
          displayOrder: 2,
        },
        {
          title: "UI/UX Design",
          slug: "ui-ux-design",
          short: "Human-centered design that converts.",
          icon: "palette",
          overview: "Wireframes, prototypes and design systems.",
          features: ["Research", "Prototyping", "Design systems"],
          technologies: ["Figma", "Framer"],
          benefits: ["Higher engagement"],
          status: "published",
          displayOrder: 3,
        },
        {
          title: "Social Media Marketing",
          slug: "social-media-marketing",
          short: "Strategy, content and paid campaigns.",
          icon: "share",
          overview: "Grow your brand across social channels.",
          features: ["Strategy", "Content", "Paid campaigns"],
          technologies: ["Meta Ads", "Google Ads"],
          benefits: ["Measurable ROI"],
          status: "published",
          displayOrder: 4,
        },
        {
          title: "Branding",
          slug: "branding",
          short: "Logo to complete brand identity.",
          icon: "brush",
          overview: "Cohesive brands built to scale.",
          features: ["Logo design", "Guidelines"],
          technologies: ["Illustrator", "Figma"],
          benefits: ["Stronger trust"],
          status: "published",
          displayOrder: 5,
        },
        {
          title: "SEO Optimization",
          slug: "seo",
          short: "Rank higher in Google.",
          icon: "search",
          overview: "Technical & content SEO that grows organic traffic.",
          features: ["Technical audits", "Keyword strategy"],
          technologies: ["Search Console", "Ahrefs"],
          benefits: ["Higher rankings"],
          status: "published",
          displayOrder: 6,
        },
      ]);
      console.log("Services seeded");
    },
  },
  // No sample projects, people, testimonials or articles: add real ones in the admin.
];

const main = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skyntrix";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // Ensure website settings singleton
  await WebsiteSettings.getSingleton();

  for (const item of seed) {
    if (typeof item.run === "function") await item.run();
  }

  // Admin
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "";
  if (!adminEmail || adminPassword.length < 12 || adminPassword === "Admin@12345") {
    throw new Error("Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters.");
  }
  const existing = await Admin.findOne({ email: adminEmail });
  if (!existing) {
    await Admin.create({
      name: process.env.SEED_ADMIN_NAME || "Administrator",
      email: adminEmail,
      password: adminPassword,
      role: process.env.SEED_ADMIN_ROLE || ROLES.SUPER_ADMIN,
      permissions: rolePermissions(ROLES.SUPER_ADMIN),
    });
    console.log(`Admin created: ${adminEmail}`);
  } else {
    console.log("Admin already exists");
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
};

main().catch((e) => {
  console.error("Seed error:", e.message);
  process.exit(1);
});