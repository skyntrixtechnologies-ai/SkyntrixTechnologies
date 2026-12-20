import { forwardRef } from "react";
import { FaXmark, FaArrowRight } from "react-icons/fa6";

const ChristmasGreetingCard = forwardRef(function ChristmasGreetingCard({ onClose, onExplore }, ref) {
  return (
    <div ref={ref} role="dialog" aria-labelledby="xmas-card-title" tabIndex={-1} className="xmas-card">
      <button type="button" onClick={onClose} aria-label="Close greeting" className="xmas-close">
        <FaXmark aria-hidden="true" />
      </button>
      <p className="xmas-card-eyebrow">A special wish for you</p>
      <h2 id="xmas-card-title" className="xmas-card-title">Merry Christmas!</h2>
      <p className="xmas-card-text">
        May your dreams grow bigger, your opportunities shine brighter, and your journey be filled with success.
      </p>
      <p className="xmas-card-sign">With warm wishes,<strong>Skyntrix Technologies</strong></p>
      <button type="button" onClick={onExplore} className="xmas-btn-primary">
        Explore Skyntrix <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
});

export default ChristmasGreetingCard;
