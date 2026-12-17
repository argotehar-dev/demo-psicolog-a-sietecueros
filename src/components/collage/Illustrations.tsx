import type { ReactNode } from "react";

// Ilustraciones de línea fina para "El proceso". Todos los trazos son <path> con
// pathLength=1 para poder dibujarlos con el scroll; los rellenos suaves (clase
// "wash") aparecen aparte. El color sale de las variables del tema.

const P = ({ d, c }: { d: string; c?: "acc" | "sg" | "soft" }) => (
  <path d={d} pathLength={1} className={c} />
);

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg className="ill" viewBox="0 0 240 240" aria-hidden="true" focusable="false" overflow="visible">
      {children}
    </svg>
  );
}

// 1. Mensaje que se abre: un sobre con la hoja asomando.
function Message() {
  return (
    <Frame>
      <path className="wash" d="M34 100 L120 46 L206 100 L206 198 Q206 204 200 204 L40 204 Q34 204 34 198 Z" />
      <P d="M34 100 L120 46 L206 100" />
      <P d="M34 100 L34 198 Q34 204 40 204 L200 204 Q206 204 206 198 L206 100" />
      <P d="M34 104 L120 160 L206 104" c="soft" />
      <path className="mask" d="M62 120 L62 66 Q62 60 68 60 L172 60 Q178 60 178 66 L178 120" />
      <P d="M62 120 L62 66 Q62 60 68 60 L172 60 Q178 60 178 66 L178 120" />
      <P d="M82 82 L158 82" c="acc" />
      <P d="M82 98 L140 98" />
      <P d="M82 112 L120 112" c="soft" />
      <P d="M120 30 C118 22 126 16 132 20 C138 24 134 34 126 34 C122 34 120 32 120 30 Z" c="acc" />
      <P d="M104 24 L94 14 M136 12 L142 2 M154 28 L166 22" c="sg" />
    </Frame>
  );
}

// Un sillón de perfil, mirando a la derecha. Origen en la esquina de la pata trasera.
const chair =
  "M6 8 Q4 2 12 2 L24 2 Q30 2 31 8 L40 58 M4 58 L82 58 Q90 58 90 66 L90 72 L4 72 Q0 72 0 66 Q0 58 4 58 M28 38 Q28 30 36 30 L72 30 Q80 30 80 38 L80 58 M10 72 L6 96 M80 72 L84 96";

// 2. Dos sillones frente a frente, con una mesa baja entre los dos.
function Chairs() {
  return (
    <Frame>
      <path className="wash" d="M12 110 Q120 96 228 110 L228 204 L12 204 Z" />
      <g transform="translate(8 106)">
        <P d={chair} />
      </g>
      <g transform="translate(232 106) scale(-1 1)">
        <P d={chair} />
      </g>
      <P d="M104 168 L136 168 M120 168 L120 202 M108 202 L132 202" />
      <P d="M120 168 C118 156 110 150 104 150 C106 160 112 166 120 168 M120 168 C122 152 130 146 138 146 C136 158 128 166 120 168" c="sg" />
      <P d="M70 88 Q120 62 170 88" c="acc" />
      <P d="M78 78 Q120 54 162 78" c="soft" />
      <P d="M14 206 L226 206" c="soft" />
    </Frame>
  );
}

// 3. Camino con tres brotes, cada uno un poco más alto.
function Sprout({ x, y, h }: { x: number; y: number; h: number }) {
  const l = h * 0.55;
  return (
    <>
      <P d={`M${x} ${y} C${x - 2} ${y - h * 0.4} ${x + 2} ${y - h * 0.7} ${x} ${y - h}`} />
      <P d={`M${x} ${y - h * 0.55} C${x - l * 0.2} ${y - h * 0.9} ${x - l} ${y - h * 0.95} ${x - l} ${y - h * 0.95} C${x - l} ${y - h * 0.55} ${x - l * 0.4} ${y - h * 0.5} ${x} ${y - h * 0.55}`} c="sg" />
      <P d={`M${x} ${y - h * 0.8} C${x + l * 0.2} ${y - h * 1.15} ${x + l} ${y - h * 1.2} ${x + l} ${y - h * 1.2} C${x + l} ${y - h * 0.8} ${x + l * 0.4} ${y - h * 0.75} ${x} ${y - h * 0.8}`} c="acc" />
    </>
  );
}

// Puntos de una curva cúbica, para plantar los brotes justo sobre el camino.
type Pt = [number, number];
const bez = (p: Pt[], t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
};
const road1: Pt[] = [[44, 230], [44, 190], [170, 200], [146, 150]];
const road2: Pt[] = [[146, 150], [124, 106], [52, 116], [88, 68]];
const road3: Pt[] = [[88, 68], [112, 38], [160, 44], [190, 14]];
const roadD = `M${road1[0]} C${road1[1]} ${road1[2]} ${road1[3]} C${road2[1]} ${road2[2]} ${road2[3]} C${road3[1]} ${road3[2]} ${road3[3]}`;

function Path() {
  const a = bez(road1, 0.62);
  const b = bez(road2, 0.5);
  const c = bez(road3, 0.55);
  return (
    <Frame>
      <path className="road-edge" d={roadD} pathLength={1} />
      <path className="road-fill" d={roadD} pathLength={1} />
      <Sprout x={a[0]} y={a[1]} h={22} />
      <Sprout x={b[0]} y={b[1]} h={34} />
      <Sprout x={c[0]} y={c[1]} h={48} />
    </Frame>
  );
}

// 4. Flor completa, de cinco pétalos.
const petal = "M0 0 C-14 -16 -18 -46 0 -56 C18 -46 14 -16 0 0 Z";

function Bloom() {
  return (
    <Frame>
      <g transform="translate(120 96)">
        {[0, 72, 144, 216, 288].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path className="wash" d={petal} />
            <P d={petal} c="acc" />
            <P d="M0 -6 L0 -44" c="soft" />
          </g>
        ))}
        <P d="M0 0 C6 -10 14 -16 20 -14 M0 0 C-6 -10 -14 -16 -20 -14 M0 0 C2 -12 4 -20 2 -26" />
        <circle cx="20" cy="-14" r="2.4" className="dot" />
        <circle cx="-20" cy="-14" r="2.4" className="dot" />
        <circle cx="2" cy="-26" r="2.4" className="dot" />
      </g>
      <P d="M120 156 C116 182 124 204 120 232" />
      <P d="M121 200 C100 196 86 184 82 172 C102 172 118 182 121 200" c="sg" />
      <P d="M120 184 C140 180 154 168 158 156 C138 156 122 166 120 184" c="sg" />
    </Frame>
  );
}

export const illustrations = [Message, Chairs, Path, Bloom];

// Iconos pequeños para la rama vertical (celular y movimiento reducido).
export function Sprig({ kind }: { kind: "leaves" | "bud" | "flower" }) {
  return (
    <svg className="sprig" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {kind === "leaves" && (
        <>
          <path d="M20 36 L20 14" />
          <path d="M20 26 C12 26 6 22 5 15 C13 14 19 19 20 26 Z" className="sg" />
          <path d="M20 20 C28 20 34 16 35 9 C27 8 21 13 20 20 Z" className="sg" />
        </>
      )}
      {kind === "bud" && (
        <>
          <path d="M20 36 C20 28 21 22 22 18" />
          <path d="M22 18 C16 14 16 6 22 2 C28 6 28 14 22 18 Z" className="acc" />
          <path d="M21 28 C15 28 11 25 10 20 C16 20 20 23 21 28 Z" className="sg" />
        </>
      )}
      {kind === "flower" && (
        <g transform="translate(20 17)">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0 C-5 -5 -6 -13 0 -15 C6 -13 5 -5 0 0 Z" className="acc" />
          ))}
          <path d="M0 15 L0 21" />
        </g>
      )}
    </svg>
  );
}
