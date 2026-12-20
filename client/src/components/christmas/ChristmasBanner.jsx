import { useChristmas, useChristmasFeature } from "./ChristmasProvider";
import { Bauble, GiftIcon } from "./ChristmasArt";

/** Greeting banner above the closing call-to-action. */
export default function ChristmasBanner() {
  const { features, setGiftOpen } = useChristmas();
  if (!useChristmasFeature("festiveBanner")) return null;
  return (
    <aside className="xmas-banner" aria-label="Christmas greeting">
      <Bauble className="xmas-banner-bauble xmas-banner-bauble-left" />
      <Bauble className="xmas-banner-bauble xmas-banner-bauble-right" />
      <p className="xmas-banner-title">Merry Christmas from Skyntrix Technologies</p>
      <p className="xmas-banner-text">May the season bring joy to you and a bright new year to your business.</p>
      {features.giftBox && (
        <button type="button" onClick={() => setGiftOpen(true)} className="xmas-btn-ghost">
          <GiftIcon className="h-6 w-6" /> Unwrap our wishes
        </button>
      )}
    </aside>
  );
}
