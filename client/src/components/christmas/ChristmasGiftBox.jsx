import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChristmas } from "./ChristmasProvider";
import { GiftIcon } from "./ChristmasArt";
import ChristmasGreetingCard from "./ChristmasGreetingCard";

const COLOURS = ["#7200F5", "#2048F5", "#8AB4FF", "#E5C77A", "#C9A7FF"];
// A fan of 18 pieces thrown up and to the left, away from the screen edge.
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  "--x": `${40 - ((i * 47) % 170)}px`,
  "--y": `${-60 - ((i * 31) % 90)}px`,
  "--r": `${(i * 73) % 360}deg`,
  background: COLOURS[i % COLOURS.length],
  animationDelay: `${(i % 4) * 40}ms`
}));

export default function ChristmasGiftBox() {
  const { giftOpen, setGiftOpen } = useChristmas();
  const [seen, setSeen] = useState(false); // hides the notification dot after the first open
  const buttonRef = useRef(null);
  const cardRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!giftOpen) return undefined;
    setSeen(true);
    cardRef.current?.focus();
    const onKey = (e) => {
      // A real modal on top of the card owns Escape.
      if (e.key !== "Escape" || document.querySelector('[aria-modal="true"]')) return;
      setGiftOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [giftOpen, setGiftOpen]);

  const close = () => {
    setGiftOpen(false);
    buttonRef.current?.focus();
  };
  const explore = () => {
    setGiftOpen(false);
    navigate("/services");
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setGiftOpen(!giftOpen)}
        aria-label="Open Christmas gift"
        aria-expanded={giftOpen}
        className={`xmas-gift${giftOpen ? " is-open" : ""}`}
      >
        <GiftIcon open={giftOpen} className="h-11 w-11" />
        {!seen && <span className="xmas-gift-dot" aria-hidden="true" />}
      </button>
      {giftOpen && (
        <span className="xmas-confetti" aria-hidden="true">
          {CONFETTI.map((c, i) => <span key={i} style={c} />)}
        </span>
      )}
      {giftOpen && <ChristmasGreetingCard ref={cardRef} onClose={close} onExplore={explore} />}
    </>
  );
}
