import { openSmooth, type V } from "./shapes";

// Mano dibujada en grabado: contorno, trazos cruzados en el lado de sombra y
// pliegues en las articulaciones. Apunta hacia abajo; la de abajo es la misma, girada.

const rad = (d: number) => (d * Math.PI) / 180;
const f = (n: number) => n.toFixed(1);

type FingerSpec = { base: V; angle: number; length: number; w0: number; w1: number; bend: number };

function finger({ base, angle, length, w0, w1, bend }: FingerSpec) {
  const steps = 16;
  const left: V[] = [];
  const right: V[] = [];
  const center: V[] = [];
  const tangents: V[] = [];
  const widths: number[] = [];
  let [x, y] = base;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = rad(angle + bend * t * t);
    const dx = Math.sin(a);
    const dy = Math.cos(a);
    // Un poco más angosto en las articulaciones.
    const w = (w0 + (w1 - w0) * t) * (1 + 0.035 * Math.cos(t * Math.PI * 6));
    center.push([x, y]);
    tangents.push([dx, dy]);
    widths.push(w);
    left.push([x - dy * (w / 2), y + dx * (w / 2)]);
    right.push([x + dy * (w / 2), y - dx * (w / 2)]);
    x += (dx * length) / steps;
    y += (dy * length) / steps;
  }
  const tip = tangents[steps];
  const r = widths[steps] / 2;
  const [lx, ly] = left[steps];
  const [rx, ry] = right[steps];
  const cap = `C${f(lx + tip[0] * r * 1.35)} ${f(ly + tip[1] * r * 1.35)} ${f(rx + tip[0] * r * 1.35)} ${f(ry + tip[1] * r * 1.35)} ${f(rx)} ${f(ry)}`;
  const outline = `${openSmooth(left)}${cap}${openSmooth([...right].reverse()).replace(/^M[^QL]*/, "")}`;
  // Trazos cruzados en el lado derecho (la sombra), más largos hacia la base.
  const hatch: string[] = [];
  for (let i = 1; i < steps; i++) {
    const [px, py] = right[i];
    const [dx, dy] = tangents[i];
    const depth = widths[i] * (0.28 + 0.22 * Math.sin(i * 1.7) ** 2 + 0.12 * (1 - i / steps));
    const ex = px - dy * depth + dx * 3;
    const ey = py + dx * depth + dy * 3;
    hatch.push(`M${f(px)} ${f(py)}Q${f((px + ex) / 2 + dx * 1.2)} ${f((py + ey) / 2 + dy * 1.2)} ${f(ex)} ${f(ey)}`);
  }
  // Un poco de sombra también en el borde izquierdo.
  for (let i = 3; i < steps; i += 2) {
    const [px, py] = left[i];
    const [dx, dy] = tangents[i];
    const depth = widths[i] * 0.16;
    hatch.push(`M${f(px)} ${f(py)}L${f(px + dy * depth + dx * 2)} ${f(py - dx * depth + dy * 2)}`);
  }
  // Pliegues de las dos articulaciones.
  const creases = [Math.round(steps * 0.36), Math.round(steps * 0.68)].map((i) => {
    const [px, py] = center[i];
    const [dx, dy] = tangents[i];
    const w = widths[i];
    const a: V = [px - dy * w * 0.3, py + dx * w * 0.3];
    const b: V = [px + dy * w * 0.3, py - dx * w * 0.3];
    return `M${f(a[0])} ${f(a[1])}Q${f(px + dx * 3)} ${f(py + dy * 3)} ${f(b[0])} ${f(b[1])}`;
  });
  return { fill: `${outline}Z`, outline, hatch: hatch.join(""), creases: creases.join("") };
}

const fingers: FingerSpec[] = [
  { base: [186, 262], angle: 15, length: 100, w0: 31, w1: 21, bend: 26 }, // meñique
  { base: [150, 272], angle: 7, length: 128, w0: 35, w1: 23, bend: 22 }, // anular
  { base: [112, 276], angle: -3, length: 142, w0: 37, w1: 24, bend: 16 }, // medio
  { base: [74, 268], angle: -13, length: 126, w0: 35, w1: 23, bend: 8 }, // índice
];
const thumb: FingerSpec = { base: [88, 178], angle: -32, length: 96, w0: 44, w1: 29, bend: 34 };

const palm = "M90 128C80 170 58 215 56 264Q128 296 204 258C204 215 182 170 170 128Z";
const arm = "M66 0C70 50 80 92 90 130L170 130C180 92 190 50 194 0Z";

// Trazos paralelos al borde derecho de la mano y el antebrazo.
function palmHatch() {
  const lines: string[] = [];
  for (let k = 0; k < 26; k++) {
    const y = 134 + k * 5.2;
    const edge = 168 + 28 * Math.pow((y - 128) / 140, 1.25);
    const len = 14 + 20 * Math.sin((k / 26) * Math.PI) + (k % 3) * 3;
    lines.push(`M${f(edge)} ${f(y)}Q${f(edge - len * 0.5)} ${f(y + 4)} ${f(edge - len)} ${f(y + 9)}`);
  }
  for (let k = 0; k < 14; k++) {
    const y = 150 + k * 8.6;
    const edge = 90 - 24 * Math.pow((y - 128) / 140, 1.1);
    lines.push(`M${f(edge)} ${f(y)}Q${f(edge + 6)} ${f(y + 2)} ${f(edge + 13)} ${f(y + 6)}`);
  }
  return lines.join("");
}

function armHatch() {
  const lines: string[] = [];
  for (let k = 0; k < 24; k++) {
    const y = 4 + k * 5.4;
    const edge = 192 - 12 * (y / 130);
    lines.push(`M${f(edge)} ${f(y)}Q${f(edge - 14)} ${f(y + 3)} ${f(edge - 30 + (k % 4) * 3)} ${f(y + 8)}`);
  }
  return lines.join("");
}

const tendons =
  "M118 140C114 190 108 230 106 264M138 138C136 190 133 232 132 272M158 140C160 190 160 232 158 266M100 140Q130 148 160 140";

export function Hand({ className, flip }: { className?: string; flip?: boolean }) {
  const parts = [...fingers, thumb].map(finger);
  const order = [4, 0, 1, 2, 3]; // pulgar primero, luego de meñique a índice
  const ink = "var(--ink)";
  return (
    <svg className={className} viewBox="0 0 260 480" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="hand-palm-clip">
          <path d={palm} />
        </clipPath>
        <clipPath id="hand-arm-clip">
          <path d={arm} />
        </clipPath>
      </defs>
      <g transform={flip ? "translate(260 0) scale(-1 1)" : undefined} strokeLinecap="round" strokeLinejoin="round">
        <path d={arm} fill="var(--hand-fill)" />
        <g clipPath="url(#hand-arm-clip)">
          <path d={armHatch()} fill="none" stroke={ink} strokeWidth="0.8" opacity="0.55" />
        </g>
        <path d="M66 0C70 50 80 92 90 130M194 0C190 50 180 92 170 130" fill="none" stroke={ink} strokeWidth="1.6" />

        <path d={palm} fill="var(--hand-fill)" />
        <g clipPath="url(#hand-palm-clip)">
          <path d={palmHatch()} fill="none" stroke={ink} strokeWidth="0.9" opacity="0.65" />
        </g>
        <path d={tendons} fill="none" stroke={ink} strokeWidth="0.8" opacity="0.55" />
        <path d="M90 128C80 170 58 215 56 264M170 128C182 170 202 215 204 258" fill="none" stroke={ink} strokeWidth="1.6" />

        {order.map((i) => (
          <g key={i}>
            <path d={parts[i].fill} fill="var(--hand-fill)" />
            <path d={parts[i].hatch} fill="none" stroke={ink} strokeWidth="0.95" opacity="0.7" />
            <path d={parts[i].creases} fill="none" stroke={ink} strokeWidth="1" opacity="0.75" />
            <path d={parts[i].outline} fill="none" stroke={ink} strokeWidth="1.7" />
          </g>
        ))}
      </g>
    </svg>
  );
}
