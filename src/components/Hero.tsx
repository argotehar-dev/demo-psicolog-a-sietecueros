import Image from "next/image";
import { professionalPhoto, site } from "@/data/site";
import { HeroCta } from "./HeroCta";
import { HeroFlow } from "./HeroFlow";

// Hero mínimo: texto, botón, la figura y tres líneas que pasan por detrás.
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroFlow />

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
        <figure className="hero-person">
          {/* data-depth: parallax mínimo con el cursor (ver Motion.tsx). */}
          <div className="hero-cutout" data-depth="10">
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
      </div>
    </section>
  );
}
