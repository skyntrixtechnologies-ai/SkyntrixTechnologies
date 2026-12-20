import { useId } from "react";

// Decorative SVG artwork, all in the Skyntrix purple/blue palette.

const LIGHTS = [
  [110, 52, "#fff"], [92, 82, "#8AB4FF"], [128, 84, "#E2C4FF"], [72, 112, "#fff"], [110, 118, "#8AB4FF"], [148, 112, "#E2C4FF"],
  [60, 150, "#E2C4FF"], [96, 156, "#fff"], [126, 150, "#8AB4FF"], [160, 156, "#fff"], [44, 196, "#8AB4FF"], [82, 204, "#E2C4FF"],
  [118, 198, "#fff"], [152, 206, "#8AB4FF"], [182, 196, "#E2C4FF"], [64, 232, "#fff"], [140, 232, "#E2C4FF"]
];
const ORNAMENTS = [
  [88, 138, 6, "#C9A7FF"], [136, 128, 5, "#7FA6FF"], [70, 190, 6.5, "#7FA6FF"], [156, 182, 6, "#C9A7FF"], [112, 226, 7, "#fff"]
];

export function ChristmasTree({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 220 280" className={className} role="img" aria-label="Glowing Christmas tree" fill="none">
      <defs>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A56BFF" />
          <stop offset="1" stopColor="#2F4FF7" />
        </linearGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="#B58CFF" stopOpacity=".55" />
          <stop offset="1" stopColor="#7200F5" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="140" rx="108" ry="130" fill={`url(#${id}-g)`} />
      <rect x="99" y="242" width="22" height="26" rx="4" fill="#3C2A8F" />
      <g fill={`url(#${id}-t)`} stroke="rgba(255,255,255,.28)" strokeWidth="2" strokeLinejoin="round">
        <path d="M110 112 22 246h176z" />
        <path d="M110 66 40 182h140z" />
        <path d="M110 26 62 114h96z" />
      </g>
      <g stroke="rgba(255,255,255,.55)" strokeWidth="1.4" strokeLinecap="round">
        <path d="M78 104q32 16 64 0" />
        <path d="M58 160q52 26 104 0" />
        <path d="M34 224q76 34 152 0" />
      </g>
      {ORNAMENTS.map(([x, y, r, c]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r} fill={c} />
          <circle cx={x - r / 3} cy={y - r / 3} r={r / 3} fill="#fff" opacity=".7" />
        </g>
      ))}
      {LIGHTS.map(([x, y, c], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={c} className="xmas-bulb" style={{ "--d": `${(i % 6) * 0.45}s` }} />
      ))}
      <path
        d="M110 6l3.5 9.1 9.8.6-7.6 6.2 2.5 9.4-8.2-5.3-8.2 5.3 2.5-9.4-7.6-6.2 9.8-.6z"
        fill="#FFF3C4"
        className="xmas-star-top"
      />
    </svg>
  );
}

/** Santa hat in brand purple; size, position and tilt come from CSS. */
export function SantaHat({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A855F7" />
          <stop offset="1" stopColor="#7200F5" />
        </linearGradient>
      </defs>
      <path d="M6 32C8 14 20 4 36 6c-6 3-8 8-6 14l-1 12z" fill={`url(#${id}-h)`} />
      <path d="M36 6c3 1 6 4 6 9" stroke="#7200F5" strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="3" y="28" width="38" height="10" rx="5" fill="#fff" stroke="#D9C8FF" />
      <circle cx="43" cy="17" r="5" fill="#fff" stroke="#D9C8FF" />
    </svg>
  );
}

/** Hanging tree ornament. */
export function Bauble({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 90" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${id}-o`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#E9DCFF" />
          <stop offset=".45" stopColor="#8A00F5" />
          <stop offset="1" stopColor="#2048F5" />
        </radialGradient>
      </defs>
      <path d="M20 0v48" stroke="#B9A4E8" strokeWidth="1" />
      <rect x="15" y="47" width="10" height="7" rx="2" fill="#E5C77A" />
      <circle cx="20" cy="70" r="17" fill={`url(#${id}-o)`} />
      <path d="M5 70q15 7 30 0" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

/** 3D-style gift: white box, purple ribbon. The lid lifts when `open`. */
export function GiftIcon({ open = false, className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false" fill="none">
      <defs>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A855F7" />
          <stop offset="1" stopColor="#7200F5" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="59" rx="22" ry="3" fill="#2048F5" opacity=".18" />
      {/* front and side faces */}
      <path d="M10 29h34v29H10z" fill="#fff" stroke="#C9B3FF" />
      <path d="m44 29 11-6v28l-11 7z" fill="#E4DAFF" stroke="#C9B3FF" />
      <path d="M23 29h8v29h-8z" fill={`url(#${id}-r)`} />
      <path d="m48 27 4-2v28l-4 2.5z" fill="#2048F5" />
      <g className={`xmas-gift-lid${open ? " is-open" : ""}`}>
        <path d="M7 21h40v10H7z" fill="#fff" stroke="#C9B3FF" />
        <path d="m47 21 12-7v10l-12 7z" fill="#E4DAFF" stroke="#C9B3FF" />
        <path d="m7 21 12-7h40l-12 7z" fill="#F1EAFF" stroke="#C9B3FF" />
        <path d="M23 21h8v10h-8zM23 21l12-7h8l-12 7z" fill={`url(#${id}-r)`} />
        <path d="M33 16c-4-10-16-9-14-3 2 5 10 4 14 3zM33 16c3-11 15-11 14-4-1 5-9 5-14 4z" fill={`url(#${id}-r)`} />
        <circle cx="33" cy="16" r="3.2" fill="#2048F5" />
      </g>
    </svg>
  );
}

export function SnowflakeIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9 4 3 2.5L15 4M9 20l3-2.5 3 2.5M4 10.5 7.6 11 7 14.5M20 13.5 16.4 13l.6-3.5M4 13.5 7.6 13 7 9.5M20 10.5 16.4 11l.6 3.5" />
    </svg>
  );
}
