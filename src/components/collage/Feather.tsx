import { openSmooth, type V } from "./shapes";

// Pluma en grabado. Espacio local de 140 x 460; la punta del cálamo (donde escribe)
// está abajo, en (70, 452). El mismo dibujo da los puntos donde se reúnen las letras.

export const FEATHER = { w: 170, h: 460, tip: [70, 452] as V, center: [80, 235] as V };

const P: V[] = [
  [70, 452],
  [64, 330],
  [74, 170],
  [92, 16],
];

function rachis(t: number): { p: V; d: V } {
  const u = 1 - t;
  const p: V = [
    u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
    u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
  ];
  const dx = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
  const dy = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
  const l = Math.hypot(dx, dy);
  return { p, d: [dx / l, dy / l] };
}

const fx = (n: number) => n.toFixed(1);
const START = 0.17;
const COUNT = 54;

type Barb = { from: V; ctrl: V; to: V; side: 1 | -1; angle: number };

function barbs(): Barb[] {
  const out: Barb[] = [];
  for (let i = 0; i < COUNT; i++) {
    const t = START + (i / (COUNT - 1)) * (0.985 - START);
    const { p, d } = rachis(t);
    for (const side of [-1, 1] as const) {
      const reach = Math.pow(Math.sin(Math.PI * Math.pow((t - 0.1) / 0.9, 0.78)), 0.85);
      // Un corte natural cada cierto número de barbas.
      const split = (i * (side === 1 ? 7 : 5)) % 11 === 0 ? 0.62 : 1;
      const len = (side === 1 ? 82 : 60) * reach * split + 3;
      const sweep = ((62 - 36 * t) * Math.PI) / 180;
      const a = Math.atan2(d[1], d[0]) + side * sweep;
      const dir: V = [Math.cos(a), Math.sin(a)];
      const to: V = [p[0] + dir[0] * len, p[1] + dir[1] * len];
      const ctrl: V = [p[0] + dir[0] * len * 0.55 + d[0] * len * 0.2, p[1] + dir[1] * len * 0.55 + d[1] * len * 0.2];
      out.push({ from: p, ctrl, to, side, angle: (Math.atan2(to[1] - p[1], to[0] - p[0]) * 180) / Math.PI });
    }
  }
  return out;
}

const all = barbs();

const barbPath = (side: 1 | -1) =>
  all
    .filter((b) => b.side === side)
    .map((b) => `M${fx(b.from[0])} ${fx(b.from[1])}Q${fx(b.ctrl[0])} ${fx(b.ctrl[1])} ${fx(b.to[0])} ${fx(b.to[1])}`)
    .join("");

// Barbas cortas intercaladas, para dar densidad cerca del raquis.
const fine = all
  .filter((_, i) => i % 3 === 0)
  .map((b) => {
    const m: V = [b.from[0] + (b.to[0] - b.from[0]) * 0.55, b.from[1] + (b.to[1] - b.from[1]) * 0.55];
    const o: V = [b.from[0] + (b.ctrl[0] - b.from[0]) * 0.1, b.from[1] + (b.ctrl[1] - b.from[1]) * 0.1 - 5];
    return `M${fx(o[0])} ${fx(o[1])}L${fx(m[0])} ${fx(m[1] - 4)}`;
  })
  .join("");

const vane = (side: 1 | -1) => {
  const edge = all.filter((b) => b.side === side).map((b) => b.to);
  const spine: V[] = all.filter((b) => b.side === side).map((b) => b.from);
  return `${openSmooth(edge)}L${[...spine].reverse().map((p) => `${fx(p[0])} ${fx(p[1])}`).join("L")}Z`;
};

// Cálamo: tallo ancho que se afina hacia arriba, con la punta cortada en bisel.
function quill(): string {
  const left: V[] = [];
  const right: V[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = (i / 12) * 0.2;
    const { p, d } = rachis(t);
    const w = 3.4 - t * 9;
    left.push([p[0] - d[1] * w, p[1] + d[0] * w]);
    right.push([p[0] + d[1] * w, p[1] - d[0] * w]);
  }
  return `M70 452L${right[0][0] + 0.8} ${fx(right[0][1])}${right.map((p) => `L${fx(p[0])} ${fx(p[1])}`).join("")}${[...left]
    .reverse()
    .map((p) => `L${fx(p[0])} ${fx(p[1])}`)
    .join("")}Z`;
}

const spine = Array.from({ length: 40 }, (_, i) => rachis(START + (i / 39) * (1 - START)).p);
const spinePath = openSmooth(spine);

// Puntos y ángulos donde caen las letras: raquis y barbas, de arriba hacia abajo.
export function featherTargets(): { x: number; y: number; a: number }[] {
  const list: { x: number; y: number; a: number }[] = [];
  for (let i = 0; i < 60; i++) {
    const { p, d } = rachis(0.06 + (i / 59) * 0.93);
    list.push({ x: p[0], y: p[1], a: (Math.atan2(d[1], d[0]) * 180) / Math.PI });
  }
  all.forEach((b, i) => {
    for (const k of i % 2 ? [0.4, 0.78] : [0.55, 0.95]) {
      list.push({
        x: b.from[0] + (b.to[0] - b.from[0]) * k,
        y: b.from[1] + (b.to[1] - b.from[1]) * k,
        a: b.angle,
      });
    }
  });
  return list.sort((u, v) => u.y - v.y || u.x - v.x);
}

export function FeatherArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${FEATHER.w} ${FEATHER.h}`}
      width={FEATHER.w}
      height={FEATHER.h}
      aria-hidden="true"
      focusable="false"
      overflow="visible"
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={vane(-1)} fill="var(--sage)" fillOpacity="0.3" />
        <path d={vane(1)} fill="var(--accent)" fillOpacity="0.34" />
        <path d={barbPath(-1)} fill="none" stroke="var(--ink)" strokeWidth="0.95" strokeOpacity="0.9" />
        <path d={barbPath(1)} fill="none" stroke="var(--ink)" strokeWidth="0.95" strokeOpacity="0.9" />
        <path d={fine} fill="none" stroke="var(--ink)" strokeWidth="0.65" strokeOpacity="0.55" />
        <path d={spinePath} fill="none" stroke="var(--ink)" strokeWidth="1.5" />
        <path d={quill()} fill="var(--ink)" />
      </g>
    </svg>
  );
}
