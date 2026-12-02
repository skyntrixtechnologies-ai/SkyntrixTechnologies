import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import ProjectFan from "../components/ProjectFan";
import Reveal from "../components/Reveal";
import { useSiteData } from "../lib/SiteDataContext";

function SkeletonDeck() {
  return (
    <div className="mt-[clamp(0.5rem,1.8svh,1.25rem)] flex justify-center" aria-hidden="true">
      <div className="aspect-video w-[86%] max-w-[620px] animate-pulse rounded-[1.25rem] bg-primary/10 sm:w-[46%]" />
    </div>
  );
}

// Size the fan from the viewport height so the whole section always fits on
// one screen without scrolling.
function useFanLayout() {
  const [layout, setLayout] = useState({ maxCardWidth: 620, compact: false });

  useEffect(() => {
    const measure = () => {
      const available = window.innerHeight - 80; // fixed navbar (5rem)
      const target = Math.min(478, available * 0.42);
      const maxCardWidth = Math.round(Math.max(260, Math.min(620, ((target - 24) / 1.3) * (16 / 9))));
      setLayout({ maxCardWidth, compact: available < 640 });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return layout;
}

export default function FeaturedProjects() {
  const { data, loading } = useSiteData();
  const projects = data?.projects || [];
  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 7);
  const { maxCardWidth, compact } = useFanLayout();

  return (
    <section className="relative flex h-[calc(100svh-5rem)] flex-col justify-center overflow-hidden bg-lavender/60 py-[clamp(0.25rem,2svh,1.25rem)]">
      <div className="container-x w-full">
        <div className="relative">
          <div className="text-center md:px-36">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-gradient" />
              Featured Work
            </span>
            <h2 className="mt-2 font-display text-[clamp(1.15rem,3.6svh,2.25rem)] font-bold leading-tight text-ink">
              Real Projects. Practical Solutions.
            </h2>
            <p className="mx-auto mt-1 hidden max-w-2xl text-[clamp(0.8rem,1.6svh,1rem)] leading-relaxed text-muted sm:line-clamp-2 sm:block">
              A selection of platforms we have designed and built — from booking and e-commerce to management dashboards.
            </p>
          </div>
          <Reveal delay={0.1} className="mt-3 flex justify-center md:absolute md:right-0 md:top-1 md:mt-0 md:block">
            <Link to="/portfolio" className="btn-secondary !px-4 !py-2 text-xs">
              View All Projects <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        </div>

        {loading && !featured.length ? (
          <SkeletonDeck />
        ) : (
          <ProjectFan projects={featured} maxCardWidth={maxCardWidth} compact={compact} />
        )}
      </div>
    </section>
  );
}
