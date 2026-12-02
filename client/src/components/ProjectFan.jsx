import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, ArrowUpRight } from "lucide-react";
import ProjectVisual from "./ProjectVisual";

const wrap = (value, length) => ((value % length) + length) % length;
const isImageUrl = (src) => /^(https?:)?\/\/|^\//.test(src || "");
const isRealUrl = (url) => /^https?:\/\//i.test(url || "");

// "E-Commerce Web Application" -> "E-Commerce", so the badge fits on a tilted card.
const shortCategory = (category = "") => category.replace(/\s+(web application|web app|platform)$/i, "");

// "React 19" / "Tailwind CSS 4" -> "React" / "Tailwind CSS" so chips stay short and consistent.
const cleanTech = (t) => t.replace(/\s+v?\d+(\.\d+)*$/i, "").trim();

// Labels come straight from the CMS "client" field — nothing is inferred.
function projectOrigin(client) {
  if (!client) return "Showcase project";
  if (/internal/i.test(client)) return "Internal product";
  return `Client · ${client}`;
}

// All cards are 16:9, the shape of the project banners, so the artwork is never cropped.
const cardHeight = (width) => Math.round((width * 9) / 16);

// Fan pose per distance from the front card. x is in card widths, y in card heights.
const POSES = [
  { x: 0, y: 0, rotate: 0, scale: 1, shade: 0 },
  { x: 0.34, y: 0.1, rotate: 7, scale: 0.88, shade: 0.35 },
  { x: 0.6, y: 0.22, rotate: 14, scale: 0.76, shade: 0.55 },
  { x: 0.7, y: 0.32, rotate: 18, scale: 0.66, shade: 0.7 }
];

// Phones: the cards lie flat, with one neighbour peeking each side.
function rowGeometry(stageWidth) {
  const width = Math.round(stageWidth * 0.86);
  const height = cardHeight(width);
  const place = (distance) => {
    const scale = [1, 0.86, 0.74][Math.min(Math.abs(distance), 2)];
    // Neighbours sit flush with the stage edge, so none is cut off.
    const x = Math.sign(distance) * Math.max(0, (stageWidth - width * 0.86) / 2);
    return { x, y: 0, rotate: 0, scale, shade: distance ? 0.45 : 0 };
  };
  return { narrow: true, maxReach: 1, width, height, stageHeight: height + 40, place };
}

// Tablet and desktop: a fan with two cards on each side.
function fanGeometry(stageWidth, maxCardWidth = 620) {
  if (stageWidth < 640) return rowGeometry(stageWidth);
  const width = Math.round(Math.min(maxCardWidth, stageWidth * 0.54));
  const height = cardHeight(width);

  // Furthest a card at this pose can move while its tilted box stays inside the stage.
  const room = (pose) => {
    const rad = (pose.rotate * Math.PI) / 180;
    return Math.max(0, stageWidth / 2 - (pose.scale * (width * Math.cos(rad) + height * Math.sin(rad))) / 2 - 2);
  };
  // On smaller screens scale the whole fan down so the layers stay distinct.
  const spread = Math.min(1, room(POSES[2]) / (POSES[2].x * width));

  const place = (distance) => {
    const pose = POSES[Math.min(Math.abs(distance), 3)];
    const side = Math.sign(distance);
    return {
      x: side * Math.min(pose.x * width * spread, room(pose)),
      y: pose.y * height,
      rotate: side * pose.rotate,
      scale: pose.scale,
      shade: pose.shade
    };
  };

  return { narrow: false, maxReach: 2, width, height, stageHeight: Math.round(height * 1.3) + 24, place };
}

function CardArt({ project, front, right, narrow }) {
  // Right-hand cards are covered on their left, so their badge moves to the visible corner.
  const corner = narrow ? "top-2.5 px-2.5 py-1 text-[9px]" : "top-4 px-3.5 py-1.5 text-[11px]";
  const side = right ? (narrow ? "right-2.5" : "right-4") : narrow ? "left-2.5" : "left-4";
  return (
    <>
      {isImageUrl(project.image) ? (
        <img
          src={project.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-cover transition-transform duration-700 ${front ? "group-hover:scale-105" : ""}`}
        />
      ) : (
        <ProjectVisual image={project.image} className="h-full w-full" />
      )}
      {project.category && (
        <span className={`absolute max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white/95 font-bold uppercase tracking-[0.12em] text-ink shadow-card ${corner} ${side}`}>
          {shortCategory(project.category)}
        </span>
      )}
    </>
  );
}

export default function ProjectFan({ projects, maxCardWidth = 620, compact = false }) {
  const [index, setIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1100);
  const stageRef = useRef(null);
  const pressedAt = useRef(null); // where the current pointer press started
  const reduceMotion = useReducedMotion();
  const inView = useInView(stageRef, { once: true, amount: 0.35 });
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const measure = () => el.clientWidth && setStageWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The deck deals itself out once; the stagger only applies to that first spread.
  useEffect(() => {
    if (!inView) return undefined;
    const timer = setTimeout(() => setOpened(true), 900);
    return () => clearTimeout(timer);
  }, [inView]);

  const count = projects.length;
  if (!count) return null;

  const { narrow, maxReach, width, height, stageHeight, place } = fanGeometry(stageWidth, maxCardWidth);
  const activeIndex = wrap(index, count);
  const active = projects[activeIndex];
  const reach = Math.min(maxReach, Math.floor((count - 1) / 2)); // visible cards on each side
  // One extra slot per side, hidden, so cards enter and leave the fan smoothly.
  const slots = count > 1 ? Array.from({ length: reach * 2 + 3 }, (_, i) => index - reach - 1 + i) : [index];
  const technologies = [...new Set((active.technologies || []).map(cleanTech))].slice(0, 5);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      className="mt-[clamp(0.5rem,1.8svh,1.25rem)]"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); setIndex((i) => i + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); setIndex((i) => i - 1); }
      }}
    >
      <motion.div
        ref={stageRef}
        className="relative isolate select-none overflow-hidden"
        style={{ height: stageHeight, touchAction: "pan-y" }}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 45 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
          setIndex((i) => i + (info.offset.x < 0 ? 1 : -1));
        }}
        onPointerDownCapture={(e) => { pressedAt.current = { x: e.clientX, y: e.clientY }; }}
        // A click that ends a drag must not open or switch cards. (detail is 0 for keyboard clicks.)
        onClickCapture={(e) => {
          const start = pressedAt.current;
          if (e.detail && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) { e.preventDefault(); e.stopPropagation(); }
        }}
        // Capture phase: motion.div reserves onDragStart for its own drag API.
        onDragStartCapture={(e) => e.preventDefault()}
      >
        <AnimatePresence initial={false}>
          {slots.map((slot) => {
            const project = projects[wrap(slot, count)];
            const d = slot - index;
            const front = d === 0;
            const hidden = Math.abs(d) > reach;
            const pose = place(d);
            const stacked = { x: 0, y: height * 0.08, rotate: 0, scale: 0.9 };
            return (
              <motion.div
                key={slot}
                className="absolute left-1/2 top-3"
                style={{ width, height, marginLeft: -width / 2, zIndex: 10 - Math.abs(d), pointerEvents: hidden ? "none" : undefined }}
                initial={{ ...pose, opacity: 0 }}
                animate={inView ? { x: pose.x, y: pose.y, rotate: pose.rotate, scale: pose.scale, opacity: hidden ? 0 : 1 } : { ...stacked, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 170, damping: 22, mass: 0.9, delay: opened || reduceMotion ? 0 : Math.abs(d) * 0.12 }}
                whileHover={front || hidden ? undefined : { y: pose.y - 14 }}
                aria-hidden={hidden || undefined}
                data-front={front || undefined}
              >
                <div className={`group relative h-full w-full overflow-hidden rounded-[1.25rem] bg-ink transition-shadow duration-500 ${narrow ? "shadow-[0_12px_22px_-14px_rgba(36,12,80,0.55)]" : front ? "shadow-[0_30px_60px_-20px_rgba(36,12,80,0.55)]" : "shadow-[0_18px_40px_-18px_rgba(23,18,31,0.45)]"}`}>
                  <CardArt project={project} front={front} right={d > 0} narrow={narrow} />
                  <span className="pointer-events-none absolute inset-0 bg-[#0B0714] transition-opacity duration-500" style={{ opacity: pose.shade }} />
                  {front ? (
                    <Link
                      to={`/portfolio/${project.slug}`}
                      draggable={false}
                      aria-label={`View case study: ${project.title}`}
                      className="absolute inset-0 rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary-400"
                    />
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setIndex(slot)}
                      aria-label={`Show ${project.title}`}
                      className="absolute inset-0 cursor-pointer"
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {count > 1 && (
        <div className="mt-2.5 flex items-center justify-center gap-3 sm:gap-5">
          <button type="button" onClick={() => setIndex((i) => i - 1)} aria-label="Previous project" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-primary/40 hover:text-primary">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center">
            {projects.map((p, i) => (
              <button
                key={p.id || p.slug}
                type="button"
                onClick={() => setIndex((current) => current + (i - wrap(current, count)))}
                aria-label={`Show ${p.title}`}
                aria-current={i === activeIndex}
                className="grid h-8 min-w-[1.1rem] place-items-center px-1"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === activeIndex ? "w-7 bg-primary-gradient" : "w-2 bg-primary/25"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setIndex((i) => i + 1)} aria-label="Next project" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-gradient text-white shadow-soft transition-shadow hover:shadow-glow">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className={`mx-auto max-w-2xl text-center ${compact ? "mt-2 min-h-[4.5rem]" : "mt-3 min-h-[7.5rem]"}`} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id || active.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <h3 className="font-display text-base font-bold text-ink sm:text-lg">{active.title}</h3>
            <p className="mt-1 text-sm font-semibold text-primary">{projectOrigin(active.client)}</p>
            {!compact && active.overview && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">{active.overview}</p>}
            {!compact && technologies.length > 0 && (
              <ul className="mt-2 flex flex-wrap justify-center gap-1.5" aria-label="Technologies">
                {technologies.map((t) => <li key={t} className="chip !bg-white">{t}</li>)}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Link to={`/portfolio/${active.slug}`} className="btn-primary !px-4 !py-2 text-xs">
                View case study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {isRealUrl(active.liveDemo) && (
                <a href={active.liveDemo} target="_blank" rel="noopener noreferrer" className="btn-secondary !px-4 !py-2 text-xs">
                  Live demo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
