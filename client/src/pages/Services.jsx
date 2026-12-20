import { ChristmasHeroDecoration } from "../components/christmas";
import DataError from "../components/DataError";
import { Link } from "react-router-dom";
import { FaArrowRight, FaCheck } from "react-icons/fa6";
import Seo from "../components/Seo";
import Reveal from "../components/Reveal";
import FAQ from "../components/FAQ";
import { Icon } from "../components/icons";
import AutoCarousel from "../components/AutoCarousel";
import { useMediaQuery } from "../lib/useMediaQuery";
import { Breadcrumbs, EngagementBand, Overline } from "../components/enterprise";
import { DrawnRule, FadeUp, RisingTitle, ScrollLine, Spotlight, trackPointer } from "../components/motion-premium";
import { useConsult } from "../components/ConsultModal";
import { faqsGeneral, process, whyChooseUs } from "../data/content";
import { useSiteData } from "../lib/SiteDataContext";

const pad = (n) => String(n).padStart(2, "0");

function SectionTitle({ overline, title, copy, dark = false }) {
  return (
    <Reveal className="mb-10 grid items-end gap-5 md:mb-14 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
      <div>
        <Overline dark={dark}>{overline}</Overline>
        <h2 className={`heading-lg mt-4 text-balance ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      {copy && <p className={`max-w-md leading-relaxed lg:justify-self-end ${dark ? "text-white/65" : "text-muted"}`}>{copy}</p>}
    </Reveal>
  );
}

// `compact` is the shorter version used in the phone carousel.
function ServicePanel({ service, number, compact = false }) {
  return (
    <Link to={`/services/${service.slug}`} onPointerMove={trackPointer} className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white p-5 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-soft sm:p-7 xl:p-9">
      <Spotlight />
      <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary-gradient transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-md bg-[#0B1020] text-white transition-all duration-500 group-hover:rotate-[-6deg] group-hover:scale-110 group-hover:bg-primary group-hover:shadow-glow">
          <Icon name={service.icon} className="h-6 w-6" />
        </span>
        <span className="font-display text-sm font-semibold tabular-nums text-muted" aria-hidden="true">{pad(number)}</span>
      </div>
      <h3 className="relative mt-5 font-display text-xl sm:mt-7 sm:text-2xl font-bold leading-snug tracking-tight text-ink">{service.name}</h3>
      <p className={`relative mt-3 leading-relaxed text-muted ${compact ? "line-clamp-3 text-sm" : ""}`}>{service.short}</p>
      {service.features?.length > 0 && (
        <ul className={`relative grid gap-x-6 border-t border-line xl:grid-cols-2 ${compact ? "mb-5 mt-5 gap-y-2.5 pt-5" : "mb-8 mt-7 gap-y-3 pt-6"}`}>
          {service.features.slice(0, compact ? 3 : 4).map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm font-medium text-ink">
              <FaCheck className="mt-1 h-3 w-3 shrink-0 text-primary" aria-hidden="true" /> {f}
            </li>
          ))}
        </ul>
      )}
      <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
        {service.priceFrom ? (
          <p>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Starting from</span>
            <span className="mt-1 block font-display text-xl font-bold text-ink">{service.priceFrom}</span>
          </p>
        ) : <span />}
        <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink group-hover:text-primary">
          Explore service <FaArrowRight className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}

export default function Services() {
  const { data, loading, reload } = useSiteData();
  const { openConsult } = useConsult();
  const services = data?.services || [];
  const smallScreen = useMediaQuery("(max-width: 767px)");

  return (
    <>
      <Seo
        title="Services"
        path="/services"
        description="Website development, mobile app development, SEO and social media marketing services from Skyntrix Technologies in Madurai, for businesses across India."
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Services" }
        ]}
        keywords={[
          "Web Development Company in Madurai",
          "Website Development Company in Tamil Nadu",
          "Custom Web Application Development",
          "Digital Marketing Services in Madurai",
          "SEO Services in Madurai",
          "E-commerce Development Company"
        ]}
      />

      {/* Header */}
      <section className="relative overflow-hidden bg-white pb-12 pt-28 sm:pt-32 md:pb-16 md:pt-40">
        <div className="pointer-events-none absolute -right-40 -top-20 h-[30rem] w-[30rem] rounded-full bg-primary/10 blur-[110px] motion-safe:animate-blob" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-52 top-52 h-[26rem] w-[26rem] rounded-full bg-secondary/10 blur-[110px] motion-safe:animate-blob [animation-delay:-6s]" aria-hidden="true" />
        <ChristmasHeroDecoration />
        <div className="container-x relative">
          <FadeUp><Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Services" }]} /></FadeUp>
          <div className="mt-8 grid items-end gap-6 sm:mt-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16 xl:gap-20">
            <div>
              <FadeUp delay={0.05}><Overline>Our services</Overline></FadeUp>
              <RisingTitle text="Design, technology and growth under one roof." className="heading-display mt-5 text-balance text-ink" />
            </div>
            <FadeUp delay={0.45}>
              <p className="max-w-2xl text-[1rem] leading-relaxed text-muted sm:text-lg">Everything your business needs to succeed online — design, development and growth with one accountable partner.</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button type="button" onClick={openConsult} className="group inline-flex items-center justify-center gap-3 rounded-md bg-ink px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:shadow-soft">Schedule a consultation <FaArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></button>
                <Link to="/portfolio" className="inline-flex items-center justify-center rounded-md border border-ink/20 px-6 py-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-ink">View our work</Link>
              </div>
            </FadeUp>
          </div>
          {/* Direct links to every service */}
          {services.length > 0 && (
            <nav aria-label="All services" className="mt-10 border-t border-line sm:mt-14">
              <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
                {services.map((s, i) => (
                  <li key={s.slug} className="border-b border-line">
                    <FadeUp delay={0.55 + i * 0.05}>
                      <Link to={`/services/${s.slug}`} className="group relative flex min-h-[3.25rem] items-center justify-between gap-3 py-3.5 text-sm font-semibold text-ink transition-colors hover:text-primary">
                        <span className="transition-transform duration-300 group-hover:translate-x-1.5">{s.name}</span>
                        <FaArrowRight className="h-3 w-3 shrink-0 -rotate-45 text-primary transition-transform duration-300 group-hover:rotate-0" aria-hidden="true" />
                        <span className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-primary-gradient transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
                      </Link>
                    </FadeUp>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>

      {/* Capabilities */}
      <section className="border-t border-line bg-[#F7F8FB] py-16 md:py-24">
        <div className="container-x">
          <SectionTitle overline="Capabilities" title="What we do" copy="Choose a single service or combine several. Each one is scoped around your goals." />
          {loading && !services.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:gap-6" aria-label="Loading services">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-lg bg-line/60" />)}
            </div>
          ) : data?.errors?.services ? (
            <DataError what="our services" onRetry={reload} />
          ) : services.length === 0 ? (
            <p className="py-16 text-center text-muted">Services will be listed here soon.</p>
          ) : smallScreen ? (
            <AutoCarousel label="Our services" items={services} getKey={(s) => s.slug} renderItem={(s, i) => <ServicePanel service={s} number={i + 1} compact />} />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
              {services.map((s, i) => (
                <li key={s.slug} className="md:last:odd:col-span-2">
                  <Reveal delay={(i % 2) * 0.06} className="h-full"><ServicePanel service={s} number={i + 1} /></Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Delivery process */}
      <section className="relative overflow-hidden bg-[#0B1020] py-16 text-white md:py-24">
        <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-secondary/30 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative">
          <SectionTitle dark overline="How we engage" title="A structured path from idea to launch" copy="Defined stages, so you always know what is happening and what comes next." />
          <ScrollLine>
          <ol className="grid gap-px overflow-hidden rounded-lg bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, i) => (
              <li key={step.title} className="group bg-[#0B1020] p-6 transition-colors duration-500 hover:bg-[#121A32] sm:p-7 xl:p-9">
                <Reveal delay={i * 0.12}>
                  <span className="grid h-14 w-14 place-items-center rounded-md border border-white/15 text-primary-300 transition-all duration-500 group-hover:border-transparent group-hover:bg-primary-gradient group-hover:text-white">
                    <Icon name={step.icon} className="h-6 w-6" />
                  </span>
                  <span className="mt-7 block font-display text-sm font-bold tabular-nums text-primary-300">{pad(i + 1)}</span>
                  <h3 className="mt-2 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{step.desc}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          </ScrollLine>
        </div>
      </section>

      {/* Why us */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-x">
          <SectionTitle overline="Why Skyntrix" title="A partner built around your business" />
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUs.map((w, i) => (
              <li key={w.title} className="group relative pt-6">
                <DrawnRule delay={i * 0.12} />
                <Reveal delay={i * 0.1}>
                  <Icon name={w.icon} className="h-7 w-7 text-primary transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" />
                  <h3 className="mt-5 font-display text-lg font-bold leading-snug text-ink">{w.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{w.desc}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-[#F7F8FB] py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <Overline>FAQ</Overline>
            <h2 className="heading-lg mt-4 text-balance text-ink">Common questions</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-muted">Everything you need to know before starting your project with Skyntrix.</p>
            <Link to="/contact" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary">Ask us something else <FaArrowRight className="h-3.5 w-3.5" /></Link>
          </Reveal>
          <FAQ items={faqsGeneral} />
        </div>
      </section>

      <EngagementBand />
    </>
  );
}
