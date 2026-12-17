import Image from "next/image";
import { hero, professionalPhoto, site } from "@/data/site";
import { Flower } from "./Chrome";
import { Branch, HeroWash, Petals, heroPetals } from "./collage/Collage";
import { HeroRings } from "./HeroRings";
import { HeroCta } from "./HeroCta";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="demo-mark">
          <strong>{site.demoMark}.</strong> {site.demoDetail}
        </p>
        <h1 id="hero-title">
          <span className="rise">Un lugar para </span>
          <span className="rise">
            hablar <em>con calma.</em>
          </span>
        </h1>
        <p className="hero-sub rise">
          Psicología clínica para personas adultas, en {site.city} y en línea, con {site.professional}.
        </p>
        <HeroCta />
      </div>

      <div className="hero-art">
        {/* data-depth: cuánto se mueve cada capa con el cursor (ver Motion.tsx). */}
        <HeroRings />
        <HeroWash />

        {/* Rama de sietecueros en línea, detrás de la figura. */}
        <div className="hero-branch" data-depth="10">
          <Branch />
        </div>

        {/* Segundo aro, fino y punteado. */}
        <svg className="hero-dotring" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="292" />
        </svg>

        {/* Aro abierto: el hueco, abajo a la izquierda, es el sitio del sello. */}
        <svg className="hero-ring" viewBox="0 0 600 600" aria-hidden="true">
          <path d="M 43.2 383.4 A 270 270 0 1 1 221.1 558.2" pathLength="1" />
        </svg>

        <figure className="hero-person">
          <div className="hero-cutout" data-depth="14">
            <Image
              src={professionalPhoto.cutout}
              alt={professionalPhoto.alt}
              fill
              preload
              sizes="(min-width: 1024px) 46vw, 100vw"
            />
          </div>
          <figcaption>Imagen generada con IA</figcaption>
        </figure>

        <Petals list={heroPetals} className="petal hero-petal" />

        <div className="seal" role="img" aria-label={site.practiceFull}>
          <svg className="seal-text" viewBox="0 0 120 120" aria-hidden="true">
            <path id="seal-path" d="M 60 60 m -45 0 a 45 45 0 1 1 90 0 a 45 45 0 1 1 -90 0" fill="none" />
            <text>
              <textPath href="#seal-path" textLength="278" lengthAdjust="spacing">
                {hero.seal}
              </textPath>
            </text>
          </svg>
          <Flower className="seal-flower" />
        </div>
      </div>
    </section>
  );
}
