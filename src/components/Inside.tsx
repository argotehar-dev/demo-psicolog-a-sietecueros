"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { inside } from "@/data/site";
import { Brain, type PartId } from "./Brain";
import { createScene } from "./brainScene";

// "Lo que pasa por dentro". El marcado muestra el estado final: todo visible y
// estático (sin JS o con movimiento reducido). En escritorio pasa a escena fija.
export function Inside() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current!;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        const svg = section.querySelector<SVGSVGElement>(".brain-main")!;
        const lines = svg.querySelectorAll(".brain-lines path");
        const hidden = { strokeDasharray: "1 2", strokeDashoffset: 1 };

        // Celular y táctil: sin pin. El cerebro se dibuja una sola vez.
        if (!desktop) {
          gsap.fromTo(lines, hidden, {
            strokeDashoffset: 0,
            duration: 1.8,
            ease: "power1.inOut",
            scrollTrigger: { trigger: svg, start: "top 80%", once: true },
          });
          return;
        }

        section.dataset.scene = "on";
        const scene = createScene(section, inside.parts.map((p) => p.id as PartId));

        // Momento 1: el cerebro termina de dibujarse cuando la escena queda fija.
        gsap.fromTo(lines, hidden, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top 75%", end: "top top", scrub: 0.5 },
        });

        // Momentos 2 y 3, y la salida en forma de línea: 2 pantallas fijas.
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: () => scene.render(state.p),
          scrollTrigger: {
            trigger: section.querySelector(".inside-stage"),
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            refreshPriority: 2,
            onRefresh: () => {
              scene.layout();
              scene.render(state.p);
            },
          },
        });

        return () => {
          scene.destroy();
          delete section.dataset.scene;
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section className="section inside" ref={root} aria-labelledby="inside-title">
      <div className="inside-stage">
        <h2 id="inside-title">
          Lo que sientes también <em>pasa por dentro</em>
        </h2>
        <div className="inside-art">
          <Brain />
        </div>
        <ol className="inside-parts">
          {inside.parts.map((part) => (
            <li key={part.id} data-part={part.id}>
              <Brain part={part.id} />
              <h3>{part.name}</h3>
              <p>{part.text}</p>
            </li>
          ))}
        </ol>
        <p className="inside-note">{inside.note}</p>
      </div>
      {/* Sin escena fija: tramo simple de la línea hasta "Cómo ayudo". */}
      <svg className="inside-tail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="tail-mobile" d="M100 0C100 60 0 40 0 100" vectorEffect="non-scaling-stroke" />
        <path className="tail-desktop" d="M50 0V100" vectorEffect="non-scaling-stroke" />
      </svg>
    </section>
  );
}
