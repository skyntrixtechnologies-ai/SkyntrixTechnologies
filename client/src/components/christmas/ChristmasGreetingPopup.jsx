import { useEffect, useState } from "react";
import { FaXmark } from "react-icons/fa6";
import { useDialog } from "../../lib/useDialog";
import { useChristmas } from "./ChristmasProvider";
import { ChristmasTree } from "./ChristmasArt";
import ChristmasConfetti from "./ChristmasConfetti";
import { readPref, writePref } from "./config";

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 3 + (i % 4) * 1.5,
  dur: `${6 + (i % 5)}s`,
  delay: `${-(i * 0.9)}s`
}));

// Don't pop up over the splash screen, another dialog, a focused form field, or a hidden tab.
function blocked() {
  if (document.hidden || document.querySelector('[role="dialog"], [aria-modal="true"], [data-splash]')) return true;
  const el = document.activeElement;
  return Boolean(el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable));
}

export default function ChristmasGreetingPopup() {
  const { setGiftOpen } = useChristmas();
  const [open, setOpen] = useState(false);
  const [shower, setShower] = useState(false);

  useEffect(() => {
    if (!shower) return undefined;
    const id = setTimeout(() => setShower(false), 4200);
    return () => clearTimeout(id);
  }, [shower]);

  useEffect(() => {
    if (readPref("popup") === "seen") return undefined;
    let timer;
    const attempt = () => {
      if (blocked()) {
        timer = setTimeout(attempt, 6000);
        return;
      }
      writePref("popup", "seen"); // once per visitor, however it gets closed
      setOpen(true);
    };
    timer = setTimeout(attempt, 2500);
    return () => clearTimeout(timer);
  }, []);

  const close = () => setOpen(false);
  const ref = useDialog(open, close);
  if (!open) return shower ? <ChristmasConfetti /> : null;

  return (
    <div className="xmas-popup-backdrop" onClick={close}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="xmas-popup-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="xmas-popup"
      >
        <div className="xmas-popup-snow" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <span key={i} style={{ left: f.left, width: f.size, height: f.size, animationDuration: f.dur, animationDelay: f.delay }} />
          ))}
        </div>
        <button type="button" onClick={close} aria-label="Close" className="xmas-close">
          <FaXmark aria-hidden="true" />
        </button>
        <ChristmasTree className="xmas-popup-tree" />
        <h2 id="xmas-popup-title" className="xmas-popup-title">Merry Christmas 2026!</h2>
        <p className="xmas-popup-text">
          May this Christmas bring happiness, new opportunities, success, and beautiful moments to you and your loved ones.
        </p>
        <p className="xmas-popup-text">Thank you for being part of the Skyntrix Technologies journey.</p>
        <div className="xmas-popup-actions">
          <button
            type="button"
            className="xmas-btn-primary"
            onClick={() => {
              close();
              setShower(true);
              setTimeout(() => setGiftOpen(true), 250);
            }}
          >
            Celebrate Christmas
          </button>
          <button type="button" className="xmas-btn-ghost" onClick={close}>Maybe Later</button>
        </div>
      </div>
    </div>
  );
}
