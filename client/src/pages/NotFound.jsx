import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { ArrowLeft, Home, Mail } from "lucide-react";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";
import { BRAND_GRADIENT_COLORS, BRAND_GRADIENT_STOPS } from "@/components/ui/brand-gradient";
import Seo from "../components/Seo";
import { useHideFooter, useLockPageScroll } from "../lib/PageChrome";

const ANIMATION_SRC = "https://lottie.host/8cf4ba71-e5fb-44f3-8134-178c4d389417/0CCsdcgNIP.json";

const QUICK_LINKS = [
  { to: "/services", label: "What We Do" },
  { to: "/portfolio", label: "Our Work" },
  { to: "/solutions", label: "Our Solutions" },
  { to: "/blog", label: "Insights" }
];

export default function NotFound({ title = "Page Not Found" }) {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  useHideFooter();
  useLockPageScroll();
  // React Router stores the in-app history position; 0 means there is nothing to go back to.
  const canGoBack = (window.history.state?.idx ?? 0) > 0;

  return (
    <>
      <Seo title={title} description="The page you're looking for could not be found." noindex />
      {/* mt-20 starts the dark hero below the translucent fixed navbar, which would otherwise look grey over it. */}
      <section className="notfound-screen relative isolate mt-20 flex h-[calc(100svh-5rem)] items-center justify-center overflow-hidden bg-[#0D0917] px-4 py-6 text-center">
        <AnimatedGradientBackground
          Breathing={!reduceMotion}
          gradientColors={BRAND_GRADIENT_COLORS}
          gradientStops={BRAND_GRADIENT_STOPS}
          topOffset={10}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative z-10 flex w-full max-w-2xl flex-col items-center"
        >
          <div className="notfound-lottie aspect-[7/5] w-full max-w-[260px] sm:max-w-[320px]" aria-hidden="true">
            <DotLottieReact src={ANIMATION_SRC} loop={!reduceMotion} autoplay={!reduceMotion} />
          </div>

          <p className="notfound-code mt-2 font-display text-7xl font-extrabold leading-none text-white sm:text-8xl">404</p>
          <h1 className="notfound-title mt-4 font-display text-2xl font-bold text-white sm:text-4xl">{title}</h1>
          <p className="notfound-copy mt-4 max-w-lg text-base text-white/75 sm:text-lg">
            The page you&apos;re looking for doesn&apos;t exist, may have been moved, or is no longer available.
          </p>

          <div className="notfound-actions mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary"><Home className="h-4 w-4" aria-hidden="true" /> Back to Home</Link>
            <Link to="/contact" className="btn-secondary"><Mail className="h-4 w-4" aria-hidden="true" /> Contact Us</Link>
            {canGoBack && (
              <button type="button" onClick={() => navigate(-1)} className="btn-ghost !border-white/25 !text-white hover:!border-white/60">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Go Back
              </button>
            )}
          </div>

          <nav aria-label="Popular pages" className="notfound-links mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {QUICK_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline">
                {l.label}
              </Link>
            ))}
          </nav>
        </motion.div>
      </section>
    </>
  );
}
