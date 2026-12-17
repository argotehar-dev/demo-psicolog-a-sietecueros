import { poem } from "@/data/site";
import { PoemCollage } from "./collage/Collage";

// Preámbulo en cuatro frases sobre un collage corto. Cada línea sale de una máscara
// con el scroll (Journey.tsx). Sin JS o con movimiento reducido todo se ve ya revelado.
// La pluma sale del final de la última frase.
export function Poem() {
  return (
    <section className="poem" aria-label="A veces se ve así">
      <div className="poem-stage">
        <PoemCollage />
        <div className="poem-verses">
          {poem.map((verse, i) => {
            const last = i === poem.length - 1;
            return (
              <p key={verse.head} className="verse" data-verse data-last={last || undefined}>
                <span className="vl">
                  <span className="vl-i">
                    {verse.head}
                    {last && <span className="feather-origin" data-feather-origin aria-hidden="true" />}
                  </span>
                </span>
                {"tail" in verse && (
                  <>
                    {" "}
                    <span className="vl">
                      <span className="vl-i">
                        <em>{verse.tail}</em>
                        {verse.stop}
                      </span>
                    </span>
                  </>
                )}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
