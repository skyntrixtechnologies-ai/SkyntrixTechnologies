import { useChristmas, useChristmasFeature } from "./ChristmasProvider";
import ChristmasCountdown from "./ChristmasCountdown";
import { GiftIcon } from "./ChristmasArt";

/** Homepage band below the hero. Controlled by the `countdown` feature. */
export default function ChristmasCountdownSection() {
  const { features, setGiftOpen } = useChristmas();
  if (!useChristmasFeature("countdown")) return null;
  return (
    <section className="xmas-band" aria-labelledby="xmas-band-title">
      <div className="container-x xmas-band-inner">
        <div>
          <p className="xmas-card-eyebrow">Season&apos;s greetings</p>
          <h2 id="xmas-band-title" className="xmas-band-title">Christmas 2026 at Skyntrix</h2>
          {features.giftBox && (
            <button type="button" onClick={() => setGiftOpen(true)} className="xmas-btn-ghost">
              <GiftIcon className="h-6 w-6" /> Open your gift
            </button>
          )}
        </div>
        <ChristmasCountdown />
      </div>
    </section>
  );
}
