import { pain } from "@/data/site";
import { PoemCollage } from "./collage/Collage";
import { FeatherArt } from "./collage/Feather";

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span data-word>{word}</span>{" "}
    </span>
  ));
}

// Empatía como poema: una columna centrada, con el collage detrás. Sin JS o con
// movimiento reducido todo se ve en su estado final. En escritorio, Journey.tsx
// fija la escena, ilumina las palabras y las convierte en una pluma.
export function Poem() {
  return (
    <section className="poem" aria-labelledby="pain-title">
      <div className="poem-stage">
        <PoemCollage />
        <div className="poem-text" data-words>
          <p className="eyebrow">
            <Words text="A veces se ve así" />
          </p>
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
          <p className="pain-close" data-accent>
            <Words text={pain.close} />
          </p>
        </div>
      </div>
      {/* Celular y movimiento reducido: la pluma queda como adorno que baja un poco. */}
      <div className="feather-inline" aria-hidden="true">
        <FeatherArt />
      </div>
    </section>
  );
}
