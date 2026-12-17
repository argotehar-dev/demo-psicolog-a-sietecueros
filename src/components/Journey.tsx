"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { inside } from "@/data/site";
import type { PartId } from "./Brain";
import { createScene } from "./brainScene";
import { FEATHER, FeatherArt, featherTargets } from "./collage/Feather";
import { rng } from "./collage/shapes";

// Un solo recorrido: poema → pluma → cerebro → "Cómo ayudo".
//
// En escritorio (mouse, pantalla alta) el poema queda fijo, las palabras se
// iluminan, las manos se acercan y las letras se desprenden para formar una pluma.
// La pluma baja con el scroll hasta el cerebro y lo dibuja con su punta. Todo es
// función del scroll, así que al subir se deshace sin saltos.
//
// En celular o táctil: sin fijar, sin efectos de cursor, bajada corta de la pluma.
// Con movimiento reducido no hace nada: el marcado ya muestra el estado final.

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const span = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

// Reparto del scroll en el poema (0 a 1).
const POEM = { light: [0.02, 0.44], hands: [0.02, 0.46], swap: 0.52, gather: 0.2, letters: [0.84, 0.94], feather: [0.8, 0.92], art: [0.76, 1] } as const;
// Escena del cerebro: primero dibuja la pluma, luego sigue como estaba.
const PIN_DRAW = 0.72;
const PIN_SCENE = 1.2;
const DRAW_SHARE = PIN_DRAW / (PIN_DRAW + PIN_SCENE);

type Letter = {
  el: HTMLElement;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  angle: number;
  bow: number;
  delay: number;
  turn: number;
};

type Seg = { kind: "draw" | "move"; start: number; weight: number; path?: SVGPathElement; len?: number; from?: [number, number]; to?: [number, number]; index?: number };

export function Journey() {
  const fly = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const feather = fly.current!;
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        const poem = document.querySelector<HTMLElement>(".poem")!;
        const stage = poem.querySelector<HTMLElement>(".poem-stage")!;
        const text = poem.querySelector<HTMLElement>(".poem-text")!;
        const art = [...poem.querySelectorAll<HTMLElement>(".poem-art, .poem-hands")];
        const words = [...poem.querySelectorAll<HTMLElement>("[data-word]")];
        const hands = [...poem.querySelectorAll<HTMLElement>("[data-hand]")];
        const layers = [...poem.querySelectorAll<HTMLElement>("[data-layer]")];
        const section = document.querySelector<HTMLElement>(".inside")!;
        const insideStage = section.querySelector<HTMLElement>(".inside-stage")!;
        const brain = section.querySelector<SVGSVGElement>(".brain-main")!;
        const lines = [...brain.querySelectorAll<SVGPathElement>(".brain-lines path")];

        // Las palabras pasan de gris oscuro (legible) a tinta: nunca quedan casi invisibles.
        let lastLit = -1;
        const light = (u: number) => {
          const key = Math.round(u * 400);
          if (key === lastLit) return;
          lastLit = key;
          const x = u * (words.length + 7);
          words.forEach((w, j) => w.style.setProperty("--lit", clamp((x - j) / 7).toFixed(2)));
        };

        // ───────────── Celular y táctil ─────────────
        if (!desktop) {
          const inline = poem.querySelector<HTMLElement>(".feather-inline")!;
          const state = { u: 0 };
          gsap.to(state, {
            u: 1,
            ease: "none",
            onUpdate: () => light(state.u),
            scrollTrigger: { trigger: text, start: "top 78%", end: "bottom 62%", scrub: 0.5 },
          });
          hands.forEach((hand) => {
            const top = hand.dataset.hand === "top";
            gsap.fromTo(hand, { yPercent: top ? -16 : 16 }, {
              yPercent: 0,
              ease: "none",
              scrollTrigger: { trigger: stage, start: "top 85%", end: "center 45%", scrub: 0.6 },
            });
          });
          // Bajada corta y simple: la pluma se mece un poco y llega al cerebro.
          gsap
            .timeline({ scrollTrigger: { trigger: inline, start: "top 92%", end: "bottom 30%", scrub: 0.6 } })
            .fromTo(inline, { y: -26, rotate: -9 }, { y: 18, rotate: 7, ease: "none", duration: 1 })
            .to(inline, { y: 66, rotate: -3, ease: "none", duration: 1 });
          gsap.fromTo(lines, { strokeDasharray: "1 2", strokeDashoffset: 1 }, {
            strokeDashoffset: 0,
            duration: 1.8,
            ease: "power1.inOut",
            scrollTrigger: { trigger: brain, start: "top 80%", once: true },
          });
          return () => {
            lines.forEach((l) => l.removeAttribute("style"));
            words.forEach((w) => w.style.removeProperty("--lit"));
          };
        }

        // ───────────── Escritorio ─────────────
        poem.dataset.scene = "on";
        section.dataset.scene = "on";
        const scene = createScene(section, inside.parts.map((p) => p.id as PartId));
        lines.forEach((l) => {
          l.style.strokeDasharray = "1 2";
          l.style.strokeDashoffset = "1";
        });

        const S = { poem: 0, desc: 0, draw: 0 };
        const pin = { p: 0 };
        let dirty = true;

        // Pluma: pose de reunión (centro de la pantalla) y pose de dibujo.
        const gatherPose = { x: 0, y: 0, rot: 12, s: 1 };
        const drawPose = { rot: 24, s: 1 };
        const tip = FEATHER.tip;

        // Letras
        let overlay: HTMLElement | null = null;
        let letters: Letter[] = [];
        let overlayOn = false;

        const buildLetters = () => {
          overlay?.remove();
          const layer = document.createElement("div");
          layer.className = "poem-letters";
          layer.setAttribute("aria-hidden", "true");
          overlay = layer;
          const box = stage.getBoundingClientRect();
          const found: { el: HTMLElement; cx: number; cy: number }[] = [];
          words.forEach((word) => {
            const node = word.firstChild as Text | null;
            if (!node) return;
            const cs = getComputedStyle(word);
            const accent = !!word.closest("[data-accent]");
            for (let i = 0; i < node.length; i++) {
              const range = document.createRange();
              range.setStart(node, i);
              range.setEnd(node, i + 1);
              const b = range.getBoundingClientRect();
              if (!b.width) continue;
              const el = document.createElement("span");
              el.className = "poem-letter";
              if (accent) el.dataset.accent = "";
              el.textContent = node.data[i];
              el.style.cssText = `left:${(b.left - box.left).toFixed(1)}px;top:${(b.top - box.top).toFixed(1)}px;font-size:${cs.fontSize};font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-family:${cs.fontFamily};letter-spacing:${cs.letterSpacing};line-height:${b.height.toFixed(1)}px;height:${b.height.toFixed(1)}px`;
              layer.appendChild(el);
              found.push({ el, cx: b.left - box.left + b.width / 2, cy: b.top - box.top + b.height / 2 });
            }
          });
          stage.appendChild(layer);

          // Cada letra va a un punto de la pluma: de arriba abajo, en el mismo orden.
          const targets = featherTargets();
          const stride = targets.length / found.length;
          const sorted = [...found].sort((a, b) => a.cy - b.cy || a.cx - b.cx);
          const random = rng(5);
          const { x, y, rot, s } = gatherPose;
          const cos = Math.cos(rad(rot));
          const sin = Math.sin(rad(rot));
          letters = sorted.map((item, i) => {
            const t = targets[Math.min(targets.length - 1, Math.floor(i * stride))];
            const lx = (t.x - tip[0]) * s;
            const ly = (t.y - tip[1]) * s;
            const tx = x + lx * cos - ly * sin;
            const ty = y + lx * sin + ly * cos;
            return {
              el: item.el,
              cx: item.cx,
              cy: item.cy,
              dx: tx - item.cx,
              dy: ty - item.cy,
              angle: t.a + rot,
              bow: (random() - 0.5) * 220,
              delay: random(),
              turn: Math.round((random() - 0.5) * 3) * 360,
            };
          });
          overlayOn = false;
        };

        const renderLetters = (u: number) => {
          const on = u >= POEM.swap;
          if (on !== overlayOn) {
            overlayOn = on;
            overlay!.style.visibility = on ? "visible" : "hidden";
            text.style.visibility = on ? "hidden" : "visible";
          }
          if (!on) return;
          const fade = 1 - span(u, POEM.letters[0], POEM.letters[1]);
          overlay!.style.opacity = fade.toFixed(3);
          for (const l of letters) {
            const e = smooth(clamp((u - POEM.swap - l.delay * 0.1) / POEM.gather));
            const len = Math.hypot(l.dx, l.dy) || 1;
            const arc = Math.sin(Math.PI * e) * l.bow;
            const x = l.dx * e + (-l.dy / len) * arc;
            const y = l.dy * e + (l.dx / len) * arc;
            l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${((l.angle + l.turn) * e).toFixed(1)}deg) scale(${lerp(1, 0.46, e).toFixed(3)})`;
          }
        };

        // Pluma sobre el cerebro: la línea se dibuja siguiendo el orden del marcado.
        let segs: Seg[] = [];
        let total = 1;
        const buildSegs = () => {
          segs = [];
          let prev: [number, number] | null = null;
          let at = 0;
          lines.forEach((path, index) => {
            const len = path.getTotalLength();
            const a = path.getPointAtLength(0);
            const b = path.getPointAtLength(len);
            if (prev) {
              const weight = 30 + Math.hypot(a.x - prev[0], a.y - prev[1]) * 0.5;
              segs.push({ kind: "move", start: at, weight, from: prev, to: [a.x, a.y] });
              at += weight;
            }
            segs.push({ kind: "draw", start: at, weight: len, path, len, index });
            at += len;
            prev = [b.x, b.y];
          });
          total = at;
        };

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

        // Trazo de cada línea según q.
        const paint = (q: number) => {
          const at = q * total;
          segs.forEach((seg) => {
            if (seg.kind === "draw") seg.path!.style.strokeDashoffset = String(1 - clamp((at - seg.start) / seg.weight));
          });
        };

        // Cursor y balanceo de la pluma.
        const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };
        const onMove = (event: PointerEvent) => {
          pointer.x = event.clientX / innerWidth;
          pointer.y = event.clientY / innerHeight;
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const placeFeather = (time: number) => {
          const appear = span(S.poem, POEM.feather[0], POEM.feather[1]);
          const out = span(S.draw, 0.94, 1);
          const opacity = appear * (1 - out);
          if (opacity <= 0.001) {
            if (feather.style.visibility !== "hidden") feather.style.visibility = "hidden";
            return;
          }
          feather.style.visibility = "visible";
          feather.style.opacity = opacity.toFixed(3);

          pointer.sx += (pointer.x - pointer.sx) * 0.06;
          pointer.sy += (pointer.y - pointer.sy) * 0.06;

          let x = gatherPose.x;
          let y = gatherPose.y;
          let rot = gatherPose.rot;
          let s = gatherPose.s;
          let weave = 0;
          if (S.desc > 0 || S.draw > 0) {
            const e = smooth(clamp(S.desc));
            const pen = penAt(S.draw);
            // Baja desde el centro hasta donde empieza la primera línea, mecida como una hoja.
            x = lerp(gatherPose.x, pen.x, e);
            y = lerp(gatherPose.y, pen.y, e);
            weave = Math.sin(e * Math.PI * 2) * (1 - e);
            x += weave * innerWidth * 0.05;
            rot = lerp(gatherPose.rot, drawPose.rot, e) + weave * 14;
            s = lerp(gatherPose.s, drawPose.s, e);
            if (S.draw > 0) {
              x = pen.x;
              y = pen.y;
            }
          }
          // La punta no se mueve con el cursor mientras dibuja; antes sí, un poco.
          const free = 1 - clamp(S.desc * 1.5);
          x += (pointer.sx - 0.5) * 36 * free;
          y += (pointer.sy - 0.5) * 24 * free;
          rot += (pointer.sx - 0.5) * 14 * (1 - 0.5 * clamp(S.draw * 6));
          const sway = (Math.sin(time * 1.25) * 2.6 + Math.sin(time * 0.7 + 1.3) * 1.8) * (1 - 0.6 * clamp(S.draw * 6));
          rot += sway;
          x += out * 34;
          y -= out * 46;
          rot += out * 16;
          feather.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(${-tip[0]}px,${-tip[1]}px)`;
        };

        // Manos, capas y letras según el avance del poema.
        const renderPoem = () => {
          const u = S.poem;
          const vh = stage.clientHeight;
          light(clamp((u - POEM.light[0]) / (POEM.light[1] - POEM.light[0])));
          const come = span(u, POEM.hands[0], POEM.hands[1]);
          const part = span(u, 0.56, 0.86);
          hands.forEach((hand) => {
            const dir = hand.dataset.hand === "top" ? -1 : 1;
            gsap.set(hand, { y: dir * (lerp(0.15, 0, come) + part * 0.2) * vh, rotate: dir * part * 4 });
          });
          layers.forEach((layer) => gsap.set(layer, { y: (u - 0.5) * -70 * Number(layer.dataset.layer) }));
          art.forEach((el) => (el.style.opacity = (1 - span(u, POEM.art[0], POEM.art[1])).toFixed(3)));
          renderLetters(u);
        };

        const update = () => {
          dirty = false;
          renderPoem();
          paint(S.draw);
        };

        const layout = () => {
          const W = stage.clientWidth;
          const H = stage.clientHeight;
          gatherPose.s = (H * 0.66) / FEATHER.h;
          gatherPose.rot = 12;
          const c = rad(gatherPose.rot);
          const dx = (FEATHER.center[0] - tip[0]) * gatherPose.s;
          const dy = (FEATHER.center[1] - tip[1]) * gatherPose.s;
          gatherPose.x = W / 2 - (dx * Math.cos(c) - dy * Math.sin(c));
          gatherPose.y = H * 0.52 - (dx * Math.sin(c) + dy * Math.cos(c));
          drawPose.s = clamp((H * 0.4) / FEATHER.h, 0.3, 1.1);
          buildLetters();
          buildSegs();
          dirty = true;
        };

        // Cursor sobre el collage: las capas se mueven un poco y los pétalos se apartan.
        const depth = [...stage.querySelectorAll<HTMLElement>("[data-depth]")].map((el) => ({
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
          depth: Number(el.dataset.depth),
        }));
        const petals = [...stage.querySelectorAll<HTMLElement>("[data-petal]")].map((el) => ({
          el,
          x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3" }),
        }));
        const onStageMove = (event: PointerEvent) => {
          const box = stage.getBoundingClientRect();
          const px = (event.clientX - box.left) / box.width - 0.5;
          const py = (event.clientY - box.top) / box.height - 0.5;
          depth.forEach((d) => {
            d.x(px * d.depth);
            d.y(py * d.depth);
          });
          petals.forEach((p) => {
            const r = p.el.getBoundingClientRect();
            // Se mide desde donde el pétalo estaría sin el empujón.
            const bx = r.left + r.width / 2 - event.clientX - Number(gsap.getProperty(p.el, "x"));
            const by = r.top + r.height / 2 - event.clientY - Number(gsap.getProperty(p.el, "y"));
            const away = Math.hypot(bx, by) || 1;
            const push = clamp(1 - away / 220) * 70;
            p.x((bx / away) * push);
            p.y((by / away) * push);
          });
        };
        stage.addEventListener("pointermove", onStageMove);

        // Recorrido
        gsap.to(S, {
          poem: 1,
          ease: "none",
          onUpdate: () => (dirty = true),
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=162%",
            pin: true,
            scrub: 0.4,
            anticipatePin: 1,
            refreshPriority: 3,
            onRefresh: layout,
          },
        });
        gsap.to(S, {
          desc: 1,
          ease: "none",
          onUpdate: () => (dirty = true),
          scrollTrigger: { trigger: insideStage, start: "top bottom", end: "top top", scrub: 0.4 },
        });
        gsap.to(pin, {
          p: 1,
          ease: "none",
          onUpdate: () => {
            S.draw = clamp(pin.p / DRAW_SHARE);
            scene.render(clamp((pin.p - DRAW_SHARE) / (1 - DRAW_SHARE)));
            dirty = true;
          },
          scrollTrigger: {
            trigger: insideStage,
            start: "top top",
            end: `+=${(PIN_DRAW + PIN_SCENE) * 100}%`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            refreshPriority: 2,
            onRefresh: () => {
              scene.layout();
              S.draw = clamp(pin.p / DRAW_SHARE);
              scene.render(clamp((pin.p - DRAW_SHARE) / (1 - DRAW_SHARE)));
              dirty = true;
            },
          },
        });

        const tick = (time: number) => {
          if (dirty) update();
          placeFeather(time);
        };
        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("pointermove", onMove);
          stage.removeEventListener("pointermove", onStageMove);
          overlay?.remove();
          text.style.removeProperty("visibility");
          art.forEach((el) => el.style.removeProperty("opacity"));
          words.forEach((w) => w.style.removeProperty("--lit"));
          lines.forEach((l) => l.removeAttribute("style"));
          gsap.set([...hands, ...layers, ...stage.querySelectorAll("[data-depth], [data-petal]")], { clearProps: "transform,rotate" });
          feather.style.visibility = "hidden";
          scene.destroy();
          delete poem.dataset.scene;
          delete section.dataset.scene;
        };
      },
    );

    // Las medidas de las letras dependen de la tipografía ya cargada.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, []);

  return (
    <div className="feather-fly" ref={fly} aria-hidden="true">
      <FeatherArt />
    </div>
  );
}
