import { services } from "@/data/site";

// "Cómo ayudo": recibe la línea que sale del cerebro y la reparte en tres ramas.
// En celular es una sola línea al margen con una curva hacia cada servicio.
export function Services() {
  return (
    <section className="section services" id="servicios" aria-labelledby="services-title">
      {/* En escritorio esta caja queda quieta mientras la cortina la cubre. */}
      <div className="services-inner">
        <div className="services-top">
          <span className="trunk" data-trunk aria-hidden="true" />
          {[18, 46, 74].map((top, i) => (
            <span
              key={top}
              className="trunk-bubble"
              data-bubble={i + 1}
              style={{ top: `${top}%` }}
              aria-hidden="true"
            />
          ))}
          <div className="section-head">
            <p className="eyebrow">Cómo ayudo</p>
            <h2 id="services-title">
              Tres formas de <em>acompañar</em>
            </h2>
          </div>
        </div>

        <svg className="branches" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" data-branches>
          {[166.67, 500, 833.33].map((x) => (
            <path key={x} d={`M500 0C500 60 ${x} 35 ${x} 100`} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

        <ul className="service-list">
          {services.map((s) => (
            <li key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <a className="link" href="#agenda">
                Pedir cita
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
