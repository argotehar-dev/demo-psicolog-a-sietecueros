"use client";

import { useEffect, useState } from "react";

// Barra fija inferior con un botón, solo en celular: aparece cuando el botón del hero sale de la
// pantalla y se oculta al llegar a la agenda (y no vuelve debajo de ella).
// En escritorio no existe: el encabezado ya trae "Pedir cita".
export function MobileCta() {
  const [pastHero, setPastHero] = useState(false);
  const [atAgenda, setAtAgenda] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".hero-actions");
    const agenda = document.querySelector("#agenda");
    if (!hero || !agenda) return;

    const heroWatcher = new IntersectionObserver(([entry]) =>
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    // Se oculta en cuanto la agenda asoma por abajo, y se queda oculto si ya quedó atrás.
    const agendaWatcher = new IntersectionObserver(
      ([entry]) => setAtAgenda(entry.isIntersecting || entry.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -12% 0px" },
    );
    heroWatcher.observe(hero);
    agendaWatcher.observe(agenda);
    return () => {
      heroWatcher.disconnect();
      agendaWatcher.disconnect();
    };
  }, []);

  return (
    <div className="mobile-cta" data-show={(pastHero && !atAgenda) || undefined}>
      <a href="#agenda">Pedir cita</a>
    </div>
  );
}
