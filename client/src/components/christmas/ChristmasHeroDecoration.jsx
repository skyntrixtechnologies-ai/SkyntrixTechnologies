import { useChristmasFeature } from "./ChristmasProvider";
import { SnowflakeIcon } from "./ChristmasArt";

// [left %, top %, size px, delay s]. Kept to the edges and gaps, always behind the hero content.
const STARS = [[4, 34, 10, 0], [11, 82, 7, 1.1], [33, 15, 8, 2], [52, 88, 9, 0.6], [68, 14, 11, 1.6], [93, 46, 8, 0.3], [96, 78, 11, 2.4]];
const FLAKES = [[2, 58, 16, 0.4], [46, 17, 12, 1.8], [89, 17, 18, 0.9], [78, 90, 13, 2.6]];

const place = ([left, top, size, delay]) => ({ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` });

/** `dark` brightens the pieces for headers with a dark background. */
export default function ChristmasHeroDecoration({ dark = false }) {
  if (!useChristmasFeature("heroDecoration")) return null;
  return (
    <div className={`xmas-hero${dark ? " xmas-hero-dark" : ""}`} aria-hidden="true">
      <span className="xmas-hero-glow xmas-hero-glow-a" />
      <span className="xmas-hero-glow xmas-hero-glow-b" />
      {STARS.map((s) => <span key={`${s[0]}-${s[1]}`} className="xmas-hero-star" style={place(s)} />)}
      {FLAKES.map((f) => (
        <span key={`${f[0]}-${f[1]}`} className="xmas-hero-flake" style={place(f)}>
          <SnowflakeIcon className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}
