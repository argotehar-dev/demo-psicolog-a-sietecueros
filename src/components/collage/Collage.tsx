import type { CSSProperties } from "react";
import { Hand } from "./Hand";
import { blob, openSmooth, rng, tornShape, type V } from "./shapes";

// Piezas de collage hechas para esta demo: papel rasgado avena, acuarela ciruela
// y salvia, grabado, pétalos de sietecueros y puntos de luz. Todo es SVG propio.

const fx = (n: number) => n.toFixed(1);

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

// Rama de sietecueros en línea: hojas opuestas de venas paralelas, flor y botones.
function branchGeometry() {
  const stem: V[] = [
    [420, 6],
    [350, 34],
    [290, 86],
    [226, 130],
    [150, 160],
    [84, 214],
    [30, 262],
  ];
  const random = rng(11);
  const leaves: string[] = [];
  const veins: string[] = [];
  for (let i = 1; i < stem.length - 1; i++) {
    const [x, y] = stem[i];
    const [nx, ny] = stem[i + 1];
    const base = (Math.atan2(ny - y, nx - x) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      const angle = base + side * (52 + random() * 18);
      const s = 0.78 + random() * 0.4 + (i === 3 ? 0.25 : 0);
      const t = `translate(${fx(x)} ${fx(y)}) rotate(${fx(angle)}) scale(${fx(s)})`;
      leaves.push(`<path transform="${t}" d="M0 0C8 -14 34 -17 54 0C34 17 8 14 0 0Z"/>`);
      veins.push(
        `<path transform="${t}" d="M2 0Q28 -2 50 0M5 -2Q24 -11 42 -7M5 2Q24 11 42 7"/>`,
      );
    }
  }
  return { stem: openSmooth(stem), leaves: leaves.join(""), veins: veins.join("") };
}

const branch = branchGeometry();

function FlowerLine({ x, y, r, rot }: { x: number; y: number; r: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          transform={`rotate(${a})`}
          d={`M0 0C${-r * 0.55} ${-r * 0.4} ${-r * 0.62} ${-r * 1.05} ${-r * 0.2} ${-r * 1.1}Q0 ${-r * 1.02} 0 ${-r * 1.14}Q0 ${-r * 1.02} ${r * 0.2} ${-r * 1.1}C${r * 0.62} ${-r * 1.05} ${r * 0.55} ${-r * 0.4} 0 0Z`}
        />
      ))}
      <path d={`M0 0C${r * 0.2} ${-r * 0.5} ${r * 0.5} ${-r * 0.7} ${r * 0.62} ${-r * 0.5}M0 0C${-r * 0.16} ${-r * 0.55} ${-r * 0.42} ${-r * 0.8} ${-r * 0.5} ${-r * 0.62}`} />
      <circle cx={r * 0.62} cy={-r * 0.5} r="1.6" />
      <circle cx={-r * 0.5} cy={-r * 0.62} r="1.6" />
    </g>
  );
}

function BranchPaths() {
  return (
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={branch.stem} strokeWidth="2" />
        <g dangerouslySetInnerHTML={{ __html: branch.leaves }} />
        <g strokeWidth="0.9" strokeOpacity="0.8" dangerouslySetInnerHTML={{ __html: branch.veins }} />
        <FlowerLine x={266} y={92} r={36} rot={-18} />
        <FlowerLine x={110} y={184} r={26} rot={22} />
        <path d="M352 36C362 26 372 28 374 38C376 48 366 54 358 48C352 44 350 40 352 36Z" />
        <path d="M188 142C192 128 202 126 206 134C210 144 202 152 194 150" />
      </g>
  );
}

export function Branch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 440 290" aria-hidden="true" focusable="false" overflow="visible">
      <BranchPaths />
    </svg>
  );
}

type PetalSpec = { left: string; top: string; size: string; spin: string; drift: string; time: string; delay: string; extra?: boolean };

export const poemPetals: PetalSpec[] = [
  { left: "20%", top: "26%", size: "2.1rem", spin: "-24deg", drift: "1.4rem", time: "13s", delay: "-3s" },
  { left: "74%", top: "20%", size: "1.6rem", spin: "30deg", drift: "-1.2rem", time: "16s", delay: "-8s" },
  { left: "81%", top: "58%", size: "2.4rem", spin: "-10deg", drift: "1.6rem", time: "14s", delay: "-5s" },
  { left: "16%", top: "68%", size: "1.5rem", spin: "40deg", drift: "-1rem", time: "18s", delay: "-11s", extra: true },
  { left: "66%", top: "80%", size: "1.8rem", spin: "-38deg", drift: "1.1rem", time: "15s", delay: "-2s", extra: true },
  { left: "30%", top: "12%", size: "1.3rem", spin: "18deg", drift: "-0.9rem", time: "19s", delay: "-14s", extra: true },
  { left: "88%", top: "36%", size: "1.2rem", spin: "-50deg", drift: "0.8rem", time: "17s", delay: "-6s", extra: true },
  { left: "8%", top: "46%", size: "1.7rem", spin: "12deg", drift: "1.2rem", time: "20s", delay: "-9s", extra: true },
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

// Puntos de luz: pequeños y cálidos, solo sobre las manchas de color.
function dots(seed: number, boxes: [number, number, number, number][], each: number) {
  const random = rng(seed);
  const out: { x: number; y: number; r: number; d: number }[] = [];
  boxes.forEach(([x0, y0, x1, y1]) => {
    for (let i = 0; i < each; i++) {
      out.push({ x: x0 + random() * (x1 - x0), y: y0 + random() * (y1 - y0), r: 0.8 + random() * 1.7, d: random() * 6 });
    }
  });
  return out;
}

// Dos capas de puntos que titilan a distinto ritmo (opacidad de toda la capa, sin repintar filtros).
function Lights({ list, viewBox, wide }: { list: ReturnType<typeof dots>; viewBox: string; wide: boolean }) {
  return (
    <>
      {[0, 1].map((half) => (
        <svg
          key={half}
          className={`lights ${wide ? "art-wide" : "art-tall"}`}
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          {list
            .filter((_, i) => i % 2 === half)
            .map((d, i) => (
              <circle key={i} cx={fx(d.x)} cy={fx(d.y)} r={fx(d.r)} />
            ))}
        </svg>
      ))}
    </>
  );
}

const wideDots = dots(5, [[20, 80, 300, 860], [1120, 40, 1420, 760]], 15);
const tallDots = dots(9, [[10, 40, 150, 260], [420, 700, 590, 1060]], 8);

const wideSheet = tornShape([[318, -40], [1118, -40], [1098, 940], [338, 940]], 3, 54, 16);
const wideRim = tornShape([[310, -40], [1126, -40], [1106, 940], [330, 940]], 17, 58, 16);
const tallSheet = tornShape([[78, -30], [532, -30], [548, 1130], [52, 1130]], 21, 30, 16);
const tallRim = tornShape([[72, -30], [538, -30], [554, 1130], [46, 1130]], 41, 32, 16);
const fragment = tornShape([[0, 0], [214, 8], [204, 292], [10, 300]], 13, 12, 10);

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

// Capas del poema. En celular solo se ven la variante alta y menos piezas.
export function PoemCollage() {
  return (
    <>
    <div className="poem-art" aria-hidden="true">
      <div className="layer" data-layer="0.6">
        <div className="layer-i" data-depth="10">
          <svg className="art-wide" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
            <Washes wide />
            <g transform="translate(70 570) rotate(-5)">
              <path d={fragment} fill="#e6d6c3" />
              <path d={fragment} fill="none" stroke="#fbf7f0" strokeOpacity="0.7" strokeWidth="2" />
              <g transform="translate(14 28) scale(0.46)" style={{ color: "#55614c" }}>
                <BranchPaths />
              </g>
            </g>
          </svg>
          <svg className="art-tall" viewBox="0 0 600 1100" preserveAspectRatio="xMidYMid slice" focusable="false">
            <Washes wide={false} />
          </svg>
        </div>
      </div>

      <div className="layer layer-sheet" data-layer="1.2">
        <div className="layer-i" data-depth="4">
          <svg className="art-wide" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
            <Sheet rim={wideRim} sheet={wideSheet} w={1440} h={900} />
          </svg>
          <svg className="art-tall" viewBox="0 0 600 1100" preserveAspectRatio="xMidYMid slice" focusable="false">
            <Sheet rim={tallRim} sheet={tallSheet} w={600} h={1100} />
          </svg>
        </div>
      </div>

      <div className="layer" data-layer="0.9">
        <div className="layer-i" data-depth="6">
          <Lights list={wideDots} viewBox="0 0 1440 900" wide />
          <Lights list={tallDots} viewBox="0 0 600 1100" wide={false} />
        </div>
      </div>

      <Petals list={poemPetals} />

    </div>

    <div className="poem-hands" aria-hidden="true">
      <div className="layer poem-hand poem-hand-top" data-hand="top">
        <div className="layer-i" data-depth="-14">
          <Hand />
        </div>
      </div>
      <div className="layer poem-hand poem-hand-bottom" data-hand="bottom">
        <div className="layer-i" data-depth="14">
          <Hand flip />
        </div>
      </div>
    </div>
  </>
  );
}

export function HeroWash() {
  return (
    <svg className="hero-wash" viewBox="0 0 600 720" aria-hidden="true" focusable="false">
      {/* Arco: dos pasadas de acuarela, ciruela por fuera y salvia por dentro. */}
      <g filter="url(#wc)">
        <path d="M60 720V300C60 150 170 40 300 40C430 40 540 150 540 300V720Z" fill="#7a2e5c" fillOpacity="0.22" />
        <path d="M110 720V310C110 190 195 96 300 96C405 96 490 190 490 310V720Z" fill="#a3b392" fillOpacity="0.38" />
        <path d="M170 700V320C170 240 228 170 300 170C372 170 430 240 430 320V700Z" fill="#e3c4d4" fillOpacity="0.32" />
      </g>
      <g filter="url(#wc)" fill="none" stroke="#5b1f44" strokeOpacity="0.2" strokeWidth="3">
        <path d="M60 720V300C60 150 170 40 300 40C430 40 540 150 540 300V720" />
      </g>
    </svg>
  );
}

export const heroPetals: PetalSpec[] = [
  { left: "6%", top: "18%", size: "1.9rem", spin: "-24deg", drift: "1.2rem", time: "14s", delay: "-4s" },
  { left: "90%", top: "44%", size: "1.5rem", spin: "34deg", drift: "-1rem", time: "17s", delay: "-9s" },
  { left: "12%", top: "52%", size: "1.3rem", spin: "-40deg", drift: "0.9rem", time: "19s", delay: "-2s", extra: true },
  { left: "78%", top: "8%", size: "1.7rem", spin: "20deg", drift: "-1.1rem", time: "15s", delay: "-7s", extra: true },
];
