// Los puntos del cerebro: salen de las líneas, se dispersan y forman cada parte.
// Todo depende solo del progreso (0 a 1), así que el scroll va y vuelve sin saltos.

import type { PartId } from "./Brain";

const COUNT = 520;
const NS = "http://www.w3.org/2000/svg";

type Point = { x: number; y: number };

// Azar repetible: el dibujo es igual en cada visita.
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const span = (p: number, from: number, to: number) => smooth(clamp((p - from) / (to - from)));
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function along(path: SVGPathElement, count: number): Point[] {
  const length = path.getTotalLength();
  return Array.from({ length: count }, (_, i) => path.getPointAtLength((length * i) / count));
}

// Borde de la forma más un relleno uniforme.
function fill(svg: SVGSVGElement, path: SVGPathElement, count: number, random: () => number): Point[] {
  const edge = along(path, Math.round(count * 0.4));
  const box = path.getBBox();
  const probe = svg.createSVGPoint();
  const inner: Point[] = [];
  const need = count - edge.length;
  const gap = Math.sqrt((box.width * box.height * 0.7) / need);

  for (let y = box.y + gap / 2; y < box.y + box.height; y += gap) {
    for (let x = box.x + gap / 2; x < box.x + box.width; x += gap) {
      probe.x = x + (random() - 0.5) * gap * 0.6;
      probe.y = y + (random() - 0.5) * gap * 0.6;
      if (path.isPointInFill(probe)) inner.push({ x: probe.x, y: probe.y });
    }
  }
  return [...edge, ...inner];
}

const byX = (a: Point, b: Point) => a.x - b.x || a.y - b.y;

export function createScene(section: HTMLElement, order: PartId[]) {
  const svg = section.querySelector<SVGSVGElement>(".brain-main")!;
  const lineGroup = svg.querySelector<SVGGElement>(".brain-lines")!;
  const dotGroup = svg.querySelector<SVGGElement>(".brain-dots")!;
  const paths = [...lineGroup.querySelectorAll("path")];
  const random = seeded(7);

  // Estado 0: puntos repartidos sobre las líneas, según su largo.
  const total = paths.reduce((sum, path) => sum + path.getTotalLength(), 0);
  const home = paths.flatMap((path) => along(path, Math.round((COUNT * path.getTotalLength()) / total))).sort(byX);
  const loose = home.map((pt) => {
    const angle = random() * Math.PI * 2;
    const radius = 8 + random() * 26;
    return { x: pt.x + Math.cos(angle) * radius, y: pt.y + Math.sin(angle) * radius };
  });
  const delays = home.map(() => random());

  // Estados 1 a 3: una nube por parte. Las formas pequeñas usan menos puntos
  // distintos; los sobrantes se superponen para no dejar puntos sueltos.
  const sizes: Record<PartId, number> = { amigdala: 70, hipocampo: 180, prefrontal: home.length };
  const clouds = order.map((id) => {
    const path = svg.querySelector<SVGPathElement>(`[data-shape="${id}"]`)!;
    const cloud = fill(svg, path, sizes[id], random).sort(byX);
    return home.map((_, i) => cloud[Math.floor((i * cloud.length) / home.length)]);
  });

  // Puntos más finos en las formas pequeñas, para que sigan leyéndose como puntos.
  const radii = order.map((id) => (id === "amigdala" ? 1.5 : id === "hipocampo" ? 2 : 2.4));

  const dots = home.map(() => {
    const dot = document.createElementNS(NS, "circle");
    dotGroup.appendChild(dot);
    return dot;
  });

  const highlights = order.map((id) => svg.querySelector<SVGPathElement>(`[data-shape="${id}"]`)!);
  const texts = order.map((id) => section.querySelector<HTMLElement>(`[data-part="${id}"]`)!);
  const exit = svg.querySelector<SVGPathElement>(".brain-exit")!;
  const stage = section.querySelector<HTMLElement>(".inside-stage")!;

  // Salida: la línea nace en el centro del dibujo; los puntos cercanos bajan primero.
  const stem = { x: 470, y: 250 };
  const rank = home
    .map((pt, i) => ({ i, d: Math.hypot(pt.x - stem.x, pt.y - stem.y) }))
    .sort((a, b) => a.d - b.d)
    .reduce((all, item, n) => ((all[item.i] = n / home.length), all), [] as number[]);
  const every = Math.floor(home.length / 16);
  let ends: Point[] = [];
  let sizesAtEnd: number[] = [];

  // La línea termina abajo y al centro de la escena: ahí la recoge "Cómo ayudo".
  function layout() {
    const box = stage.getBoundingClientRect();
    const target = svg.createSVGPoint();
    target.x = box.left + box.width / 2;
    target.y = box.bottom;
    const end = target.matrixTransform(svg.getScreenCTM()!.inverse());
    exit.setAttribute("d", `M${stem.x} ${stem.y}C${stem.x} ${stem.y + 260} ${end.x} ${end.y - 280} ${end.x} ${end.y}`);

    const length = exit.getTotalLength();
    ends = [];
    sizesAtEnd = [];
    home.forEach((_, i) => {
      const u = 1 - rank[i];
      const pt = exit.getPointAtLength(length * u);
      // Unos pocos puntos quedan como burbujas a los lados; el resto se funde en la línea.
      const n = Math.round(rank[i] * home.length);
      const bubble = n % every === every >> 1;
      const side = (n / every) % 2 < 1 ? 1 : -1;
      ends[i] = { x: pt.x + (bubble ? side * (7 + (n % 7)) : 0), y: pt.y };
      sizesAtEnd[i] = bubble ? 3 + ((n * 7) % 5) : 0;
    });
  }

  // Cuándo se forma cada parte.
  const moves = [
    [0.17, 0.28],
    [0.36, 0.47],
    [0.55, 0.66],
  ];
  const rebuild = [0.73, 0.82];

  function render(p: number) {
    const gone = span(p, 0.04, 0.13);
    const ghost = span(p, 0.19, 0.27) * 0.34 * (1 - span(p, rebuild[0], rebuild[1]));
    lineGroup.style.opacity = String(1 - gone + ghost);
    dotGroup.style.opacity = String(span(p, 0.03, 0.08));

    for (let i = 0; i < dots.length; i++) {
      const lag = delays[i] * 0.35;
      // Cada punto sale un poco antes o después que los demás.
      const step = (from: number, to: number) =>
        span(p, from + (to - from) * lag, to - (to - from) * (0.35 - lag));
      let pt = mix(home[i], loose[i], step(0.05, 0.18));
      let r = 2.4;
      clouds.forEach((cloud, n) => {
        const t = step(moves[n][0], moves[n][1]);
        pt = mix(pt, cloud[i], t);
        r += (radii[n] - r) * t;
      });
      // El cerebro se vuelve a armar en puntos y desde ahí se desarma hacia abajo.
      const back = step(rebuild[0], rebuild[1]);
      pt = mix(pt, home[i], back);
      r += (2.4 - r) * back;
      const down = span(p, 0.82 + rank[i] * 0.09, 0.9 + rank[i] * 0.09);
      if (down > 0) {
        pt = mix(pt, ends[i], down);
        r += (sizesAtEnd[i] - r) * down;
      }
      dots[i].setAttribute("cx", pt.x.toFixed(1));
      dots[i].setAttribute("cy", pt.y.toFixed(1));
      dots[i].setAttribute("r", r.toFixed(2));
      dots[i].classList.toggle("bubble", down > 0.6 && sizesAtEnd[i] > 0);
    }

    exit.style.strokeDashoffset = String(1 - span(p, 0.83, 0.98));
    exit.style.opacity = p > 0.82 ? "1" : "0";

    moves.forEach(([from, to], n) => {
      const next = moves[n + 1]?.[0] ?? rebuild[0];
      const shown = span(p, from + 0.04, to) * (1 - span(p, next, next + 0.05));
      highlights[n].style.opacity = String(shown);
      // El último texto se queda mientras el cerebro se desarma.
      texts[n].style.opacity = String(n === moves.length - 1 ? span(p, from + 0.04, to) : shown);
    });
  }

  layout();
  render(0);

  return {
    layout,
    render,
    destroy() {
      dots.forEach((dot) => dot.remove());
      exit.removeAttribute("d");
      [lineGroup, dotGroup, exit, ...highlights, ...texts].forEach((el) => el.removeAttribute("style"));
    },
  };
}
