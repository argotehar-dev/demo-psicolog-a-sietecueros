import type { CSSProperties } from "react";
import { Hand } from "./Hand";
import { blob, tornShape } from "./shapes";

// Collage del poema, simplificado: papel rasgado avena, acuarela ciruela y salvia,
// dos manos y tres pétalos de sietecueros. Todo es SVG propio.

// Filtros y degradados compartidos por todos los SVG de la página.
export function CollageDefs() {
  return (
    <svg className="collage-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {/* Borde de acuarela: contorno irregular y ligeramente suave. */}
        <filter id="wc" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="46" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.4" />
        </filter>
        {/* Fibras del papel. */}
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.2  0 0 0 0.9 -0.42" />
        </filter>
        <linearGradient id="petal-fill" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="#5b1f44" />
          <stop offset="0.55" stopColor="#7a2e5c" />
          <stop offset="1" stopColor="#c58db0" />
        </linearGradient>
        <symbol id="petal" viewBox="0 0 40 52">
          <path d="M20 51C6 41 0 25 7 13C11 5 17 3 20 6C23 3 29 5 33 13C40 25 34 41 20 51Z" fill="url(#petal-fill)" />
          <path d="M20 49C19 36 19 22 20 9M20 44C14 36 11 26 11 17M20 44C26 36 29 26 29 17" fill="none" stroke="#f5eee7" strokeOpacity="0.4" strokeWidth="0.7" />
        </symbol>
      </defs>
    </svg>
  );
}

type PetalSpec = { left: string; top: string; size: string; spin: string; drift: string; time: string; delay: string; extra?: boolean };

export const poemPetals: PetalSpec[] = [
  { left: "20%", top: "26%", size: "2.1rem", spin: "-24deg", drift: "1.4rem", time: "13s", delay: "-3s" },
  { left: "74%", top: "20%", size: "1.6rem", spin: "30deg", drift: "-1.2rem", time: "16s", delay: "-8s" },
  { left: "81%", top: "58%", size: "2.4rem", spin: "-10deg", drift: "1.6rem", time: "14s", delay: "-5s" },
];

export function Petals({ list, className = "petal" }: { list: PetalSpec[]; className?: string }) {
  return (
    <>
      {list.map((p, i) => (
        <span
          key={i}
          className={className}
          data-petal
          data-extra={p.extra || undefined}
          style={{ left: p.left, top: p.top, "--size": p.size } as CSSProperties}
        >
          <i style={{ "--spin": p.spin, "--drift": p.drift, "--time": p.time, "--delay": p.delay } as CSSProperties}>
            <svg viewBox="0 0 40 52" aria-hidden="true">
              <use href="#petal" />
            </svg>
          </i>
        </span>
      ))}
    </>
  );
}

const wideSheet = tornShape([[318, -40], [1118, -40], [1098, 940], [338, 940]], 3, 54, 16);
const wideRim = tornShape([[310, -40], [1126, -40], [1106, 940], [330, 940]], 17, 58, 16);
const tallSheet = tornShape([[78, -30], [532, -30], [548, 1130], [52, 1130]], 21, 30, 16);
const tallRim = tornShape([[72, -30], [538, -30], [554, 1130], [46, 1130]], 41, 32, 16);

function Washes({ wide }: { wide: boolean }) {
  return wide ? (
    <>
      <g filter="url(#wc)">
        <path d={blob(150, 470, 250, 520, 3, 0.26)} fill="#55614c" fillOpacity="0.5" />
        <path d={blob(190, 560, 150, 360, 6, 0.3)} fill="#8a9879" fillOpacity="0.5" />
        <path d={blob(70, 180, 170, 190, 12, 0.3)} fill="#7a2e5c" fillOpacity="0.32" />
        <path d={blob(1290, 330, 250, 520, 8, 0.26)} fill="#7a2e5c" fillOpacity="0.5" />
        <path d={blob(1330, 300, 140, 330, 15, 0.3)} fill="#5b1f44" fillOpacity="0.4" />
        <path d={blob(1230, 700, 150, 210, 4, 0.3)} fill="#c9a0b8" fillOpacity="0.55" />
        <path d={blob(1380, 860, 150, 170, 19, 0.3)} fill="#55614c" fillOpacity="0.42" />
      </g>
      <g filter="url(#wc)" fill="none" stroke="#2f3a2b" strokeOpacity="0.28" strokeWidth="3">
        <path d={blob(150, 470, 250, 520, 3, 0.26)} />
      </g>
      <g filter="url(#wc)" fill="none" stroke="#5b1f44" strokeOpacity="0.3" strokeWidth="3">
        <path d={blob(1290, 330, 250, 520, 8, 0.26)} />
      </g>
    </>
  ) : (
    <g filter="url(#wc)">
      <path d={blob(560, 150, 190, 250, 8, 0.26)} fill="#7a2e5c" fillOpacity="0.5" />
      <path d={blob(590, 120, 100, 160, 15, 0.3)} fill="#5b1f44" fillOpacity="0.38" />
      <path d={blob(40, 930, 200, 300, 3, 0.26)} fill="#55614c" fillOpacity="0.5" />
      <path d={blob(20, 880, 110, 190, 6, 0.3)} fill="#8a9879" fillOpacity="0.5" />
    </g>
  );
}

function Sheet({ rim, sheet, w, h }: { rim: string; sheet: string; w: number; h: number }) {
  return (
    <>
      <path d={rim} fill="#fbf7f0" />
      <path d={sheet} fill="#f2e7d9" />
      <clipPath id={`sheet-clip-${w}`}>
        <path d={sheet} />
      </clipPath>
      <g clipPath={`url(#sheet-clip-${w})`}>
        <rect width={w} height={h} filter="url(#grain)" opacity="0.5" />
      </g>
    </>
  );
}

// Capas del poema. En celular solo se ve la variante alta.
export function PoemCollage() {
  return (
    <>
      <div className="poem-art" aria-hidden="true">
        <div className="layer" data-layer="0.6">
          <div className="layer-i">
            <svg className="art-wide" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
              <Washes wide />
            </svg>
            <svg className="art-tall" viewBox="0 0 600 1100" preserveAspectRatio="xMidYMid slice" focusable="false">
              <Washes wide={false} />
            </svg>
          </div>
        </div>

        <div className="layer layer-sheet" data-layer="1.2">
          <div className="layer-i">
            <svg className="art-wide" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
              <Sheet rim={wideRim} sheet={wideSheet} w={1440} h={900} />
            </svg>
            <svg className="art-tall" viewBox="0 0 600 1100" preserveAspectRatio="xMidYMid slice" focusable="false">
              <Sheet rim={tallRim} sheet={tallSheet} w={600} h={1100} />
            </svg>
          </div>
        </div>

        <Petals list={poemPetals} />
      </div>

      <div className="poem-hands" aria-hidden="true">
        <div className="layer poem-hand poem-hand-top" data-hand="top">
          <div className="layer-i">
            <Hand />
          </div>
        </div>
        <div className="layer poem-hand poem-hand-bottom" data-hand="bottom">
          <div className="layer-i">
            <Hand flip />
          </div>
        </div>
      </div>
    </>
  );
}
