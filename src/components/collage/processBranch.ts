// La rama horizontal de "El proceso". Se calcula para el ancho real de la pantalla
// (cada paso mide un ancho de pantalla), así las hojas nunca se deforman.

export type Leaf = { x: number; y: number; a: number; s: number };
export type Bud = { x: number; y: number; a: number; s: number };
export type Branch = {
  w: number;
  h: number;
  d: string;
  /** x del centro de cada paso, con su y sobre la rama */
  nodes: { x: number; y: number }[];
  /** Mapa x → fracción del largo ya dibujada (para que la punta vaya con el scroll). */
  xs: number[];
  fs: number[];
  leaves: Leaf[];
  buds: Bud[];
  flower: { x: number; y: number; r: number };
};

type V = [number, number];

function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function buildBranch(W: number, Z: number): Branch {
  const yc = Z * 0.56;
  const amp = Z * 0.16;
  const anchors: V[] = [
    [W * 0.02, yc + amp * 0.3],
    [W * 0.5, yc],
    [W * 1.0, yc + amp],
    [W * 1.5, yc],
    [W * 2.0, yc - amp],
    [W * 2.5, yc],
    [W * 3.0, yc + amp],
    [W * 3.5, yc],
    [W * 3.9, yc - amp * 0.5],
  ];
  const nodes = [1, 3, 5, 7].map((i) => ({ x: anchors[i][0], y: anchors[i][1] }));

  // Curvas con tangente horizontal en cada ancla: ondulan sin retroceder en x.
  let d = `M${anchors[0][0].toFixed(1)} ${anchors[0][1].toFixed(1)}`;
  const line: V[] = [];
  for (let i = 1; i < anchors.length; i++) {
    const [x0, y0] = anchors[i - 1];
    const [x1, y1] = anchors[i];
    const dx = (x1 - x0) * 0.5;
    d += `C${(x0 + dx).toFixed(1)} ${y0.toFixed(1)} ${(x1 - dx).toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    for (let k = i === 1 ? 0 : 1; k <= 24; k++) {
      const t = k / 24;
      const u = 1 - t;
      line.push([
        u * u * u * x0 + 3 * u * u * t * (x0 + dx) + 3 * u * t * t * (x1 - dx) + t * t * t * x1,
        u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y1 + t * t * t * y1,
      ]);
    }
  }
  const cum: number[] = [0];
  for (let i = 1; i < line.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  const total = cum[cum.length - 1];
  const xs = line.map((p) => p[0]);
  const fs = cum.map((c) => c / total);

  const at = (x: number) => {
    let i = 1;
    while (i < line.length - 1 && line[i][0] < x) i++;
    const [x0, y0] = line[i - 1];
    const [x1, y1] = line[i];
    const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
    return { x, y: y0 + (y1 - y0) * t, ang: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI };
  };

  const random = seeded(23);
  const scale = Math.min(1.6, Math.max(0.85, Z / 140));
  const leaves: Leaf[] = [];
  let side = 1;
  for (let x = W * 0.14; x < W * 3.78; x += W * (0.075 + random() * 0.04)) {
    const nearNode = nodes.some((n) => Math.abs(n.x - x) < W * 0.1);
    // Cerca de cada paso las hojas van abajo para no tapar la palabra; la flor queda libre.
    if (Math.abs(x - W * 3.72) < W * 0.07) continue;
    const sd = nearNode ? -1 : side;
    side = -side;
    const p = at(x);
    leaves.push({ x: p.x, y: p.y, a: p.ang - sd * (40 + random() * 22), s: (0.8 + random() * 0.55) * scale });
  }

  const buds: Bud[] = [];
  nodes.slice(0, 3).forEach((n, i) => {
    buds.push({ x: n.x, y: n.y, a: 62, s: 1.15 * scale });
    const p = at(n.x + W * (0.16 + i * 0.01));
    buds.push({ x: p.x, y: p.y, a: 118, s: 0.8 * scale });
  });
  buds.push({ x: at(W * 3.3).x, y: at(W * 3.3).y, a: 64, s: 0.9 * scale });

  const fp = at(W * 3.72);
  return { w: W * 4, h: Z, d, nodes, xs, fs, leaves, buds, flower: { x: fp.x, y: fp.y, r: Math.min(64, Z * 0.36) } };
}

/** Fracción del largo de la rama que queda detrás de la punta en x. */
export function fractionAt(b: Branch, x: number) {
  if (x <= b.xs[0]) return 0;
  if (x >= b.xs[b.xs.length - 1]) return 1;
  let lo = 0;
  let hi = b.xs.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (b.xs[mid] <= x) lo = mid;
    else hi = mid;
  }
  const t = (x - b.xs[lo]) / (b.xs[hi] - b.xs[lo] || 1);
  return b.fs[lo] + (b.fs[hi] - b.fs[lo]) * t;
}
