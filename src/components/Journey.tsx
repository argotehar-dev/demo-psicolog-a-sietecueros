"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FEATHER, FeatherArt } from "./collage/Feather";

// Preámbulo → cerebro, en un solo gesto y sin pantallas vacías:
//  1. Las cuatro frases salen de una máscara, una por una, con el scroll.
//  2. De la última sale la pluma y baja con el scroll hasta el cerebro.
//  3. Al llegar, la pluma dibuja el cerebro UNA vez (con tiempo, no con scroll),
//     se va, y le pasa la palabra a la interacción de Inside.tsx ("brain:drawn").
//
// Todo es igual en celular y escritorio. Sin efectos de cursor. Con movimiento
// reducido no hace nada: el marcado ya muestra el estado final.

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const span = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Seg = {
  kind: "draw" | "move";
  start: number;
  weight: number;
  path?: SVGPathElement;
  len?: number;
  from?: [number, number];
  to?: [number, number];
};

export function Journey() {
  const fly = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const feather = fly.current!;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const poem = document.querySelector<HTMLElement>(".poem")!;
      const stage = poem.querySelector<HTMLElement>(".poem-stage")!;
      const verses = gsap.utils.toArray<HTMLElement>("[data-verse]", poem);
      const last = poem.querySelector<HTMLElement>("[data-last]")!;
      const origin = poem.querySelector<HTMLElement>("[data-feather-origin]")!;
      const hands = gsap.utils.toArray<HTMLElement>("[data-hand]", poem);
      const layers = gsap.utils.toArray<HTMLElement>("[data-layer]", poem);
      const brain = document.querySelector<SVGSVGElement>(".brain-main")!;
      const lines = gsap.utils.toArray<SVGPathElement>(".brain-lines path", brain);
      const tail = document.querySelector<SVGSVGElement>(".inside-tail")!;

      // 1. Frases: cada línea sube desde detrás de su máscara.
      verses.forEach((verse) => {
        const rows = verse.querySelectorAll<HTMLElement>(".vl-i");
        gsap.set(rows, { yPercent: 135 });
        gsap.to(rows, {
          yPercent: 0,
          ease: "none",
          stagger: 0.4,
          scrollTrigger: { trigger: verse, start: "top 92%", end: "top 62%", scrub: 0.5 },
        });
      });

      // Collage: las manos entran y las capas se desplazan un poco, solo con el scroll.
      hands.forEach((hand) => {
        const dir = hand.dataset.hand === "top" ? -1 : 1;
        gsap.fromTo(hand, { yPercent: dir * 16 }, {
          yPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: stage, start: "top 90%", end: "center 55%", scrub: 0.6 },
        });
      });
      layers.forEach((layer) => {
        const k = Number(layer.dataset.layer);
        gsap.fromTo(layer, { y: 26 * k }, {
          y: -26 * k,
          ease: "none",
          scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 0.6 },
        });
      });

      // La línea que baja a "Cómo ayudo" se dibuja con el scroll.
      gsap.fromTo(tail, { clipPath: "inset(0% 0% 100% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: { trigger: tail, start: "top 92%", end: "bottom 72%", scrub: 0.5 },
      });

      // 2 y 3. Pluma y cerebro.
      brain.dataset.drawing = "on";
      lines.forEach((l) => {
        l.style.strokeDasharray = "1 2";
        l.style.strokeDashoffset = "1";
      });

      const S = { t: 0, q: 0, lift: 0 };
      let started = false;
      let done = false;
      let dirty = true;
      const tip = FEATHER.tip;

      let segs: Seg[] = [];
      let total = 1;
      const buildSegs = () => {
        segs = [];
        let prev: [number, number] | null = null;
        let at = 0;
        lines.forEach((path) => {
          const len = path.getTotalLength();
          const a = path.getPointAtLength(0);
          const b = path.getPointAtLength(len);
          if (prev) {
            const weight = 30 + Math.hypot(a.x - prev[0], a.y - prev[1]) * 0.5;
            segs.push({ kind: "move", start: at, weight, from: prev, to: [a.x, a.y] });
            at += weight;
          }
          segs.push({ kind: "draw", start: at, weight: len, path, len });
          at += len;
          prev = [b.x, b.y];
        });
        total = at;
      };
      buildSegs();

      const toScreen = (x: number, y: number) => {
        const pt = brain.createSVGPoint();
        pt.x = x;
        pt.y = y;
        const out = pt.matrixTransform(brain.getScreenCTM()!);
        return { x: out.x, y: out.y };
      };

      // Dónde queda la punta (en pantalla) cuando el dibujo va en q, de 0 a 1.
      const penAt = (q: number) => {
        const at = q * total;
        const first = lines[0].getPointAtLength(0);
        let pen: [number, number] = [first.x, first.y];
        let lift = 0;
        for (const seg of segs) {
          if (at < seg.start) break;
          const k = clamp((at - seg.start) / seg.weight);
          lift = 0;
          if (seg.kind === "draw") {
            const p = seg.path!.getPointAtLength(seg.len! * k);
            pen = [p.x, p.y];
          } else {
            const e = smooth(k);
            pen = [lerp(seg.from![0], seg.to![0], e), lerp(seg.from![1], seg.to![1], e)];
            lift = k < 1 ? Math.sin(Math.PI * k) * Math.min(26, seg.weight * 0.14) : 0;
          }
        }
        const screen = toScreen(pen[0], pen[1]);
        return { x: screen.x, y: screen.y - lift };
      };

      const paint = (q: number) => {
        const at = q * total;
        segs.forEach((seg) => {
          if (seg.kind === "draw") seg.path!.style.strokeDashoffset = String(1 - clamp((at - seg.start) / seg.weight));
        });
      };

      const place = (time: number) => {
        dirty = false;
        const appear = span(S.t, 0, 0.1);
        // Ya dibujado, la pluma solo se ve si la persona sube; se apaga al llegar al cerebro.
        const fade = done ? 1 - span(S.t, 0.72, 1) : 1;
        const opacity = appear * fade * (1 - span(S.lift, 0, 0.9));
        if (opacity <= 0.001) {
          if (feather.style.visibility !== "hidden") feather.style.visibility = "hidden";
          return;
        }
        feather.style.visibility = "visible";
        feather.style.opacity = opacity.toFixed(3);

        const box = brain.getBoundingClientRect();
        const size = clamp(box.width / 1150, 0.32, 0.56);
        const drawRot = 22;
        let x: number;
        let y: number;
        let rot: number;
        if (started && !done) {
          const pen = penAt(S.q);
          x = pen.x + S.lift * 46;
          y = pen.y - S.lift * 84;
          rot = drawRot + S.lift * 16;
        } else {
          // Baja desde el final de la última frase hasta donde empieza la primera línea.
          const o = origin.getBoundingClientRect();
          const from = { x: o.left + 4, y: o.top + o.height * 0.72 };
          const to = penAt(0);
          const e = smooth(S.t);
          const weave = Math.sin(e * Math.PI * 2) * (1 - e);
          x = lerp(from.x, to.x, e) + weave * innerWidth * 0.05;
          y = lerp(from.y, to.y, e);
          rot = lerp(34, drawRot, e) + weave * 12;
        }
        rot += (Math.sin(time * 1.25) * 2.2 + Math.sin(time * 0.7 + 1.3) * 1.5) * (started && !done ? 0.3 : 1);
        const scale = lerp(0.25, 1, appear) * size;
        feather.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)}) translate(${-tip[0]}px,${-tip[1]}px)`;
      };

      const start = () => {
        if (started) return;
        started = true;
        dirty = true;
        gsap.to(S, {
          q: 1,
          duration: innerWidth >= 768 ? 4.4 : 3.8,
          ease: "power1.inOut",
          onUpdate: () => {
            paint(S.q);
            dirty = true;
          },
          onComplete: () => {
            lines.forEach((l) => l.style.removeProperty("stroke-dasharray"));
            delete brain.dataset.drawing;
            window.dispatchEvent(new Event("brain:drawn"));
            gsap.to(S, {
              lift: 1,
              duration: 1.1,
              ease: "power2.in",
              onUpdate: () => (dirty = true),
              onComplete: () => {
                done = true;
                S.lift = 0;
                dirty = true;
              },
            });
          },
        });
      };

      gsap.to(S, {
        t: 1,
        ease: "none",
        onUpdate: () => {
          dirty = true;
          if (S.t > 0.985) start();
        },
        scrollTrigger: {
          trigger: last,
          start: "top 62%",
          endTrigger: brain,
          end: "top 45%",
          scrub: 0.6,
          onRefresh: () => (dirty = true),
        },
      });

      const tick = (time: number) => {
        if (dirty || (started && !done)) place(time);
        else if (S.t > 0 && S.t < 1) place(time);
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        feather.style.visibility = "hidden";
        delete brain.dataset.drawing;
        lines.forEach((l) => l.removeAttribute("style"));
        gsap.set([...hands, ...layers, tail, ...verses.flatMap((v) => [...v.querySelectorAll(".vl-i")])], { clearProps: "all" });
      };
    });

    // Las medidas dependen de la tipografía ya cargada.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, []);

  return (
    <div className="feather-fly" ref={fly} aria-hidden="true">
      <FeatherArt />
    </div>
  );
}
