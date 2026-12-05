// A drop hitting still water, seen from above. The surface slope is simulated
// along the radius, then lit from the upper left: slopes facing the light turn
// bright, slopes facing away turn deep blue and flat water stays transparent.

export const RADIUS = 130; // CSS px reached by the outermost wave
export const DURATION = 1.9; // seconds

const SIZE = RADIUS * 2;
const LIGHT_X = -0.6;
const LIGHT_Y = -0.8;

// The impact itself, then the weaker rebound drop that follows it.
const IMPACTS = [
  { start: 0, power: 1, speed: 105, wavelength: 17 },
  { start: 0.26, power: 0.6, speed: 82, wavelength: 11 }
];

const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Slope of the surface at every radius at time t.
export function radialSlope(profile, step, t) {
  profile.fill(0);
  for (const { start, power, speed, wavelength } of IMPACTS) {
    const age = t - start;
    if (age <= 0) continue;
    const front = 6 + speed * age * (1 - 0.18 * age); // water drag slows the ring
    const length = wavelength * (1 + age * 0.55); // waves stretch as they travel
    const train = length * (0.9 + age * 0.9); // and the wave train widens
    const fade = (power * Math.exp(-1.35 * age) * smooth(0, 0.07, age)) / Math.sqrt(1 + front / 38);
    for (let i = 0; i < profile.length; i += 1) {
      const r = i * step;
      const behind = front - r;
      if (behind < -length) continue;
      const envelope = behind < 0 ? Math.exp(-((behind / (length * 0.32)) ** 2)) : Math.exp(-((behind / train) ** 2));
      // Ripples tighten towards the leading edge.
      const phase = (2 * Math.PI * behind) / (length * (0.72 + 0.5 * Math.min(1, Math.max(0, behind) / train)));
      profile[i] += Math.cos(phase) * envelope * fade * 2.1;
    }
  }
  const edge = 1 - smooth(DURATION * 0.65, DURATION, t);
  for (let i = 0; i < profile.length; i += 1) {
    const r = i * step;
    profile[i] *= edge * smooth(0, 7, r) * (1 - smooth(RADIUS * 0.72, RADIUS - 2, r));
  }
}

function drawBead(ctx, x, y, radius, alpha) {
  if (radius <= 0.3 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(14, 40, 110, 0.4)";
  ctx.shadowBlur = radius * 1.2;
  ctx.shadowOffsetY = radius * 0.7;
  // Clear in the middle with a darker rim and a bright caustic opposite the light.
  const body = ctx.createRadialGradient(x + radius * 0.25, y + radius * 0.35, 0, x, y, radius);
  body.addColorStop(0, "rgba(225, 243, 255, 0.95)");
  body.addColorStop(0.55, "rgba(130, 180, 245, 0.75)");
  body.addColorStop(1, "rgba(35, 72, 165, 0.9)");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.35, y - radius * 0.42, radius * 0.28, radius * 0.19, -0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Returns a canvas centred on the impact and a draw(t) function for it.
export function createSplash(pixelRatio = 1) {
  const scale = Math.min(pixelRatio, 1.5);
  const px = Math.round(SIZE * scale);
  const canvas = document.createElement("canvas");
  canvas.width = px;
  canvas.height = px;
  canvas.style.width = `${SIZE}px`;
  canvas.style.height = `${SIZE}px`;
  const ctx = canvas.getContext("2d");

  const water = document.createElement("canvas");
  water.width = px;
  water.height = px;
  const waterCtx = water.getContext("2d");
  const image = waterCtx.createImageData(px, px);

  // Radius index and light angle of each pixel never change, so compute them once.
  const step = 0.5;
  const profile = new Float32Array(Math.ceil(RADIUS / step) + 1);
  const radiusIndex = new Uint16Array(px * px);
  const facing = new Float32Array(px * px);
  for (let y = 0; y < px; y += 1) {
    for (let x = 0; x < px; x += 1) {
      const dx = (x + 0.5) / scale - RADIUS;
      const dy = (y + 0.5) / scale - RADIUS;
      const r = Math.hypot(dx, dy);
      radiusIndex[y * px + x] = Math.min(profile.length - 1, Math.round(r / step));
      facing[y * px + x] = r ? (dx * LIGHT_X + dy * LIGHT_Y) / r : 0;
    }
  }

  const droplets = Array.from({ length: 7 }, (_, i) => ({
    angle: ((i + Math.random() * 0.7) / 7) * Math.PI * 2,
    reach: 22 + Math.random() * 30,
    life: 0.35 + Math.random() * 0.25,
    radius: 1.4 + Math.random() * 1.8
  }));

  const draw = (t) => {
    radialSlope(profile, step, t);
    const data = image.data;
    for (let p = 0; p < radiusIndex.length; p += 1) {
      const slope = profile[radiusIndex[p]];
      const o = p * 4;
      const steep = Math.abs(slope);
      if (steep < 0.004) {
        data[o + 3] = 0;
        continue;
      }
      const lit = -slope * facing[p];
      const glint = lit > 0 ? Math.min(1, lit ** 3 * 2.4) : 0;
      // A thin sheen all the way round keeps the ring readable on any background.
      const sheen = slope > 0 ? steep : steep * 0.35;
      const shadow = Math.min(0.62, Math.max(0, -lit) * 0.72 + sheen * 0.24);
      const shine = Math.min(0.95, Math.max(0, lit) * 0.7 + glint + (slope < 0 ? steep * 0.22 : 0));
      const alpha = shine + shadow * (1 - shine);
      const mix = shine / alpha;
      data[o] = 24 + 224 * mix;
      data[o + 1] = 66 + 186 * mix;
      data[o + 2] = 150 + 105 * mix;
      data[o + 3] = alpha * 255;
    }
    waterCtx.putImageData(image, 0, 0);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.drawImage(water, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // The falling drop, swallowed by the surface as the crater opens.
    if (t < 0.12) drawBead(ctx, RADIUS, RADIUS, 7 * (1 - smooth(0.02, 0.12, t)), 1);
    // The rebound jet that rises from the centre and falls back.
    const jet = (t - 0.12) / 0.2;
    if (jet > 0 && jet < 1) drawBead(ctx, RADIUS, RADIUS - Math.sin(jet * Math.PI) * 9, 4.2 * Math.sin(jet * Math.PI), 1);
    // Spray thrown out of the crater: it slows, shrinks and drops back in.
    for (const d of droplets) {
      const k = (t - 0.04) / d.life;
      if (k <= 0 || k >= 1) continue;
      const distance = 6 + d.reach * (1 - (1 - k) ** 2);
      const lift = Math.sin(k * Math.PI) * 10;
      drawBead(ctx, RADIUS + Math.cos(d.angle) * distance, RADIUS + Math.sin(d.angle) * distance - lift, d.radius * (1 - k * 0.45), 1 - k ** 4);
    }
  };

  return { canvas, draw };
}
