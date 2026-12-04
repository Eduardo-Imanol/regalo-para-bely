import { memo, useEffect, useMemo, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
};

type Streak = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotate: number;
  opacity: number;
  duration: number;
  delay: number;
};

const PARTICLE_COUNT = 42;
const STREAK_COUNT = 10;

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticles(): Particle[] {
  const rand = mulberry32(1204);
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: rand() * 100,
    y: rand() * 100,
    size: 1.4 + rand() * 2.8,
    opacity: 0.18 + rand() * 0.55,
    duration: 6 + rand() * 8,
    delay: rand() * -10,
    drift: 8 + rand() * 18,
  }));
}

function buildStreaks(): Streak[] {
  const rand = mulberry32(412);
  return Array.from({ length: STREAK_COUNT }, (_, i) => {
    const angle = (i / STREAK_COUNT) * Math.PI * 2;
    const radius = 24 + rand() * 12;
    return {
      x: 50 + Math.cos(angle) * radius,
      y: 44 + Math.sin(angle) * radius * 0.72,
      width: 30 + rand() * 70,
      height: 1 + rand() * 1.6,
      rotate: (angle * 180) / Math.PI + (rand() - 0.5) * 35,
      opacity: 0.08 + rand() * 0.16,
      duration: 5 + rand() * 5,
      delay: rand() * -6,
    };
  });
}

function BackgroundFX() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particles = useMemo(buildParticles, []);
  const streaks = useMemo(buildStreaks, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time / 1000;
      for (const p of particles) {
        const yRaw = (p.y / 100) * height - ((t * p.drift + p.delay * 10) % (height + 40));
        const yy = ((yRaw + height + 20) % (height + 40)) - 20;
        const twinkle = 0.55 + 0.45 * Math.sin(t * (1.6 / (p.duration / 6)) + p.delay);
        const alpha = p.opacity * twinkle;
        const x = (p.x / 100) * width + Math.sin(t * 0.35 + p.delay) * 8;
        ctx.beginPath();
        ctx.fillStyle = `rgba(232, 200, 122, ${alpha.toFixed(3)})`;
        ctx.shadowColor = "rgba(255, 243, 196, 0.65)";
        ctx.shadowBlur = 6;
        ctx.arc(x, yy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (!reduceMotion.matches) raf = window.requestAnimationFrame(draw);
    };

    resize();
    draw(0);
    if (!reduceMotion.matches) raf = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    const onChange = () => {
      window.cancelAnimationFrame(raf);
      draw(0);
      if (!reduceMotion.matches) raf = window.requestAnimationFrame(draw);
    };
    reduceMotion.addEventListener("change", onChange);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      reduceMotion.removeEventListener("change", onChange);
    };
  }, [particles]);

  return (
    <div className="bg-fx" aria-hidden="true">
      <div className="bg-fx__wash" />
      <div className="bg-fx__bokeh bg-fx__bokeh--a" />
      <div className="bg-fx__bokeh bg-fx__bokeh--b" />
      <div className="bg-fx__bokeh bg-fx__bokeh--c" />
      <div className="bg-fx__bokeh bg-fx__bokeh--d" />
      <div className="bg-fx__streaks">
        {streaks.map((s, i) => (
          <span
            key={i}
            className="bg-fx__streak"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.width}px`,
              height: `${s.height}px`,
              opacity: s.opacity,
              transform: `translate(-50%, -50%) rotate(${s.rotate}deg)`,
              animationDuration: `${s.duration}s`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="bg-fx__particles" />
      <div className="bg-fx__vignette" />
    </div>
  );
}

export default memo(BackgroundFX);
