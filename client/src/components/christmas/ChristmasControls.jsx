import { useChristmas } from "./ChristmasProvider";
import { SnowflakeIcon } from "./ChristmasArt";
import ChristmasGiftBox from "./ChristmasGiftBox";

/** Bottom-right cluster: snow toggle + gift box. Sits below the existing contact widget. */
export default function ChristmasControls() {
  const { features, snowOn, toggleSnow, reducedMotion } = useChristmas();
  const showToggle = features.snowfall && features.snowToggle && !reducedMotion;
  if (!showToggle && !features.giftBox) return null;
  return (
    <div className="xmas-controls">
      {showToggle && (
        <button
          type="button"
          onClick={toggleSnow}
          aria-pressed={snowOn}
          aria-label={snowOn ? "Turn snowfall off" : "Turn snowfall on"}
          title={snowOn ? "Snowfall on" : "Snowfall off"}
          className={`xmas-snow-toggle${snowOn ? " is-on" : ""}`}
        >
          <SnowflakeIcon className="h-5 w-5" />
        </button>
      )}
      {features.giftBox && <ChristmasGiftBox />}
    </div>
  );
}
