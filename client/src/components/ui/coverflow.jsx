import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const wrap = (value, length) => ((value % length) + length) % length;
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

/**
 * 3D coverflow motion (adapted from the glassy coverflow carousel) around any card.
 * It only positions its children, so the cards keep their own design.
 * Swipe or use the buttons; tapping a side card brings it to the front.
 */
export default function Coverflow({ items, getKey, renderItem, label }) {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0); // in cards, while a swipe is in progress
  const [dragging, setDragging] = useState(false);
  const gesture = useRef(null);
  const suppressClickUntil = useRef(0);
  const count = items.length;
  if (!count) return null;

  const active = wrap(index, count);
  const half = Math.floor(count / 2);

  const pointerDown = (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    gesture.current = { x: event.clientX, y: event.clientY, time: performance.now(), horizontal: false };
  };

  const pointerMove = (event) => {
    const start = gesture.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // A mostly vertical movement is a page scroll, not a swipe.
    if (!start.horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return; }
    if (!start.horizontal && Math.abs(dx) > 8) {
      start.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    if (start.horizontal) setDrag(clamp(dx / (event.currentTarget.clientWidth * 0.6), 1.2));
  };

  const pointerEnd = (event, cancelled = false) => {
    const start = gesture.current;
    gesture.current = null;
    if (start?.horizontal) {
      const dx = event.clientX - start.x;
      const velocity = Math.abs(dx) / Math.max(1, performance.now() - start.time);
      if (!cancelled && (Math.abs(dx) > 45 || (Math.abs(dx) > 14 && velocity > 0.35))) setIndex((i) => i + (dx < 0 ? 1 : -1));
      suppressClickUntil.current = performance.now() + 300;
    }
    setDrag(0);
    setDragging(false);
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      {/* Stays inside the .container-x padding; the side cards are tucked in so none is cut off. */}
      <div
        className="isolate touch-pan-y select-none overflow-hidden pb-10 pt-4 [perspective:900px]"
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={(e) => pointerEnd(e)}
        onPointerCancel={(e) => pointerEnd(e, true)}
        onDragStart={(e) => e.preventDefault()}
      >
        {/* Every card shares one grid cell, so the stage is as tall as the tallest card. */}
        <div className="grid justify-center [grid-template-columns:80%]">
          {items.map((item, i) => {
            const d = wrap(i - active + half, count) - half; // shortest signed distance from the front
            const offset = d + drag;
            const distance = Math.min(Math.abs(offset), 3);
            const front = d === 0;
            const hidden = Math.abs(d) > 1; // one neighbour each side
            return (
              <div
                key={getKey(item)}
                data-front={front || undefined}
                className={`relative [grid-area:1/1] ${dragging ? "" : "transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"}`}
                style={{
                  transform: `translate3d(${offset * 22}%,0, ${-distance * 130}px) rotateY(${-clamp(offset * 30, 42)}deg) scale(${1 - distance * 0.08})`,
                  opacity: Math.max(0, Math.min(1, 2 - Math.abs(offset))), // fades the next card in during a swipe
                  zIndex: 10 - Math.abs(d),
                  pointerEvents: hidden ? "none" : undefined
                }}
                onClickCapture={(e) => {
                  const swiped = performance.now() < suppressClickUntil.current;
                  if (!swiped && front) return;
                  e.preventDefault();
                  e.stopPropagation();
                  if (!swiped) setIndex((current) => current + d);
                }}
                onFocus={(e) => {
                  // Keyboard users: bring the focused card to the front.
                  if (!front && e.target.matches(":focus-visible")) setIndex((current) => current + d);
                }}
              >
                {renderItem(item)}
                {/* Depth shading on the side cards only; the front card is untouched. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[2rem] bg-ink transition-opacity duration-500"
                  style={{ opacity: Math.min(distance, 2) * 0.1 }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setIndex((i) => i - 1)}
          aria-label="Previous slide"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white text-ink"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="min-w-[4rem] text-center text-sm tabular-nums text-muted" aria-live="polite">
          {active + 1} / {count}
        </span>
        <button
          type="button"
          onClick={() => setIndex((i) => i + 1)}
          aria-label="Next slide"
          className="grid h-11 w-11 place-items-center rounded-full bg-primary-gradient text-white shadow-soft"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
