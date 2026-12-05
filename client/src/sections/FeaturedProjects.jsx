import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import ProjectFan from "../components/ProjectFan";
import Reveal from "../components/Reveal";
import { useSiteData } from "../lib/SiteDataContext";

function SkeletonDeck() {
  return (
    <div className="mt-10 flex justify-center" aria-hidden="true">
      <div className="aspect-video w-[86%] max-w-[620px] animate-pulse rounded-[1.25rem] bg-primary/10 sm:w-[54%]" />
    </div>
  );
}

export default function FeaturedProjects() {
  const { data, loading } = useSiteData();
  const projects = data?.projects || [];
  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 7);

  return (
    <section className="section-pad relative overflow-hidden bg-lavender/60">
      <div className="container-x w-full">
        <div className="relative">
          <div className="text-center">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-gradient" />
              Featured Work
            </span>
            <h2 className="heading-lg mt-4 text-ink">Real Projects. Practical Solutions.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              A selection of platforms we have designed and built — from booking and e-commerce to management dashboards.
            </p>
          </div>
          <Reveal delay={0.1} className="mt-8 flex justify-center lg:absolute lg:right-0 lg:top-1 lg:mt-0 lg:block">
            <Link to="/portfolio" className="btn-secondary">
              View All Projects <FaArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>
        </div>

        {loading && !featured.length ? (
          <SkeletonDeck />
        ) : (
          <ProjectFan projects={featured} />
        )}
      </div>
    </section>
  );
}
