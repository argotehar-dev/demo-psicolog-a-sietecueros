"use client";

import { useState } from "react";
import { phrases } from "@/data/site";

// Dos cintas en sentidos opuestos. Se detienen al pasar el cursor, al tocarlas
// o con el botón. Con movimiento reducido se ven como una lista quieta.
export function Phrases() {
  const [paused, setPaused] = useState(false);
  const toggle = () => setPaused((value) => !value);

  return (
    <section className="section phrases" aria-labelledby="phrases-title">
      <div className="section-head">
        <h2 id="phrases-title">
          Frases que quizá te <em>suenen</em>
        </h2>
      </div>
      <div className="marquee" data-paused={paused} onClick={toggle}>
        {phrases.map((row, i) => (
          <div className="marquee-row" key={i}>
            {/* La segunda copia cierra el bucle y no se lee en voz alta. */}
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {row.map((phrase) => (
                  <li key={phrase}>{phrase}</li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <button type="button" className="link marquee-toggle" onClick={toggle}>
        {paused ? "Reanudar las frases" : "Pausar las frases"}
      </button>
    </section>
  );
}
