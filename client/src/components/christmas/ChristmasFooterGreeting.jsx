import { useChristmasFeature } from "./ChristmasProvider";
import { SnowflakeIcon } from "./ChristmasArt";

export default function ChristmasFooterGreeting() {
  if (!useChristmasFeature("footerGreeting")) return null;
  return (
    <div className="xmas-footer">
      <span className="xmas-footer-line" aria-hidden="true" />
      <SnowflakeIcon className="xmas-footer-icon" />
      <p>Season&apos;s Greetings from Skyntrix Technologies! Wishing you joy, success and a wonderful Christmas.</p>
      <SnowflakeIcon className="xmas-footer-icon" />
      <span className="xmas-footer-line" aria-hidden="true" />
    </div>
  );
}
