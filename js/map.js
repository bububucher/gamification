// Spielwelt = Original-Kartenbild vom Spielplan
import { MASK } from "./mask.js?v=1796221693";

export const MAP = { w: 1668, h: 943, src: "assets/karte.jpg" };

// Begehbarkeits-Raster entpacken
const bits = (() => {
  const raw = atob(MASK.data);
  const out = new Uint8Array(MASK.cols * MASK.rows);
  for (let i = 0; i < out.length; i++) out[i] = (raw.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
  return out;
})();

export function walkable(x, y) {
  const c = Math.floor(x / MASK.cell), r = Math.floor(y / MASK.cell);
  if (c < 0 || r < 0 || c >= MASK.cols || r >= MASK.rows) return false;
  return bits[r * MASK.cols + c] === 1;
}

// Inseln: Mitte (für Zuordnung) und Ecke für den Inselnamen
export const ISLANDS = {
  green:  { cx: 380,  cy: 230, corner: [22, 36],   align: "left" },
  red:    { cx: 1240, cy: 240, corner: [1646, 36], align: "right" },
  yellow: { cx: 400,  cy: 690, corner: [22, 905],  align: "left" },
  blue:   { cx: 1250, cy: 690, corner: [1646, 905], align: "right" },
};
const HUB_RECT = [600, 300, 1085, 560]; // Stadt in der Mitte

export function regionAt(x, y) {
  if (x >= HUB_RECT[0] && x <= HUB_RECT[2] && y >= HUB_RECT[1] && y <= HUB_RECT[3]) return "hub";
  let best = null, bd = Infinity;
  for (const [id, I] of Object.entries(ISLANDS)) {
    const d = (x - I.cx) ** 2 + (y - I.cy) ** 2;
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}

export const START = { x: 832, y: 432 };
export const SHOP = { x: 782, y: 476, label: "Garderobe" };

// Positionen der Posten (Anteil an Breite/Höhe des Bildes)
export const POST_POS = {
  "gta-vi": [0.6836, 0.161], "pegi-usk": [0.7994, 0.2424], "game-sammlung": [0.6436, 0.3427],
  "bartle-test": [0.8661, 0.3414], "game-literatur": [0.7601, 0.4193],
  "class-dojo": [0.3028, 0.1472], "beispiele": [0.1912, 0.2224], "gamification": [0.4189, 0.2834],
  "zembi": [0.3685, 0.3553], "games-unterricht": [0.1729, 0.3907], "websters": [0.2805, 0.4335],
  "pro-juventute": [0.2577, 0.6035], "elternmagazin": [0.3838, 0.6544], "akzent": [0.1324, 0.753],
  "medien-kindersicher": [0.3191, 0.7392], "jugend-und-medien": [0.23, 0.8716], "zischtig": [0.4078, 0.8196],
  "medienarchiv": [0.7206, 0.6174], "100-karten": [0.8453, 0.6352], "jim-kim": [0.6347, 0.7391],
  "james": [0.8845, 0.7391], "eu-kids-online": [0.7007, 0.8578], "mike": [0.8387, 0.8473],
};

// Pixel-Position eines Postens (gespeicherte Position > Standard > Inselmitte)
export function postXY(p) {
  const f = p.pos || POST_POS[p.id];
  if (f) return [f[0] * MAP.w, f[1] * MAP.h];
  const I = ISLANDS[p.island] || ISLANDS.green;
  return [I.cx, I.cy];
}

// Nächster begehbarer Punkt (z. B. falls ein Posten knapp im Wasser liegt)
export function nearestWalkable(x, y) {
  if (walkable(x, y)) return [x, y];
  for (let r = 6; r < 200; r += 6) {
    for (let a = 0; a < 16; a++) {
      const px = x + Math.cos((a / 16) * Math.PI * 2) * r, py = y + Math.sin((a / 16) * Math.PI * 2) * r;
      if (walkable(px, py)) return [px, py];
    }
  }
  return [START.x, START.y];
}

// ---------- Wegfindung (A*) über das Begehbarkeits-Raster ----------
const C = MASK.cell, COLS = MASK.cols, ROWS = MASK.rows;
const cellOf = (x, y) => [Math.floor(x / C), Math.floor(y / C)];
const open = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && bits[r * COLS + c] === 1;

// Freie Sichtlinie mit etwas Abstand zu Wasserkanten (damit man nicht hängen bleibt)
function lineFree(ax, ay, bx, by, margin = 4) {
  const d = Math.hypot(bx - ax, by - ay);
  if (d < 0.01) return true;
  const nx = -(by - ay) / d * margin, ny = (bx - ax) / d * margin;
  const n = Math.ceil(d / 2);
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (!walkable(x, y)) return false;
    if (t > 0.05 && t < 0.95 && (!walkable(x + nx, y + ny) || !walkable(x - nx, y - ny))) return false;
  }
  return true;
}

export function findPath(sx, sy, tx, ty) {
  if (lineFree(sx, sy, tx, ty)) return [[tx, ty]];
  const [sc, sr] = cellOf(sx, sy), [tc, tr] = cellOf(tx, ty);
  if (!open(tc, tr) || !open(sc, sr)) return null;
  const N = COLS * ROWS, start = sr * COLS + sc, goal = tr * COLS + tc;
  const gScore = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const heap = []; // [f, idx]
  const push = (f, i) => {
    heap.push([f, i]);
    let k = heap.length - 1;
    while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last; let k = 0;
      for (;;) {
        const l = 2 * k + 1, r = l + 1; let m = k;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m;
      }
    }
    return top;
  };
  const h = (i) => { const c = i % COLS, r = (i / COLS) | 0; const dx = Math.abs(c - tc), dy = Math.abs(r - tr); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  gScore[start] = 0; push(h(start), start);
  const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false;
  while (heap.length) {
    const [, cur] = pop();
    if (cur === goal) { found = true; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    const c = cur % COLS, r = (cur / COLS) | 0;
    for (const [dc, dr, cost] of DIRS) {
      const nc = c + dc, nr = r + dr;
      if (!open(nc, nr)) continue;
      if (dc && dr && (!open(c + dc, r) || !open(c, r + dr))) continue; // keine Ecken abschneiden
      const ni = nr * COLS + nc;
      const ng = gScore[cur] + cost;
      if (ng < gScore[ni]) { gScore[ni] = ng; came[ni] = cur; push(ng + h(ni), ni); }
    }
  }
  if (!found) return null;
  const cells = [];
  for (let i = goal; i !== -1; i = came[i]) cells.push([(i % COLS) * C + C / 2, ((i / COLS) | 0) * C + C / 2]);
  cells.reverse();
  cells[cells.length - 1] = [tx, ty];
  // Weg glätten: nur Punkte behalten, die man nicht direkt sieht
  const pts = [];
  let ax = sx, ay = sy, k = 0;
  while (k < cells.length) {
    let j = cells.length - 1;
    while (j > k && !lineFree(ax, ay, cells[j][0], cells[j][1])) j--;
    pts.push(cells[j]);
    [ax, ay] = cells[j];
    k = j + 1;
  }
  return pts;
}
