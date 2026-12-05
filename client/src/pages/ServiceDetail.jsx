import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaArrowRight, FaCheck, FaChevronRight, FaPhone, FaWhatsapp } from "react-icons/fa6";
import { motion } from "framer-motion";
import Seo, { getServiceSchema } from "../components/Seo";
import Reveal from "../components/Reveal";
import FAQ from "../components/FAQ";
import LeadForm from "../components/LeadForm";
import ProjectVisual from "../components/ProjectVisual";
import { Icon } from "../components/icons";
import AutoCarousel from "../components/AutoCarousel";
import { FadeUp, ReadingProgress, RisingTitle, Spotlight, TimelineRail, trackPointer } from "../components/motion-premium";
import { useMediaQuery } from "../lib/useMediaQuery";
import { SITE, whatsAppLink, telLink } from "../config/site";
import { serviceProblems, defaultProblems } from "../data/serviceProblems";
import { useSiteData } from "../lib/SiteDataContext";

const isImageUrl = (src) => /^(https?:)?\/\/|^\//.test(src || "");
const pad = (n) => String(n).padStart(2, "0");

const SECTIONS = [
  { id: "challenges", label: "Challenges" },
  { id: "solution", label: "Solution" },
  { id: "deliverables", label: "Deliverables" },
  { id: "process", label: "Process" },
  { id: "faq", label: "FAQ" }
];

function Kicker({ children }) {
  return <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">{children}</p>;
}

function Header({ kicker, title, copy }) {
  return (
    <Reveal className="mx-auto mb-9 max-w-2xl text-center md:mb-16">
      <Kicker>{kicker}</Kicker>
      <h2 className="heading-lg mt-4 text-balance text-ink">{title}</h2>
      {copy && <p className="mt-4 text-[1rem] leading-relaxed text-muted sm:text-lg">{copy}</p>}
    </Reveal>
  );
}

// Sticky in-page navigation that highlights the section being read.
function SectionNav({ slug }) {
  const [active, setActive] = useState("");
  const listRef = useRef(null);

  // On narrow screens the menu scrolls sideways: keep the current item in view.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector("[aria-current]");
    if (link) list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.clientWidth) / 2, behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    // The current section is the last one whose top has passed 45% of the screen.
    const onScroll = () => {
      const line = window.innerHeight * 0.45;
      let current = "";
      SECTIONS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  return (
    <nav aria-label="On this page" className="sticky top-20 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
      <div className="container-x flex h-14 items-center justify-between gap-4">
        <ul ref={listRef} className="scrollbar-hide relative flex h-full min-w-0 items-center gap-6 overflow-x-auto md:gap-9">
          {SECTIONS.map(({ id, label }) => (
            <li key={id} className="h-full">
              <a href={`#${id}`} aria-current={active === id ? "true" : undefined} className={`relative flex h-full items-center whitespace-nowrap text-sm font-semibold transition-colors ${active === id ? "text-ink" : "text-muted hover:text-ink"}`}>
                {label}
                <span className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary-gradient transition-opacity ${active === id ? "opacity-100" : "opacity-0"}`} />
              </a>
            </li>
          ))}
        </ul>
        <a href="#quote" className="btn-primary hidden shrink-0 !px-5 !py-2 text-sm sm:inline-flex">Get a Quote</a>
      </div>
      <ReadingProgress />
    </nav>
  );
}

function ChallengeCard({ text, number }) {
  return (
    <div className="flex h-full min-h-[13rem] flex-col justify-between rounded-3xl border border-line bg-white p-6 shadow-card">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lavender font-display text-sm font-extrabold tabular-nums text-primary">{pad(number)}</span>
      <p className="mt-8 font-display text-lg font-semibold leading-snug text-ink">{text}</p>
    </div>
  );
}

function ServiceTile({ service }) {
  return (
    <Link to={`/services/${service.slug}`} onPointerMove={trackPointer} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-soft">
      <Spotlight />
      <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-lavender text-primary transition-all duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-primary-gradient group-hover:text-white"><Icon name={service.icon} className="h-5 w-5" /></span>
      <span className="relative mt-5 font-display font-bold text-ink">{service.name}</span>
      <span className="relative mt-2 line-clamp-2 text-sm text-muted">{service.short}</span>
      <span className="relative mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">Learn more <FaArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}

export default function ServiceDetail() {
  const { slug } = useParams();
  const { data, loading } = useSiteData();
  const services = data?.services || [];
  const projects = data?.projects || [];
  const smallScreen = useMediaQuery("(max-width: 639px)");
  const service = services.find((s) => s.slug === slug) || services[0];

  if (loading && !service) {
    return (
      <>
        <Seo title="Services" path={`/services/${slug}`} noindex />
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </>
    );
  }

  if (!service) {
    return (
      <>
        <Seo title="Service not found" path={`/services/${slug}`} noindex />
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <h1 className="heading-lg text-ink">Service not found</h1>
          <Link to="/services" className="btn-primary mt-6">Back to Services</Link>
        </div>
      </>
    );
  }

  const problems = serviceProblems[slug] || defaultProblems;

  const relatedProjects = projects.filter((p) => {
    if (slug === "website-development") return p.category === "Website";
    if (slug === "mobile-app-development") return p.category === "Mobile App";
    if (slug === "ui-ux-design") return true;
    if (slug === "seo") return true;
    if (slug === "social-media-marketing") return p.category === "Digital Marketing";
    if (slug === "branding") return true;
    if (slug === "ecommerce-development") return p.category === "E-Commerce";
    return false;
  }).slice(0, 3);

  const serviceSchema = getServiceSchema(service, `/services/${slug}`);
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
    { name: service.name }
  ];

  const others = services.filter((s) => s.slug !== slug).slice(0, 4);

  return (
    <>
      <Seo
        title={`${service.name} Company in Madurai`}
        path={`/services/${slug}`}
        description={service.short}
        jsonLd={serviceSchema}
        breadcrumbs={breadcrumbs}
        keywords={[`${service.name} in Madurai`, `${service.name} Tamil Nadu`, `${service.name} India`, service.name, "Skyntrix Technologies"]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-lavender via-white to-white pb-12 pt-28 sm:pt-32 md:pb-20 md:pt-40">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-[110px] motion-safe:animate-blob" />
          <div className="absolute -right-40 top-40 h-[28rem] w-[28rem] rounded-full bg-secondary/10 blur-[110px] motion-safe:animate-blob [animation-delay:-6s]" />
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="container-x relative">
          <div key={service.slug} className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <FadeUp>
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-center gap-2.5 text-sm text-muted">
                <Link to="/" className="hover:text-primary">Home</Link>
                <FaChevronRight className="h-2.5 w-2.5" aria-hidden="true" />
                <Link to="/services" className="hover:text-primary">Services</Link>
                <FaChevronRight className="h-2.5 w-2.5" aria-hidden="true" />
                <span className="font-semibold text-ink">{service.name}</span>
              </nav>
            </FadeUp>
            <motion.span initial={{ opacity: 0, scale: 0.5, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.1 }} className="mt-8 block sm:mt-9">
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-line bg-white text-primary shadow-soft motion-safe:animate-float">
                <Icon name={service.icon} className="h-7 w-7" />
              </span>
            </motion.span>
            <RisingTitle text={service.name} gradientLast className="heading-display mt-7 text-balance text-ink" />
            <FadeUp delay={0.4} className="flex flex-col items-center self-stretch">
              <p className="mt-6 max-w-2xl text-[1rem] leading-relaxed text-muted sm:text-lg">{service.overview}</p>
              <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:flex-row">
                <a href="#quote" className="btn-primary group !px-7 !py-3.5">
                  Start Your Project <FaArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <Link to="/portfolio" className="btn-secondary !px-7 !py-3.5">View Our Work</Link>
              </div>
            </FadeUp>
          </div>

          {/* At a glance */}
          <motion.dl initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} className="surface mt-12 grid divide-y divide-line overflow-hidden md:mt-20 md:grid-cols-2 lg:grid-cols-[0.8fr_1.2fr_1.2fr] lg:divide-x lg:divide-y-0">
            <div className="p-6 sm:p-9">
              <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Starting from</dt>
              <dd className="mt-3 font-display text-4xl font-extrabold text-ink">{service.priceFrom}</dd>
              <dd className="mt-2 text-sm text-muted">Free, detailed estimate before you commit.</dd>
            </div>
            <div className="p-6 sm:p-9 md:border-l md:border-line lg:border-l-0">
              <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Highlights</dt>
              <dd className="mt-4">
                <ul className="space-y-2.5">
                  {service.benefits.slice(0, 3).map((b) => (
                    <li key={b} className="flex items-center gap-3 text-sm font-semibold text-ink">
                      <FaCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" /> {b}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="p-6 sm:p-9 md:col-span-2 lg:col-span-1">
              <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Tools &amp; technology</dt>
              <dd className="mt-4">
                <ul className="flex flex-wrap gap-2">
                  {service.technologies.map((t) => (
                    <li key={t} className="rounded-full border border-line bg-lavender px-3.5 py-1.5 text-sm font-medium text-ink">{t}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </motion.dl>
        </div>
      </section>

      <SectionNav slug={service.slug} />

      {/* Challenges */}
      <section id="challenges" className="scroll-mt-32 bg-white py-14 md:py-20 lg:py-28">
        <div className="container-x">
          <Header kicker="The Problem" title="Challenges that hold businesses back" copy={`The issues we hear about most from businesses looking for ${service.name.toLowerCase()} solutions.`} />
          {smallScreen ? (
            <AutoCarousel key={service.slug} label="Common challenges" items={problems} getKey={(p) => p} renderItem={(p, i) => <ChallengeCard text={p} number={i + 1} />} />
          ) : (
          <ol className="grid gap-x-10 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map((p, i) => (
              <li key={p}>
                <Reveal delay={i * 0.05} y={20} className="h-full">
                  <div className="group relative h-full border-t border-line py-7">
                    <span className="absolute -top-px left-0 h-0.5 w-10 bg-primary-gradient transition-all duration-500 group-hover:w-full" aria-hidden="true" />
                    <span className="font-display text-sm font-bold tabular-nums text-primary">{pad(i + 1)}</span>
                    <p className="mt-4 text-lg font-medium leading-relaxed text-ink">{p}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
          )}
        </div>
      </section>

      {/* Solution */}
      <section id="solution" className="scroll-mt-32 bg-lavender/70 py-14 md:py-20 lg:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-20">
          <Reveal className="lg:sticky lg:top-44 lg:self-start">
            <Kicker>Our Solution</Kicker>
            <h2 className="heading-lg mt-4 text-balance text-ink">Built to turn those problems into <span className="text-gradient">results</span></h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">Our {service.name.toLowerCase()} approach is designed around real business challenges and practical outcomes.</p>
            <a href="#quote" className="btn-primary mt-8">Get a Free Quote <FaArrowRight className="h-4 w-4" /></a>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="surface divide-y divide-line overflow-hidden px-5 sm:px-9">
              {service.benefits.map((b, i) => (
                <motion.li key={b} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: i * 0.09 }} className="group flex items-center gap-4 py-5 sm:gap-5 sm:py-7">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lavender text-primary transition-colors duration-300 group-hover:bg-primary-gradient group-hover:text-white"><FaCheck className="h-4 w-4" aria-hidden="true" /></span>
                  <h3 className="font-display text-lg font-bold leading-snug text-ink sm:text-xl">{b}</h3>
                </motion.li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Deliverables */}
      <section id="deliverables" className="scroll-mt-32 bg-white py-14 md:py-20 lg:py-28">
        <div className="container-x">
          <Header kicker="What's Included" title="Features & deliverables" copy="Everything covered under one accountable team, from the first conversation to launch and beyond." />
          <ul className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2">
            {service.features.map((f, i) => (
              <li key={f}>
                <Reveal delay={(i % 2) * 0.06} y={16} className="h-full">
                  <div onPointerMove={trackPointer} className="group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-line bg-white px-5 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-soft sm:px-6">
                    <Spotlight />
                    <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-gradient group-hover:text-white"><FaCheck className="h-3.5 w-3.5" aria-hidden="true" /></span>
                    <span className="relative font-semibold text-ink">{f}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-32 bg-lavender/70 py-14 md:py-20 lg:py-28">
        <div className="container-x">
          <Header kicker="Our Process" title="How we deliver" copy="A clear path with defined steps, so you always know what happens next." />
          <div className="relative">
            <TimelineRail />
            <ol className={`grid gap-y-10 sm:grid-cols-2 ${service.workflow.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
              {service.workflow.map((w, i) => (
                <li key={w.step} className="relative sm:px-4 sm:text-center">
                  <Reveal delay={i * 0.1} className="flex gap-5 sm:block">
                    <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-primary/25 bg-white font-display text-base font-extrabold text-primary shadow-soft sm:mx-auto">{w.step}</span>
                    <div className="min-w-0 pt-1 sm:pt-0">
                      <h3 className="font-display text-xl font-bold text-ink sm:mt-6">{w.title}</h3>
                      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted sm:mx-auto sm:mt-3">{w.desc}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Related projects */}
      {relatedProjects.length > 0 && (
        <section className="bg-white py-14 md:py-20 lg:py-28">
          <div className="container-x">
            <Header kicker="Case Studies" title="Related projects" copy="See the kind of work we have designed and built." />
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
              {relatedProjects.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08} className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
                  <Link to={`/portfolio/${p.slug}`} className="group block">
                    <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-lavender shadow-card transition-shadow duration-500 group-hover:shadow-soft">
                      <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                        {isImageUrl(p.image) ? (
                          <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <ProjectVisual image={p.image} className="h-full w-full" />
                        )}
                      </div>
                    </div>
                    <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">{p.category}</p>
                    <h3 className="mt-2 font-display text-xl font-bold text-ink transition-colors group-hover:text-primary">{p.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.overview}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="scroll-mt-32 bg-lavender/70 py-14 md:py-20 lg:py-28">
        <div className="container-x">
          <Header kicker="FAQ" title="Questions, answered" />
          <FAQ key={service.slug} items={service.faqs} />
        </div>
      </section>

      {/* Quote */}
      <section id="quote" className="relative scroll-mt-32 overflow-hidden bg-white py-14 md:py-20 lg:py-28">
        <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-primary/10 blur-[110px]" aria-hidden="true" />
        <div className="container-x relative grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <Kicker>Let&apos;s Talk</Kicker>
            <h2 className="heading-lg mt-4 text-balance text-ink">Let&apos;s plan your project</h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">Tell us what you need and get a free consultation with a detailed {service.name.toLowerCase()} quote.</p>
            <ul className="mt-8 space-y-3.5">
              {["Free consultation about your goals", "A detailed estimate for your scope", "A reply within 24 hours"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-semibold text-ink">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><FaCheck className="h-2.5 w-2.5" aria-hidden="true" /></span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3 border-t border-line pt-8">
              <a href={telLink()} className="btn-secondary"><FaPhone className="h-3.5 w-3.5" /> {SITE.phone}</a>
              <a href={whatsAppLink(`Hi Skyntrix Technologies! I'd like to discuss ${service.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                <FaWhatsapp className="h-5 w-5 text-[#1FAF54]" /> WhatsApp
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="surface p-6 sm:p-9">
              <h3 className="font-display text-2xl font-extrabold text-ink">Request a quote</h3>
              <p className="mb-6 mt-1 text-sm text-muted">Fields marked * are required.</p>
              <LeadForm key={service.slug} compact defaultService={service.name} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Other services */}
      <section className="border-t border-line bg-white py-16 md:py-20">
        <div className="container-x">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="heading-md text-ink">Explore more services</h2>
            <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">All services <FaArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {smallScreen ? (
            <AutoCarousel key={service.slug} label="More services" items={others} getKey={(s) => s.slug} renderItem={(s) => <ServiceTile service={s} />} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((s, i) => (
                <li key={s.slug}><Reveal delay={i * 0.07} className="h-full"><ServiceTile service={s} /></Reveal></li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
