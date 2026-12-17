"use client";

import { useEffect, useRef } from "react";

// Tres líneas fluidas detrás de la figura. Se dibujan al cargar (CSS), ondulan muy
// despacio y, con mouse, se inclinan un poco hacia el cursor. Con movimiento
// reducido quedan quietas; en táctil no hay efectos de cursor.

type Anchor = [number, number];

// Puntos de paso, en fracciones del recuadro. Cada línea cruza de un lado al otro.
const LAND: Anchor[][] = [
  [[-0.04, 0.9], [0.16, 0.8], [0.36, 0.86], [0.55, 0.58], [0.74, 0.3], [0.92, 0.38], [1.04, 0.14]],
  [[-0.04, 0.04], [0.2, 0.08], [0.42, 0.06], [0.6, 0.46], [0.8, 0.72], [0.94, 0.62], [1.04, 0.8]],
  [[-0.04, 0.52], [0.22, 0.64], [0.45, 0.4], [0.67, 0.66], [0.86, 0.44], [1.04, 0.54]],
];

const PORT: Anchor[][] = [
  [[-0.05, 0.86], [0.24, 0.66], [0.5, 0.82], [0.78, 0.5], [1.05, 0.6]],
  [[-0.05, 0.2], [0.26, 0.4], [0.52, 0.28], [0.8, 0.6], [1.05, 0.46]],
  [[-0.05, 0.56], [0.3, 0.74], [0.56, 0.46], [0.84, 0.78], [1.05, 0.7]],
];

const COUNT = LAND.length;

// Cada ancla tiene su fase y velocidad: las más lentas dan periodos de 25 a 40 s.
const rate = (line: number, k: number) => 0.16 + ((line * 5 + k * 3) % 7) * 0.016;
const phase = (line: number, k: number) => line * 1.9 + k * 1.3;

type Pointer = { x: number; y: number; on: number };

function build(width: number, height: number, time: number, pointer?: Pointer) {
  const set = width / height < 0.9 ? PORT : LAND;
  return set.map((anchors, line) => {
    const pts = anchors.map(([fx, fy], k) => {
      let x = fx * width;
      let y = fy * height + Math.sin(time * rate(line, k) + phase(line, k)) * height * 0.018;
      x += Math.cos(time * rate(line, k) * 0.8 + phase(line, k)) * width * 0.004;
      if (pointer && pointer.on > 0.001) {
        // Las anclas cercanas al cursor se acercan un poco a su altura.
        const near = Math.exp(-(((x - pointer.x) / (width * 0.26)) ** 2) - ((y - pointer.y) / (height * 0.5)) ** 2);
        y += (pointer.y - y) * 0.12 * near * pointer.on;
      }
      return [x, y] as Anchor;
    });
    // Catmull-Rom a curvas de Bézier: pasa por todas las anclas sin picos.
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  });
}

const W0 = 1440;
const H0 = 720;
const initial = build(W0, H0, 0);
const classes = ["flow-plum", "flow-sage", "flow-soft"];

export function HeroFlow() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const paths = [...root.querySelectorAll("path")];
    const hero = root.closest<HTMLElement>(".hero")!;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = W0;
    let height = H0;
    const pointer: Pointer = { x: 0, y: 0, on: 0 };
    const target = { x: 0, y: 0, on: 0 };

    const paint = (time: number) => {
      build(width, height, time, pointer).forEach((d, i) => paths[i].setAttribute("d", d));
    };

    const measure = () => {
      const box = root.getBoundingClientRect();
      if (!box.width || !box.height) return;
      width = box.width;
      height = box.height;
      root.setAttribute("viewBox", `0 0 ${width.toFixed(0)} ${height.toFixed(0)}`);
      paint(performance.now() / 1000);
    };
    measure();
    const resizer = new ResizeObserver(measure);
    resizer.observe(root);

    if (!motion) return () => resizer.disconnect();

    let visible = true;
    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watcher.observe(hero);

    const onMove = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      target.x = event.clientX - box.left;
      target.y = event.clientY - box.top;
      target.on = 1;
      if (pointer.on < 0.01) {
        pointer.x = target.x;
        pointer.y = target.y;
      }
    };
    const onLeave = () => (target.on = 0);
    if (mouse) {
      hero.addEventListener("pointermove", onMove, { passive: true });
      hero.addEventListener("pointerleave", onLeave);
    }

    let last = 0;
    let frame = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 33) return; // unos 30 cuadros por segundo
      last = now;
      pointer.x += (target.x - pointer.x) * 0.06;
      pointer.y += (target.y - pointer.y) * 0.06;
      pointer.on += (target.on - pointer.on) * 0.05;
      paint(now / 1000);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <svg
      ref={svg}
      className="hero-flow"
      viewBox={`0 0 ${W0} ${H0}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {initial.slice(0, COUNT).map((d, i) => (
        <path key={i} className={classes[i]} d={d} pathLength={1} />
      ))}
    </svg>
  );
}
