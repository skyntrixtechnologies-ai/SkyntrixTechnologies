import { ChristmasHeroDecoration } from "../components/christmas";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowRight, FaMagnifyingGlass, FaXmark } from "react-icons/fa6";
import Seo from "../components/Seo";
import DataError from "../components/DataError";
import ProjectVisual from "../components/ProjectVisual";
import { Breadcrumbs, EngagementBand, Overline } from "../components/enterprise";
import { useConsult } from "../components/ConsultModal";
import { useSiteData } from "../lib/SiteDataContext";

const sameText = (a, b) => (a || "").toLowerCase() === (b || "").toLowerCase();
const distinct = (list) => [...new Set(list.filter(Boolean))].sort();


function CaseCard({ project }) {
  return (
    <Link to={`/portfolio/${project.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-all duration-300 hover:border-ink/25 hover:shadow-elevated">
      <div className="aspect-video overflow-hidden bg-lavender">
        <ProjectVisual image={project.image} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary-gradient transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
          {[project.category, project.industry].filter(Boolean).join("  |  ")}
        </p>
        <h3 className="mt-3 font-display text-xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">{project.title}</h3>
        <p className="mb-6 mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{project.overview}</p>
        <span className="mt-auto flex items-center justify-between border-t border-line pt-5 text-sm font-semibold text-ink">
          View case study <FaArrowRight className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}

// A list of choices in the sidebar on desktop, a native dropdown on small screens.
function Facet({ label, options, value, onChange, countFor }) {
  return (
    <div>
      <label className="block lg:hidden">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm font-medium text-ink outline-none focus:border-primary">
          {options.map((o) => <option key={o} value={o}>{o} ({countFor(o)})</option>)}
        </select>
      </label>
      <fieldset className="hidden lg:block">
        <legend className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</legend>
        <div className="border-t border-line">
          {options.map((o) => {
            const on = value === o;
            return (
              <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={on} className={`flex w-full items-center justify-between gap-3 border-b border-l-2 border-b-line py-2.5 pl-3 pr-1 text-left text-sm transition-colors ${on ? "border-l-primary bg-lavender font-semibold text-ink" : "border-l-transparent text-muted hover:text-ink"}`}>
                {o}
                <span className="text-xs tabular-nums text-muted">{countFor(o)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

export default function Portfolio() {
  const { data, loading, reload } = useSiteData();
  const { openConsult } = useConsult();
  const [cat, setCat] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [query, setQuery] = useState("");
  const projects = data?.projects || [];
  const categories = data?.categories || ["All"];
  const industries = ["All", ...distinct(projects.map((p) => p.industry))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) =>
      (cat === "All" || sameText(p.category, cat)) &&
      (industry === "All" || sameText(p.industry, industry)) &&
      (!q || `${p.title} ${p.industry} ${p.overview}`.toLowerCase().includes(q))
    );
  }, [cat, industry, query, projects]);

  const isFiltered = cat !== "All" || industry !== "All" || query.trim() !== "";
  const reset = () => { setCat("All"); setIndustry("All"); setQuery(""); };
  const count = (key) => (option) => (option === "All" ? projects.length : projects.filter((p) => sameText(p[key], option)).length);
  const stats = [
    { label: "Projects", value: projects.length },
    { label: "Industries", value: industries.length - 1 },
    { label: "Solution types", value: distinct(projects.map((p) => p.category)).length }
  ];

  return (
    <>
      <Seo
        title="Portfolio"
        path="/portfolio"
        description="Websites, e-commerce stores and business web applications built by Skyntrix Technologies, with the problem, solution and technology behind each project."
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Portfolio" }
        ]}
        keywords={[
          "Web Development Company in Madurai",
          "E-commerce Website Development",
          "Mobile App Development",
          "React Development Company"
        ]}
      />

      {/* Header */}
      <section className="relative overflow-hidden bg-white pb-12 pt-32 md:pb-16 md:pt-40">
        <ChristmasHeroDecoration />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="container-x relative">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Portfolio" }]} />
          <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
            <div>
              <Overline>Our work</Overline>
              <h1 className="heading-display mt-5 text-balance text-ink">Digital solutions, delivered with purpose.</h1>
            </div>
            <div>
              <p className="text-lg leading-relaxed text-muted">Explore our projects across industries — the business problem, the solution we designed and the technology behind it.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={openConsult} className="inline-flex items-center gap-3 rounded-md bg-ink px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary">Discuss your project <FaArrowRight className="h-3.5 w-3.5" /></button>
                <a href="#work" className="inline-flex items-center rounded-md border border-ink/20 px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink">Browse all work</a>
              </div>
            </div>
          </div>
          {projects.length > 0 && (
            <dl className="mt-14 grid grid-cols-3 divide-x divide-line border-y border-line">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse gap-1 px-4 py-6 first:pl-0 sm:px-8">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{s.label}</dt>
                  <dd className="font-display text-4xl font-bold tracking-tight text-ink md:text-5xl">{String(s.value).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
          )}
        </motion.div>
      </section>

      {/* All work */}
      <section id="work" className="scroll-mt-20 border-t border-line bg-[#F7F8FB] py-16 md:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Overline>Case studies</Overline>
              <h2 className="heading-lg mt-4 text-ink">All projects</h2>
            </div>
            <p className="text-sm text-muted" role="status">{loading ? "Loading projects…" : `Showing ${filtered.length} of ${projects.length}`}</p>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_1fr] lg:gap-12">
            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start" aria-label="Filter projects">
              <label className="flex items-center gap-2.5 rounded-md border border-line bg-white px-3.5 py-3 focus-within:border-primary">
                <FaMagnifyingGlass className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="sr-only">Search projects</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" className="w-full bg-transparent text-sm outline-none placeholder:text-muted/70" />
                {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink"><FaXmark className="h-3.5 w-3.5" /></button>}
              </label>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-8">
                <Facet label="Solution" options={categories} value={cat} onChange={setCat} countFor={count("category")} />
                <Facet label="Industry" options={industries} value={industry} onChange={setIndustry} countFor={count("industry")} />
              </div>
              {isFiltered && <button type="button" onClick={reset} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">Clear all filters</button>}
            </aside>

            <div>
              {loading && !projects.length ? (
                <div className="grid gap-6 md:grid-cols-2" aria-label="Loading projects">
                  {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-line/60" />)}
                </div>
              ) : data?.errors?.projects ? (
                <DataError what="our projects" onRetry={reload} />
              ) : projects.length === 0 ? (
                <p className="rounded-lg border border-dashed border-ink/20 bg-white px-6 py-20 text-center text-muted">Case studies will be published here soon.</p>
              ) : filtered.length === 0 ? (
                <div className="rounded-lg border border-dashed border-ink/20 bg-white px-6 py-20 text-center">
                  <p className="font-display text-xl font-bold text-ink">No projects match these filters</p>
                  <p className="mt-2 text-sm text-muted">Try a different combination or search term.</p>
                  <button type="button" onClick={reset} className="mt-6 rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white">Show all projects</button>
                </div>
              ) : (
                <ul className="grid gap-6 md:grid-cols-2">
                  {filtered.map((p, i) => (
                    <motion.li key={p.id || p.slug} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(i, 5) * 0.05 }}>
                      <CaseCard project={p} />
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      <EngagementBand />
    </>
  );
}
