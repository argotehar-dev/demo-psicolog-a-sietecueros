"use client";

import { useEffect, useRef } from "react";

// Líneas concéntricas del hero. Quietas si hay movimiento reducido; si no, cada
// anillo ondula muy despacio. Solo se anima mientras el hero está en pantalla.
const COUNT = 18;
const POINTS = 96;
const CENTER = 700;
const base = (i: number) => 74 + i * 34;

function ring(i: number, time: number) {
  const r0 = base(i);
  const amp = 1.6 + i * 0.42;
  const pts: [number, number][] = [];
  for (let k = 0; k < POINTS; k++) {
    const a = (k / POINTS) * Math.PI * 2;
    const wave =
      Math.sin(a * 3 + time * 0.35 + i * 0.55) * amp + Math.sin(a * 5 - time * 0.22 + i * 0.9) * amp * 0.55;
    pts.push([CENTER + Math.cos(a) * (r0 + wave), CENTER + Math.sin(a) * (r0 + wave)]);
  }
  const mid = (p: [number, number], q: [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const start = mid(pts[POINTS - 1], pts[0]);
  let d = `M${start[0].toFixed(1)} ${start[1].toFixed(1)}`;
  for (let k = 0; k < POINTS; k++) {
    const m = mid(pts[k], pts[(k + 1) % POINTS]);
    d += `Q${pts[k][0].toFixed(1)} ${pts[k][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

const still = Array.from({ length: COUNT }, (_, i) => ring(i, 0));

export function HeroRings() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const paths = [...root.querySelectorAll("path")];
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    let visible = true;
    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watcher.observe(root);

    let last = 0;
    let frame = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 42) return; // unos 24 cuadros por segundo
      last = now;
      const t = now / 1000;
      paths.forEach((path, i) => path.setAttribute("d", ring(i, t)));
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      paths.forEach((path, i) => path.setAttribute("d", still[i]));
    };
  }, []);

  return (
    <svg ref={svg} className="hero-lines" viewBox="0 0 1400 1400" aria-hidden="true" data-depth="-22">
      {still.map((d, i) => (
        <path key={i} d={d} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
