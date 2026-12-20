import { useChristmas } from "./ChristmasProvider";
import ChristmasSnowfall from "./ChristmasSnowfall";
import ChristmasGreetingPopup from "./ChristmasGreetingPopup";
import ChristmasControls from "./ChristmasControls";

/** Site-wide overlays. Renders nothing outside the campaign. */
export default function ChristmasLayer() {
  const { active, features } = useChristmas();
  if (!active) return null;
  return (
    <>
      {features.snowfall && <ChristmasSnowfall />}
      {features.greetingPopup && <ChristmasGreetingPopup />}
      <ChristmasControls />
    </>
  );
}
