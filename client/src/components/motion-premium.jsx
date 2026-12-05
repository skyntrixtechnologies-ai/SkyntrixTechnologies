// Animation building blocks for the corporate pages. MotionConfig in App.jsx
// already honours the "reduce motion" setting for the movement here.
import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Headline whose words rise into place one after another.
export function RisingTitle({ text, className = "", gradientLast = false }) {
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span className={`inline-block ${gradientLast && i === words.length - 1 ? "text-gradient" : ""}`} initial={{ y: "115%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: EASE }}>
              {word}
            </motion.span>
          </span>{" "}
        </span>
      ))}
    </h1>
  );
}

export function FadeUp({ children, delay = 0, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

// A soft light that follows the mouse across a card.
export function trackPointer(e) {
  if (e.pointerType !== "mouse") return;
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
}

export function Spotlight() {
  return (
    <span
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), rgba(114,0,245,0.09), transparent 65%)" }}
      aria-hidden="true"
    />
  );
}

// Line that draws itself as the section scrolls through the screen.
export function ScrollLine({ children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  return (
    <div ref={ref}>
      <div className="mb-px h-0.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <motion.div className="h-full origin-left bg-primary-gradient" style={{ scaleX: progress }} />
      </div>
      {children}
    </div>
  );
}

// Rule that grows from the left when it comes into view. The unscaled wrapper is
// what gets observed: a line scaled to zero width may never count as visible.
export function DrawnRule({ delay = 0 }) {
  return (
    <motion.span className="absolute inset-x-0 top-0 h-0.5" initial="hidden" whileInView="drawn" viewport={{ once: true }} aria-hidden="true">
      <motion.span className="block h-full origin-left bg-ink" variants={{ hidden: { scaleX: 0 }, drawn: { scaleX: 1 } }} transition={{ duration: 0.9, delay, ease: EASE }} />
    </motion.span>
  );
}

// Thin bar showing how far down the page the visitor is.
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.span className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary-gradient" style={{ scaleX: progress }} aria-hidden="true" />;
}

// Timeline rail that fills while its steps scroll past: vertical on phones,
// horizontal from the `lg` breakpoint. Place inside a positioned parent.
export function TimelineRail() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.55"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  return (
    <>
      <span ref={ref} className="absolute bottom-6 left-7 top-6 w-px bg-primary/15 sm:hidden" aria-hidden="true">
        <motion.span className="block h-full w-full origin-top bg-primary" style={{ scaleY: progress }} />
      </span>
      <span className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-primary/15 lg:block" aria-hidden="true">
        <motion.span className="block h-full w-full origin-left bg-primary" style={{ scaleX: progress }} />
      </span>
    </>
  );
}
