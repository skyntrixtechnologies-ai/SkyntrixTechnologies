// Fixture records served by mock-api.mjs.
export const content = {
  services: [{ slug: "website-development", title: "Website Development", short: "Business websites", updatedAt: "2026-11-01T00:00:00Z" }],
  portfolio: [{
    slug: "real-project", title: "Real Project", category: "Business Website", industry: "Real Estate",
    featured: true, overview: "Overview text", github: "https://github.com/example/repo",
    images: ["https://img.test/1.png", "https://img.test/2.png"],
  }],
  blogs: [{
    slug: "real-article", title: "Real Article", excerpt: "Article summary", author: "Skyntrix Team",
    content: "## A section\n\nArticle body text. <script>alert(1)</script> [bad](javascript:alert(1))",
    publishedDate: "2026-11-02T00:00:00Z",
  }],
  testimonials: [],
};
