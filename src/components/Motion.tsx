"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Un efecto protagonista por sección. Sin JS o con movimiento reducido,
// la página se ve en su estado final.
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px)",
        pinned: "(min-width: 1024px) and (min-height: 600px) and (pointer: fine)",
        mouse: "(min-width: 1024px) and (pointer: fine)",
      },
      (context) => {
        const { motion, desktop, pinned, mouse } = context.conditions as Record<
          "motion" | "desktop" | "pinned" | "mouse",
          boolean
        >;
        if (!motion) return;

        // 1. Hero: las líneas y la figura siguen un poco al cursor.
        const heroSection = document.querySelector<HTMLElement>(".hero");
        let follow: ((event: PointerEvent) => void) | undefined;
        if (mouse && heroSection) {
          const layers = gsap.utils.toArray<HTMLElement>("[data-depth]").map((layer) => ({
            depth: Number(layer.dataset.depth),
            x: gsap.quickTo(layer, "x", { duration: 0.8, ease: "power3" }),
            y: gsap.quickTo(layer, "y", { duration: 0.8, ease: "power3" }),
          }));
          follow = (event) => {
            const box = heroSection.getBoundingClientRect();
            const px = (event.clientX - box.left) / box.width - 0.5;
            const py = (event.clientY - box.top) / box.height - 0.5;
            layers.forEach((layer) => {
              layer.x(px * layer.depth);
              layer.y(py * layer.depth);
            });
          };
          heroSection.addEventListener("pointermove", follow);
        }

        const lenis = new Lenis({ anchors: true, lerp: 0.1 });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        // 2. Empatía: las palabras se iluminan con el scroll.
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "[data-words]", start: "top 78%", end: "bottom 55%", scrub: 0.6 },
          },
        );

        // 3. Servicios: la línea baja y se abre en tres ramas (solo desktop).
        if (desktop) {
          gsap.from("[data-trunk]", {
            scaleY: 0,
            ease: "none",
            scrollTrigger: { trigger: ".services-top", start: "top bottom", end: "bottom 70%", scrub: 0.5 },
          });
          gsap.fromTo(
            "[data-branches]",
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: "[data-branches]", start: "top 85%", end: "bottom 60%", scrub: 0.5 },
            },
          );
          gsap.utils.toArray<HTMLElement>("[data-bubble]").forEach((bubble) => {
            gsap.fromTo(
              bubble,
              { y: -20 * Number(bubble.dataset.bubble) },
              {
                y: 30 * Number(bubble.dataset.bubble),
                ease: "none",
                scrollTrigger: { trigger: ".services-top", start: "top bottom", end: "bottom top", scrub: 1 },
              },
            );
          });
        }

        // Cortina: la sección anterior se queda quieta mientras el bloque sube.
        if (pinned) {
          ScrollTrigger.create({
            trigger: ".services-inner",
            start: "bottom bottom",
            end: "+=100%",
            pin: true,
            pinSpacing: false,
            refreshPriority: 1,
          });
        }

        // Fotos de la cortina: cada una a su velocidad.
        const reach = desktop ? 130 : 24;
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((photo) => {
          const speed = Number(photo.dataset.speed);
          gsap.fromTo(
            photo,
            { y: reach * speed },
            {
              y: -reach * speed,
              ease: "none",
              scrollTrigger: { trigger: ".curtain", start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        });

        // 4. Proceso: el tallo se dibuja a medida que avanzas (solo desktop).
        if (desktop) {
          gsap.fromTo(
            "[data-stem]",
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: "[data-steps]", start: "top 85%", end: "bottom 95%", scrub: 0.6 },
            },
          );
        }

        // 5. Profesional: parallax leve de la foto (solo desktop).
        if (desktop) {
          gsap.fromTo(
            "[data-parallax]",
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: "[data-portrait]", start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }

        return () => {
          if (follow) heroSection?.removeEventListener("pointermove", follow);
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      },
    );

    return () => mm.revert();
  }, []);

  return null;
}
