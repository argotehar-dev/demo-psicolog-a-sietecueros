import Image from "next/image";
import { curtain } from "@/data/site";

// Cortina salvia: sube y cubre la sección anterior. Las fotos viven en los lados
// y solo se mueven en vertical, así nunca pasan sobre el texto.
export function Curtain() {
  const group = (name: "a" | "b") => (
    <div className="curtain-group">
      {curtain.photos.map((photo, i) =>
        photo.group === name ? (
          <div
            key={photo.file}
            className={`curtain-photo curtain-photo-${i + 1}`}
            data-shape={photo.shape}
            data-mobile={photo.mobile}
            data-speed={photo.speed}
          >
            <Image src={`/assets/${photo.file}.jpg`} alt="" fill sizes="(min-width: 1024px) 16vw, 45vw" />
          </div>
        ) : null,
      )}
    </div>
  );

  return (
    <section className="curtain" aria-labelledby="curtain-title">
      {group("a")}
      <div className="curtain-copy">
        <h2 id="curtain-title">
          Tu proceso, <em>tu ritmo</em>
        </h2>
        <p>{curtain.text}</p>
        <a className="button" href="#agenda">
          {curtain.cta}
        </a>
      </div>
      {group("b")}
    </section>
  );
}
