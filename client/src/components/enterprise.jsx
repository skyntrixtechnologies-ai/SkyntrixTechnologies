// Shared pieces for the corporate-style portfolio pages.
import { Link } from "react-router-dom";
import { FaArrowRight, FaPhone } from "react-icons/fa6";
import { useConsult } from "./ConsultModal";
import { SITE, telLink } from "../config/site";

export function Overline({ children, dark = false }) {
  return (
    <p className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] ${dark ? "text-primary-300" : "text-primary"}`}>
      <span className="h-3.5 w-1 bg-primary-gradient" aria-hidden="true" />
      {children}
    </p>
  );
}

// The last item is the current page and has no link.
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
      {items.map((item, i) => (
        <span key={item.name} className="flex items-center gap-2">
          {i > 0 && <span className="text-ink/25" aria-hidden="true">/</span>}
          {item.to ? <Link to={item.to} className="hover:text-primary">{item.name}</Link> : <span className="font-medium text-ink">{item.name}</span>}
        </span>
      ))}
    </nav>
  );
}

export function EngagementBand() {
  const { openConsult } = useConsult();
  return (
    <section className="relative overflow-hidden bg-[#0B1020] py-16 text-white md:py-24">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/35 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div>
          <Overline dark>Work with us</Overline>
          <h2 className="heading-lg mt-5 text-balance">Let&apos;s discuss what you want to build.</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/65">Share your goals and we will recommend a practical approach, timeline and estimate.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <button type="button" onClick={openConsult} className="flex items-center justify-between gap-6 rounded-md bg-white px-6 py-4 font-semibold text-ink transition-colors hover:bg-primary-100">
            Schedule a consultation <FaArrowRight className="h-4 w-4" />
          </button>
          <a href={telLink()} className="flex items-center justify-between gap-6 rounded-md border border-white/20 px-6 py-4 font-semibold transition-colors hover:border-white/60">
            {SITE.phone} <FaPhone className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
