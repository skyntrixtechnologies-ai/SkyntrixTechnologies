const COLOURS = ["#7200F5", "#2048F5", "#8AB4FF", "#E5C77A", "#C9A7FF"];
const PIECES = Array.from({ length: 48 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: COLOURS[i % COLOURS.length],
  animationDelay: `${(i % 8) * 0.12}s`,
  animationDuration: `${2 + (i % 5) * 0.25}s`,
  "--x": `${((i * 29) % 120) - 60}px`
}));

/** One full-screen shower. The parent removes it when it is over. */
export default function ChristmasConfetti() {
  return (
    <div className="xmas-shower" aria-hidden="true">
      {PIECES.map((p, i) => <span key={i} style={p} />)}
    </div>
  );
}
