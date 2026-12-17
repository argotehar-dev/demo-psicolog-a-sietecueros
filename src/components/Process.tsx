"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { process } from "@/data/site";
import { illustrations, Sprig } from "./collage/Illustrations";
import { buildBranch, fractionAt, type Branch } from "./collage/processBranch";

// "El proceso". Por defecto (sin JS, movimiento reducido, celular) es una rama
// vertical con los 4 pasos a la vista. En escritorio con mouse, la sección se fija y
// el scroll vertical empuja 4 paneles de derecha a izquierda mientras una sola rama
// horizontal se dibuja y va echando hojas, capullos y, al final, una flor.

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const span = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
// El avance se detiene un poco en cada panel para dejar leer.
const dwell = (p: number) => {
  const u = clamp(p) * 3;
  const k = Math.min(2, Math.floor(u));
  return (k + smooth(smooth(u - k))) / 3;
};

const LEAF = "M0 0C6 -9 22 -11 34 0C22 11 6 9 0 0Z";
const BUD = "M0 0C-5 -6 -4 -17 0 -24C4 -17 5 -6 0 0Z";
const BLOOM = "M0 0C-10 -12 -12 -32 0 -38C12 -32 10 -12 0 0Z";
const kinds = ["leaves", "bud", "bud", "flower"] as const;

function BranchSvg({ g }: { g: Branch }) {
  const t = (x: number, y: number, a: number, s: number) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`;
  return (
    <svg className="branch" width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" focusable="false" overflow="visible">
      <path className="branch-line" d={g.d} pathLength={1} data-line />
      {g.leaves.map((l, i) => (
        <g key={i} data-leaf data-t={t(l.x, l.y, l.a, l.s)} transform={t(l.x, l.y, l.a, 0.001)} style={{ opacity: 0 }}>
          <path className="leaf" d={LEAF} />
          <path className="vein" d="M2 0L26 0" />
        </g>
      ))}
      {g.buds.map((b, i) => (
        <g key={i} data-bud data-t={t(b.x, b.y, b.a, b.s)} transform={t(b.x, b.y, b.a, 0.001)} style={{ opacity: 0 }}>
          <path className="stalk" d="M0 0L0 -4" />
          <path className="bud" d={BUD} transform="translate(0 -4)" />
        </g>
      ))}
      <g data-bloom transform={`translate(${g.flower.x.toFixed(1)} ${g.flower.y.toFixed(1)})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} data-bloom-petal={a} className="bloom-petal" d={BLOOM} style={{ transform: `rotate(${a}deg) scale(0.001)` }} />
        ))}
        <circle className="bloom-eye" r={g.flower.r * 0.09} style={{ opacity: 0 }} />
      </g>
    </svg>
  );
}

export function Process() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(false);
  const [geom, setGeom] = useState<Branch | null>(null);

  // 1. Qué versión toca: escena fija, rama vertical animada o todo estático.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = root.current!;
    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px) and (min-height: 640px) and (pointer: fine)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;
        if (desktop) {
          setScene(true);
          return () => {
            setScene(false);
            setGeom(null);
          };
        }
        // Celular: sin fijar. La rama vertical se dibuja y cada paso aparece al llegar.
        gsap.fromTo(
          section.querySelector(".rail"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: section.querySelector(".steps"), start: "top 75%", end: "bottom 70%", scrub: 0.5 } },
        );
        section.querySelectorAll<HTMLElement>(".step").forEach((step) => {
          gsap.from(step.children, {
            autoAlpha: 0,
            y: 22,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: step, start: "top 85%", once: true },
          });
          gsap.fromTo(
            step.querySelectorAll(".ill path:not(.wash):not(.mask)"),
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut", scrollTrigger: { trigger: step, start: "top 80%", once: true } },
          );
        });
      },
    );
    return () => mm.revert();
  }, []);

  // 2. Con la escena activa, la rama se calcula para el tamaño real de la pantalla.
  useLayoutEffect(() => {
    if (!scene) return;
    const section = root.current!;
    const zone = section.querySelector<HTMLElement>(".process-zone")!;
    let frame = 0;
    const measure = () => {
      const w = section.querySelector<HTMLElement>(".process-stage")!.clientWidth;
      const h = zone.clientHeight;
      if (w && h) setGeom((old) => (old && old.w === w * 4 && old.h === h ? old : buildBranch(w, h)));
    };
    measure();
    const watch = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    watch.observe(section.querySelector(".process-stage")!);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [scene]);

  // 3. Recorrido: fijar, desplazar los paneles y dibujar la rama.
  useEffect(() => {
    if (!scene || !geom) return;
    const section = root.current!;
    const stage = section.querySelector<HTMLElement>(".process-stage")!;
    const track = section.querySelector<HTMLElement>("[data-track]")!;
    const steps = [...section.querySelectorAll<HTMLElement>(".step")];
    const line = section.querySelector<SVGPathElement>("[data-line]")!;
    const leaves = [...section.querySelectorAll<SVGGElement>("[data-leaf]")];
    const buds = [...section.querySelectorAll<SVGGElement>("[data-bud]")];
    const petals = [...section.querySelectorAll<SVGPathElement>("[data-bloom-petal]")];
    const eye = section.querySelector<SVGCircleElement>(".bloom-eye")!;
    const bar = section.querySelector<HTMLElement>("[data-bar]")!;
    const count = section.querySelector<HTMLElement>("[data-count]")!;
    const parts = steps.map((li) => ({
      items: [
        li.querySelector<HTMLElement>(".step-number")!,
        li.querySelector<HTMLElement>(".step-time")!,
        li.querySelector<HTMLElement>("h3")!,
        li.querySelector<HTMLElement>(".step-text")!,
      ],
      art: li.querySelector<HTMLElement>(".step-art")!,
      ill: li.querySelector<SVGElement>(".ill")!,
      word: li.querySelector<HTMLElement>(".step-word")!,
    }));

    const W = stage.clientWidth;
    const state = { p: 0, arrive: 0 };
    let shown = -1;

    const put = (el: HTMLElement, k: number, y = 18) => {
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translate3d(0,${((1 - k) * y).toFixed(1)}px,0)`;
    };

    const render = () => {
      const f = dwell(state.p);
      track.style.transform = `translate3d(${(-3 * f * W).toFixed(1)}px,0,0)`;
      stage.style.setProperty("--mix", span(f, 0.04, 1).toFixed(3));
      bar.style.transform = `scaleX(${f.toFixed(4)})`;
      const idx = clamp(Math.round(3 * f), 0, 3);
      if (idx !== shown) {
        shown = idx;
        count.textContent = String(idx + 1);
      }

      // La punta de la rama va siempre un paso por delante del texto.
      const tip = (3 * f + state.arrive) * W;
      line.style.strokeDashoffset = String(1 - fractionAt(geom, tip));
      leaves.forEach((el, i) => {
        const k = span(tip - geom.leaves[i].x - 8, 0, 70);
        el.style.opacity = k.toFixed(3);
        el.setAttribute("transform", el.dataset.t!.replace(/scale\(([^)]+)\)/, (_, s) => `scale(${Math.max(0.001, Number(s) * k).toFixed(3)})`));
      });
      buds.forEach((el, i) => {
        const k = span(tip - geom.buds[i].x - 8, 0, 90);
        el.style.opacity = k.toFixed(3);
        el.setAttribute("transform", el.dataset.t!.replace(/scale\(([^)]+)\)/, (_, s) => `scale(${Math.max(0.001, Number(s) * k).toFixed(3)})`));
      });
      // La flor se abre al final, pétalo por pétalo.
      const open = span(tip - geom.flower.x, 0, 0.22 * W);
      petals.forEach((el, i) => {
        const k = span(open, i * 0.09, 0.55 + i * 0.09);
        const s = (geom.flower.r / 38) * k;
        el.style.transform = `rotate(${Number(el.dataset.bloomPetal) - (1 - k) * 50}deg) scale(${Math.max(0.001, s).toFixed(3)})`;
      });
      eye.style.opacity = span(open, 0.5, 1).toFixed(3);

      // Cada paso aparece a medida que llega.
      parts.forEach((part, i) => {
        const o = i - 3 * f;
        const t = i === 0 ? state.arrive : clamp((0.72 - o) / 0.5);
        part.items.forEach((el, n) => put(el, span(t, n * 0.12, 0.45 + n * 0.14)));
        put(part.art, span(t, 0.2, 0.7), 24);
        part.ill.style.setProperty("--d", (1 - span(t, 0.25, 1)).toFixed(3));
        part.ill.style.setProperty("--w", span(t, 0.5, 1).toFixed(3));
        put(part.word, span(t, 0.4, 0.85), 10);
      });
    };

    const ctx = gsap.context(() => {
      gsap.to(state, {
        arrive: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: { trigger: stage, start: "top 88%", end: "top 20%", scrub: 0.5 },
      });
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: { trigger: stage, start: "top top", end: "+=270%", pin: true, scrub: 0.5, anticipatePin: 1, onRefresh: render },
      });
    }, section);
    render();
    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      track.style.removeProperty("transform");
      stage.style.removeProperty("--mix");
      section.querySelectorAll<HTMLElement>(".step *, .process-foot *").forEach((el) => {
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
      });
      parts.forEach((part) => {
        part.ill.style.removeProperty("--d");
        part.ill.style.removeProperty("--w");
      });
    };
  }, [scene, geom]);

  return (
    <section
      className="section process"
      id="proceso"
      aria-labelledby="process-title"
      data-scene={scene ? "on" : undefined}
      ref={root}
    >
      <div className="process-stage">
        <div className="process-head">
          <p className="eyebrow">El proceso</p>
          <h2 id="process-title">
            Qué pasa <em>desde que escribes</em>
          </h2>
        </div>

        <div className="process-view">
          <div className="process-track" data-track>
            <span className="rail" aria-hidden="true" />
            {geom && <BranchSvg g={geom} />}
            <ol className="steps">
              {process.map((p, i) => {
                const Art = illustrations[i];
                return (
                  <li className="step" key={p.step}>
                    <span className="step-node" aria-hidden="true">
                      <Sprig kind={kinds[i]} />
                    </span>
                    <div className="step-copy">
                      <p className="step-number">{i + 1}</p>
                      <p className="step-time">{p.time}</p>
                      <h3>{p.step}</h3>
                      <p className="step-text">{p.text}</p>
                    </div>
                    <div className="step-art" aria-hidden="true">
                      <Art />
                    </div>
                    <p className="step-word">
                      <em>{p.word}</em>
                    </p>
                  </li>
                );
              })}
            </ol>
            <div className="process-zone" aria-hidden="true" />
          </div>
        </div>

        <div className="process-foot" aria-hidden="true">
          <span className="process-bar">
            <i data-bar />
          </span>
          <p className="process-count">
            <span data-count>1</span>/4
          </p>
        </div>
      </div>
    </section>
  );
}
