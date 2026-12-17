import { inside } from "@/data/site";
import { Brain } from "./Brain";

// "Lo que pasa por dentro". El marcado muestra el estado final: todo visible y
// estático (sin JS o con movimiento reducido). En escritorio, Journey.tsx lo pasa
// a escena fija y la pluma dibuja el cerebro.
export function Inside() {
  return (
    <section className="section inside" aria-labelledby="inside-title">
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
