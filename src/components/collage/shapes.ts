// Geometría repetible para el collage: papel rasgado, acuarela y rama.
// Todo sale de un azar con semilla, así el dibujo es igual en cada visita.

export type V = [number, number];

export function rng(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const f = (n: number) => n.toFixed(1);

// Borde rasgado entre dos puntos: una deriva lenta más un dentado fino.
function tornEdge(a: V, b: V, seed: number, amp: number, step = 12): V[] {
  const random = rng(seed);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(length / step));
  const nx = -(b[1] - a[1]) / (length || 1);
  const ny = (b[0] - a[0]) / (length || 1);
  const out: V[] = [];
  let drift = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    drift = (drift + (random() - 0.5) * amp * 0.8) * 0.86;
    const jag = (random() - 0.5) * amp * 0.55;
    const o = i === 0 || i === n ? 0 : drift + jag;
    out.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]);
  }
  return out;
}

// Polígono cerrado con todos los lados rasgados.
export function tornShape(corners: V[], seed: number, amp: number, step = 12): string {
  const points: V[] = [];
  corners.forEach((corner, i) => {
    const next = corners[(i + 1) % corners.length];
    points.push(...tornEdge(corner, next, seed + i * 31, amp, step).slice(0, -1));
  });
  return `M${points.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}Z`;
}

// Mancha de acuarela: contorno suave y algo irregular alrededor de un centro.
export function blob(cx: number, cy: number, rx: number, ry: number, seed: number, wobble = 0.22, count = 14): string {
  const random = rng(seed);
  const pts: V[] = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const k = 1 + (random() - 0.5) * 2 * wobble;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  return closedSmooth(pts);
}

// Curva cerrada que pasa por los puntos medios de cada lado.
export function closedSmooth(pts: V[]): string {
  const n = pts.length;
  const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  let d = `M${f(start[0])} ${f(start[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return `${d}Z`;
}

// Curva abierta suave por los puntos medios.
export function openSmooth(pts: V[]): string {
  if (pts.length < 3) return `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}`;
  const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = mid(pts[i], pts[i + 1]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${f(last[0])} ${f(last[1])}`;
}
