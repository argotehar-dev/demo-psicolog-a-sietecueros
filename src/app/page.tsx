import Image from "next/image";
import { Agenda } from "@/components/Agenda";
import { Footer, Header } from "@/components/Chrome";
import { Curtain } from "@/components/Curtain";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { Inside } from "@/components/Inside";
import { Motion } from "@/components/Motion";
import { Phrases } from "@/components/Phrases";
import { Services } from "@/components/Services";
import { pain, process, professionalPhoto, site } from "@/data/site";

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span data-word>{word}</span>{" "}
    </span>
  ));
}

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Hero */}
        <Hero />

        {/* 2. Dolor y empatía */}
        <section className="section pain" aria-labelledby="pain-title">
          <p className="eyebrow">A veces se ve así</p>
          <div data-words>
            <h2 id="pain-title" className="pain-lead">
              <Words text={pain.lead} />
            </h2>
            <ul>
              {pain.lines.map((line) => (
                <li key={line}>
                  <Words text={line} />
                </li>
              ))}
            </ul>
            <p className="pain-close">
              <Words text={pain.close} />
            </p>
          </div>
        </section>

        <Inside />

        {/* 3. Servicios y método, con la cortina que los cubre */}
        <Services />
        <Curtain />

        {/* 4. Proceso (en lugar de testimonios) */}
        <section className="section process" id="proceso" aria-labelledby="process-title">
          <div className="section-head">
            <p className="eyebrow">El proceso</p>
            <h2 id="process-title">
              Qué pasa <em>desde que escribes</em>
            </h2>
          </div>
          <div className="steps-wrap" data-steps>
            {/* Pasa por 125, 375, 625 y 875: el centro de cada una de las cuatro filas. */}
            {["stem", "stem stem-draw"].map((name) => (
              <svg
                key={name}
                className={name}
                viewBox="0 0 100 1000"
                preserveAspectRatio="none"
                aria-hidden="true"
                data-stem={name !== "stem" || undefined}
              >
                <path
                  d="M50 125 C 68 190, 68 310, 50 375 S 32 560, 50 625 S 68 810, 50 875"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ))}
            <ol className="steps">
              {process.map((p) => (
                <li key={p.step}>
                  <p className="step-time">{p.time}</p>
                  <h3>{p.step}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. Profesional */}
        <section className="section about" id="elisa" aria-labelledby="about-title">
          <figure className="portrait">
            <div className="portrait-frame" data-portrait>
              <div className="portrait-image" data-parallax>
                <Image
                  src={professionalPhoto.portrait}
                  alt={professionalPhoto.alt}
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                />
              </div>
            </div>
            <figcaption>Imagen generada con IA</figcaption>
          </figure>
          <div className="about-copy">
            <p className="eyebrow">La profesional</p>
            <h2 id="about-title">
              {site.firstName} <em>Marroquín Arbeláez</em>
            </h2>
            <blockquote>
              <p>
                Trabajo con personas adultas. Me interesa que la consulta sea un sitio donde puedas ir despacio,
                preguntar lo que no entiendes y decir que algo no te está sirviendo.
              </p>
              <p>
                No tengo respuestas listas para tu vida. Sí puedo pensar contigo, con método y con atención.
              </p>
            </blockquote>
            <dl className="credentials">
              <div>
                <dt>Profesión</dt>
                <dd>{site.role}</dd>
              </div>
              <div>
                <dt>Formación</dt>
                <dd>Universidad y posgrado: dato de ejemplo</dd>
              </div>
              <div>
                <dt>Registro</dt>
                <dd>{site.registry}</dd>
              </div>
            </dl>
          </div>
        </section>

        <Phrases />

        {/* 6. FAQ */}
        <section className="section faq" id="preguntas" aria-labelledby="faq-title">
          <div className="section-head">
            <p className="eyebrow">Preguntas</p>
            <h2 id="faq-title">
              Antes de <em>escribir</em>
            </h2>
          </div>
          <Faq />
        </section>

        {/* 7. Agenda */}
        <section className="section agenda" id="agenda" aria-labelledby="agenda-title">
          <div className="section-head">
            <p className="eyebrow">Agenda</p>
            <h2 id="agenda-title">
              Pide tu <em>primera cita</em>
            </h2>
            <p>No te preguntamos el motivo de consulta. Eso se habla en la sesión, si quieres.</p>
          </div>
          <Agenda />
        </section>
      </main>
      <Footer />
      <Motion />
    </>
  );
}
