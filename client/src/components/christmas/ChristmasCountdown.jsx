import { useEffect, useState } from "react";
import { getCountdown } from "./config";

const UNITS = [["days", "Days"], ["hours", "Hours"], ["minutes", "Minutes"], ["seconds", "Seconds"]];

export default function ChristmasCountdown() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    let id;
    const tick = () => {
      const next = getCountdown();
      setTime(next);
      if (next.done) clearInterval(id); // nothing left to count
    };
    id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, []);

  if (time?.done) {
    return <p className="xmas-countdown-done">Merry Christmas from all of us at Skyntrix!</p>;
  }

  return (
    <div role="timer" aria-label="Time until Christmas" className="xmas-countdown">
      {UNITS.map(([key, label]) => (
        <div key={key} className="xmas-countdown-cell">
          {/* keyed by value so each change replays the transition */}
          <span key={time?.[key]} className="xmas-countdown-num">{time ? String(time[key]).padStart(2, "0") : "--"}</span>
          <span className="xmas-countdown-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
