import { useChristmasFeature } from "./ChristmasProvider";
import { SantaHat } from "./ChristmasArt";

/** Overlay only: the logo file is untouched. Parent must be `position: relative`. */
export default function ChristmasLogoDecoration({ variant = "full" }) {
  if (!useChristmasFeature("logoDecoration")) return null;
  return <SantaHat className={`xmas-hat xmas-hat-${variant}`} />;
}
