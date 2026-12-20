import { useChristmasFeature } from "./ChristmasProvider";
import { Bauble } from "./ChristmasArt";

/**
 * Rendered inside the fixed navbar, so both stay on screen while the page scrolls:
 * the bulb string (lit in sequence, pure CSS) and the two hanging ornaments.
 */
export default function ChristmasLights() {
  const lights = useChristmasFeature("christmasLights");
  const ornaments = useChristmasFeature("heroDecoration");
  return (
    <>
      {lights && (
        <div className="xmas-lights" aria-hidden="true">
          <span className="xmas-lights-a" />
          <span className="xmas-lights-b" />
          <span className="xmas-lights-c" />
        </div>
      )}
      {ornaments && (
        <>
          <Bauble className="xmas-bauble xmas-bauble-left" />
          <Bauble className="xmas-bauble xmas-bauble-right" />
        </>
      )}
    </>
  );
}
