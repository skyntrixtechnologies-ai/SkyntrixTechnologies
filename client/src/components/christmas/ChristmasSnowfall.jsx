import { useEffect, useRef } from "react";
import { useChristmas } from "./ChristmasProvider";

// One fixed canvas for the whole site. pointer-events: none, so it never blocks a click.
// Flakes are drawn in a soft lavender-blue so they show on white sections and on dark ones.
const FLAKE = "rgba(118,128,250,";

function makeFlake(w, h, anywhere) {
  const r = 1 + Math.random() * 2.6;
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -10 - Math.random() * 40,
    r,
    vy: 22 + r * 14 + Math.random() * 14, // px per second; bigger flakes fall faster
    sway: 8 + Math.random() * 22,
    swaySpeed: 0.4 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 1.2,
    angle: Math.random() * Math.PI,
    alpha: 0.35 + Math.random() * 0.45
  };
}

export default function ChristmasSnowfall() {
  const { snowOn, reducedMotion } = useChristmas();
  const canvasRef = useRef(null);
  const running = snowOn && !reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!running || !canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    let flakes = [];
    let frame = 0;
    let last = 0;
    let time = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2); // crisp on retina, capped for cost
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 24 : w < 1280 ? 40 : 55; // fewer on smaller screens
      if (flakes.length > count) flakes.length = count;
      while (flakes.length < count) flakes.push(makeFlake(w, h, true));
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      const wind = Math.sin(time * 0.15) * 9; // slow shared breeze, px per second
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x = (f.x + wind * (f.r / 3.6) * dt + w) % w; // nearer flakes drift further
        f.phase += f.swaySpeed * dt;
        f.angle += f.spin * dt;
        if (f.y > h + 10) Object.assign(f, makeFlake(w, h, false));
        const x = f.x + Math.sin(f.phase) * f.sway;
        ctx.globalAlpha = f.alpha;
        if (f.r < 2) {
          ctx.fillStyle = `${FLAKE}.8)`;
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = `${FLAKE}.9)`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          const len = f.r * 1.9;
          for (let i = 0; i < 3; i++) {
            const a = f.angle + (i * Math.PI) / 3;
            ctx.moveTo(x - Math.cos(a) * len, f.y - Math.sin(a) * len);
            ctx.lineTo(x + Math.cos(a) * len, f.y + Math.sin(a) * len);
          }
          ctx.stroke();
        }
      }
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());

    resize();
    start();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [running]);

  if (!running) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="xmas-snow" />;
}
