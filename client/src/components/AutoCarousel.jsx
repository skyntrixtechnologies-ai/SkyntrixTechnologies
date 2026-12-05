import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay } from "react-icons/fa6";

const DELAY = 4000; // ms each slide stays
const RESUME_AFTER = 3000; // ms of quiet after the visitor touches the carousel

const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors active:bg-ink active:text-white";

// Swipeable, self-advancing row of cards. It uses native scrolling, so swiping
// feels like the rest of the phone, and rests while it is being read or is off screen.
export default function AutoCarousel({ items, getKey, renderItem, label }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const resumeTimer = useRef(null);
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false); // the pause button
  const [touched, setTouched] = useState(false);
  const inView = useInView(rootRef, { amount: 0.35 });
  const reduceMotion = useReducedMotion();
  const count = items.length;
  const playing = count > 1 && inView && !stopped && !touched && !reduceMotion;

  const goTo = useCallback((next) => {
    const track = trackRef.current;
    const slide = track?.children[(next + count) % count];
    if (!slide) return;
    track.scrollTo({ left: slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
  }, [count, reduceMotion]);

  // The slide nearest the middle is the current one, however it got there.
  const onScroll = () => {
    const track = trackRef.current;
    const middle = track.scrollLeft + track.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    [...track.children].forEach((slide, i) => {
      const distance = Math.abs(slide.offsetLeft + slide.clientWidth / 2 - middle);
      if (distance < best) { best = distance; nearest = i; }
    });
    setIndex(nearest);
  };

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => goTo(index + 1), DELAY);
    return () => clearTimeout(timer);
  }, [playing, index, goTo]);

  const hold = () => {
    clearTimeout(resumeTimer.current);
    setTouched(true);
  };
  const release = () => {
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setTouched(false), RESUME_AFTER);
  };
  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  const step = (direction) => {
    hold();
    goTo(index + direction);
    release();
  };

  return (
    <div ref={rootRef} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={trackRef}
        onScroll={onScroll}
        onTouchStart={hold}
        onTouchEnd={release}
        onTouchCancel={release}
        onFocus={hold}
        onBlur={release}
        className="scrollbar-hide relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[calc(50vw-min(40vw,11.5rem))] pb-6 pt-2 sm:-mx-6"
      >
        {items.map((item, i) => (
          <li key={getKey(item)} aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} className="w-[min(80vw,23rem)] shrink-0 snap-center">
            <motion.div className="h-full" animate={{ scale: i === index ? 1 : 0.93, opacity: i === index ? 1 : 0.55 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              {renderItem(item, i)}
            </motion.div>
          </li>
        ))}
      </ul>

      {/* Time left on this slide */}
      <div className="h-0.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <motion.div
          key={`${index}-${playing}`}
          className="h-full origin-left bg-primary-gradient"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: playing ? 1 : 0 }}
          transition={{ duration: playing ? DELAY / 1000 : 0, ease: "linear" }}
        />
      </div>

      {/* Controls sit left of the counter, clear of the floating chat button. */}
      <div className="mt-5 flex items-center gap-4">
        <p className="order-last font-display text-sm font-semibold tabular-nums text-muted">
          <span className="text-2xl font-bold text-ink">{String(index + 1).padStart(2, "0")}</span> / {String(count).padStart(2, "0")}
        </p>
        <div className="flex items-center gap-2.5">
          {!reduceMotion && (
            <button type="button" onClick={() => { setStopped((s) => !s); setTouched(false); }} aria-label={stopped ? "Start auto scroll" : "Pause auto scroll"} className={arrow}>
              {stopped ? <FaPlay className="h-3 w-3" /> : <FaPause className="h-3 w-3" />}
            </button>
          )}
          <button type="button" onClick={() => step(-1)} aria-label="Previous" className={arrow}><FaChevronLeft className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => step(1)} aria-label="Next" className={`${arrow} !border-transparent !bg-ink !text-white`}><FaChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>
  );
}
