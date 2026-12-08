# Google site name

Goal: Google shows "Skyntrix Technologies" instead of `skyntrixtechnologies.in`.
Status: implemented and tested locally, **not deployed**.

## Why it showed the domain

The live homepage already declares the name, but once JavaScript runs it has two
`WebSite` blocks that disagree (one from `index.html`, one from `Seo.jsx`) and two
`og:site_name` tags. The static block was also served on every page. This conflict is
the most likely cause; Google does not say why it picks a name.

## Changes

- One `WebSite` block, on the homepage only, in the pre-rendered HTML, with
  `alternateName: ["Skyntrix", "skyntrixtechnologies.in"]` (`components/Seo.jsx`).
- One `Organization` block with an `@id`; `WebSite.publisher` refers to it.
  `serviceType` (not valid there) became `knowsAbout`.
- Homepage title is `Skyntrix Technologies | Web Development & Digital Solutions`
  (`pages/Home.jsx`, `index.html`); description shortened so it is not cut off.

## After deploying

1. Check that the build log says pages were pre-rendered. If not, redeploy.
2. Test the homepage at https://search.google.com/test/rich-results and https://validator.schema.org.
3. In Search Console, inspect `https://www.skyntrixtechnologies.in/`, run "Test live URL",
   then "Request indexing". Resubmit `sitemap.xml`.
4. Wait. A site name change can take days to several weeks.
