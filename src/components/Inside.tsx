"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { inside } from "@/data/site";
import { Brain, type PartId } from "./Brain";

const parts = inside.parts;
const INTERVAL = 5200;

// "Lo que pasa por dentro": un cerebro, tres selectores y un texto corto.
// Journey.tsx dibuja el cerebro una vez al llegar y avisa con "brain:drawn".
// Desde ahí, y mientras se vea en pantalla, la selección avanza sola hasta que la
// persona toque, pase el cursor por un selector o use el teclado.
// Sin JS o con movimiento reducido: queda elegida la primera zona, quieta.
export function Inside() {
  const [active, setActive] = useState<PartId>(parts[0].id);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  const touched = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const running = armed && inView;

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const onDrawn = () => {
      if (!touched.current) setArmed(true);
    };
    window.addEventListener("brain:drawn", onDrawn);
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    watcher.observe(stage.current!);
    return () => {
      window.removeEventListener("brain:drawn", onDrawn);
      watcher.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setActive((now) => parts[(parts.findIndex((p) => p.id === now) + 1) % parts.length].id);
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [running]);

  // Cualquier gesto de la persona apaga el avance automático para siempre.
  const pick = useCallback((id: PartId) => {
    touched.current = true;
    setArmed(false);
    setActive(id);
  }, []);

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = parts.findIndex((p) => p.id === active);
    const to =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? (at + 1) % parts.length
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? (at + parts.length - 1) % parts.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? parts.length - 1
              : -1;
    if (to < 0) return;
    event.preventDefault();
    pick(parts[to].id);
    tabs.current[to]?.focus();
  };

  return (
    <section className="section inside" aria-labelledby="inside-title">
      <div className="inside-stage" ref={stage}>
        <h2 id="inside-title">
          Lo que sientes también <em>pasa por dentro</em>
        </h2>

        <div className="inside-art">
          <Brain active={active} onPick={pick} />
        </div>

        <div className="parts-tabs" role="tablist" aria-label="Zonas del cerebro" onKeyDown={onKey}>
          {parts.map((part, i) => {
            const on = part.id === active;
            return (
              <button
                key={part.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${part.id}`}
                aria-selected={on}
                aria-controls={`panel-${part.id}`}
                tabIndex={on ? 0 : -1}
                className="part-tab"
                onClick={() => pick(part.id)}
                onPointerEnter={(event) => event.pointerType === "mouse" && pick(part.id)}
              >
                {part.name}
                {on && running && <i className="tab-progress" key={`${part.id}-run`} aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="parts-text">
          {parts.map((part) => (
            <div
              key={part.id}
              role="tabpanel"
              id={`panel-${part.id}`}
              aria-labelledby={`tab-${part.id}`}
              className="part-text"
              data-active={part.id === active || undefined}
            >
              <h3>{part.name}</h3>
              <p>{part.text}</p>
            </div>
          ))}
        </div>

        <p className="inside-note">{inside.note}</p>
      </div>

      {/* La línea que baja a "Cómo ayudo". En celular corre por el margen izquierdo. */}
      <svg className="inside-tail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="tail-mobile" d="M100 0C100 60 0 40 0 100" vectorEffect="non-scaling-stroke" />
        <path className="tail-desktop" d="M50 0V100" vectorEffect="non-scaling-stroke" />
      </svg>
    </section>
  );
}
