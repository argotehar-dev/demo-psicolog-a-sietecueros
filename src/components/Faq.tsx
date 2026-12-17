"use client";

import { useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { faq } from "@/data/site";

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="faq-list">
      {faq.map((item, i) => {
        const isOpen = open === i;
        return (
          <div className="faq-item" data-open={isOpen} key={item.q}>
            <h3>
              <button
                type="button"
                id={`faq-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <span className="faq-sign" aria-hidden="true" />
              </button>
            </h3>
            <div
              className="faq-panel"
              id={`faq-a-${i}`}
              role="region"
              aria-labelledby={`faq-q-${i}`}
              onTransitionEnd={(e) => {
                // La página cambia de alto: se recalculan los efectos de scroll.
                if (e.propertyName === "grid-template-rows") ScrollTrigger.refresh();
              }}
            >
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
