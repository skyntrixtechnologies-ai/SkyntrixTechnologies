import { cdnImage } from "../lib/cdnImage";
import NotFound from "./NotFound";
import DataError from "../components/DataError";
import { useParams, Link } from "react-router-dom";
import { FaArrowRight, FaQuoteLeft } from "react-icons/fa6";
import { motion } from "framer-motion";
import Reveal from "../components/Reveal";
import Seo from "../components/Seo";
import { Breadcrumbs, EngagementBand, Overline } from "../components/enterprise";
import ProjectVisual from "../components/ProjectVisual";
import { SITE } from "../config/site";
import { useSiteData } from "../lib/SiteDataContext";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data, loading, reload } = useSiteData();
  const projects = data?.projects || [];
  const project = projects.find((p) => p.slug === slug);
  const related = project ? projects.filter((p) => p.category === project.category && p.id !== project.id).slice(0, 3) : [];

  if (loading && !project) {
    return (
      <>
        <Seo title="Portfolio" path={`/portfolio/${slug}`} noindex />
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </>
    );
  }

  if (!project) {
    if (data?.errors?.projects !== false) {
      return (
        <>
          <Seo title="Portfolio" path={`/portfolio/${slug}`} noindex />
          <div className="container-x py-40"><DataError what="this project" onRetry={reload} /></div>
        </>
      );
    }
    return <NotFound title="Project Not Found" />;
  }

  const facts = [
    { label: "Client", value: project.client },
    { label: "Industry", value: project.industry },
    { label: "Duration", value: project.duration },
    { label: "Category", value: project.category }
  ].filter((f) => f.value);

  const story = [
    { label: "The Challenge", text: project.problem },
    { label: "Our Solution", text: project.solution }
  ].filter((part) => part.text);

  const isWebLink = (url) => /^https?:\/\//i.test(url || "");
  const hasDemo = isWebLink(project.liveDemo);
  const hasCode = isWebLink(project.github);
  const gallery = (project.images || []).filter(Boolean);

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.overview,
    url: `${SITE.url}/portfolio/${slug}`,
    author: {
      "@type": "Organization",
      name: "Skyntrix Technologies"
    },
    keywords: project.technologies?.join(", ")
  };

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Portfolio", url: "/portfolio" },
    { name: project.title }
  ];

  return (
    <>
      <Seo
        title={project.title}
        path={`/portfolio/${slug}`}
        description={project.overview}
        type="article"
        jsonLd={projectSchema}
        breadcrumbs={breadcrumbs}
        keywords={[project.title, project.category, project.industry, "Skyntrix Technologies"]}
      />
      {/* Header */}
      <section className="bg-white pb-12 pt-32 md:pt-40">
        <motion.div key={project.slug} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="container-x">
          <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Portfolio", to: "/portfolio" }, { name: project.title }]} />
          <div className="mt-10 max-w-4xl">
            <Overline>{["Case study", project.category].filter(Boolean).join(" — ")}</Overline>
            <h1 className="heading-display mt-5 text-balance text-ink">{project.title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">{project.overview}</p>
          </div>
          {facts.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-y-6 border-y border-line py-6 lg:grid-cols-4 lg:divide-x lg:divide-line">
              {facts.map((f) => (
                <div key={f.label} className="pr-4 lg:px-8 lg:first:pl-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{f.label}</dt>
                  <dd className="mt-2 font-display text-lg font-bold text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </motion.div>
      </section>

      <section className="bg-white">
        <div className="container-x">
          <Reveal>
            <div className="aspect-video overflow-hidden rounded-lg bg-lavender lg:aspect-[21/9]">
              <ProjectVisual image={project.image} label={project.title} className="h-full w-full" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Narrative with a project sidebar */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-20">
          <div className="space-y-14">
            {story.map((part) => (
              <Reveal key={part.label}>
                <Overline>{part.label}</Overline>
                <p className="mt-5 text-xl leading-relaxed text-ink/85">{part.text}</p>
              </Reveal>
            ))}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg border border-line bg-[#F7F8FB] p-7">
              {project.technologies?.length > 0 && (
                <>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Technology</h2>
                  <ul className="mt-3 border-t border-line">
                    {project.technologies.map((t) => <li key={t} className="border-b border-line py-3 text-sm font-semibold text-ink">{t}</li>)}
                  </ul>
                </>
              )}
              <div className="mt-7 flex flex-col gap-3">
                <Link to="/contact" className="flex items-center justify-between rounded-md bg-ink px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary">Start a similar project <FaArrowRight className="h-3.5 w-3.5" /></Link>
                {hasDemo && (
                  <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-md border border-ink/20 bg-white px-5 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink">View live demo <FaArrowRight className="h-3.5 w-3.5" /></a>
                )}
                {hasCode && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-md border border-ink/20 bg-white px-5 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink">View on GitHub <FaArrowRight className="h-3.5 w-3.5" /></a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="bg-white pb-16 md:pb-24">
          <div className="container-x">
            <h2 className="heading-md mb-8 text-ink">Project gallery</h2>
            <ul className="grid gap-6 sm:grid-cols-2">
              {gallery.map((src, i) => (
                <li key={src} className="overflow-hidden rounded-lg border border-line bg-lavender">
                  <a href={src} target="_blank" rel="noopener noreferrer">
                    <img src={cdnImage(src, 1000)} alt={`${project.title}, screenshot ${i + 1}`} loading="lazy" className="aspect-video w-full object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Outcome and client voice */}
      {(project.results || project.testimonial?.quote) && (
        <section className="border-t border-line bg-[#F7F8FB] py-16 md:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-20">
            {project.results && (
              <Reveal>
                <Overline>The outcome</Overline>
                <p className="mt-6 text-balance font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-4xl sm:leading-tight">{project.results}</p>
              </Reveal>
            )}
            {project.testimonial?.quote && (
              <Reveal delay={0.1}>
                <figure className="rounded-lg border-t-4 border-primary bg-white p-8 shadow-elevated sm:p-10">
                  <FaQuoteLeft className="h-7 w-7 text-primary/30" aria-hidden="true" />
                  <blockquote className="mt-5 text-xl leading-relaxed text-ink">{project.testimonial.quote}</blockquote>
                  <figcaption className="mt-7 border-t border-line pt-5">
                    <span className="block font-display font-bold text-ink">{project.testimonial.author}</span>
                    <span className="mt-1 block text-sm text-muted">{project.testimonial.role}</span>
                  </figcaption>
                </figure>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <div className="container-x">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
              <h2 className="heading-md text-ink">Related case studies</h2>
              <Link to="/portfolio" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">All projects <FaArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06} className="h-full">
                  <Link to={`/portfolio/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white transition-all hover:border-ink/25 hover:shadow-elevated">
                    <div className="aspect-video overflow-hidden bg-lavender">
                      <ProjectVisual image={p.image} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{p.category}</p>
                      <h3 className="mt-3 font-display text-lg font-bold text-ink transition-colors group-hover:text-primary">{p.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.overview}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <EngagementBand />
    </>
  );
}
