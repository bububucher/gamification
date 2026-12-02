// Weltkarte: 1 Hafen-Insel in der Mitte + 4 farbige Inseln
import { NES, ISLAND_COLORS } from "./sprites.js?v=1796196950";

export const TILE = 16;
export const W = 64, H = 44;

export const T = { WATER: 0, LAND: 1, PATH: 2, BRIDGE: 3, NODE: 4, DECOR: 5, FLAG: 6, HOUSE: 7, SHOP: 8 };

export const ISLANDS = {
  // Anordnung wie auf dem Original-Spielplan
  green:  { cx: 15, cy: 11 }, // Gamen im Unterricht (oben links, verschneit)
  red:    { cx: 49, cy: 11 }, // Games (oben rechts, Vulkan)
  yellow: { cx: 15, cy: 33 }, // Plattformen und Infos (unten links, Dschungel)
  blue:   { cx: 49, cy: 33 }, // Zahlen und Fakten (unten rechts, Felsen)
};
const HUB = { cx: 32, cy: 22 };
// Mögliche Posten-Plätze pro Insel (relativ zur Inselmitte), in Füll-Reihenfolge
export const SLOTS = [
  [-8, 0], [8, 0], [-4, -4], [4, -4], [-4, 4], [4, 4],
  [-8, -4], [8, -4], [-8, 4], [8, 4], [0, -5], [0, 4],
];
export const MAX_POSTS_PER_ISLAND = SLOTS.length;

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildWorld(counts = {}) {
  const tiles = Array.from({ length: H }, () => new Array(W).fill(T.WATER));
  const region = Array.from({ length: H }, () => new Array(W).fill(null));
  const decor = Array.from({ length: H }, () => new Array(W).fill(0));
  const nodes = {}; // "x,y" -> {island, slot}
  const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y][x] = t; };

  const blob = (id, cx, cy, rx, ry) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      const a = Math.atan2(dy, dx);
      const wob = 1 + 0.08 * Math.sin(a * 5 + cx) + 0.05 * Math.sin(a * 3 + cy);
      if (dx * dx + dy * dy <= wob * wob) { tiles[y][x] = T.LAND; region[y][x] = id; }
    }
  };
  for (const [id, I] of Object.entries(ISLANDS)) blob(id, I.cx, I.cy, 12.5, 8.2);
  blob("hub", HUB.cx, HUB.cy, 5, 3.6);

  // Wege: L-förmig von a nach b (horizontal, dann vertikal)
  const road = (ax, ay, bx, by) => {
    const sx = Math.sign(bx - ax), sy = Math.sign(by - ay);
    let x = ax, y = ay;
    const lay = () => {
      if (tiles[y][x] === T.WATER) tiles[y][x] = T.BRIDGE;
      else if (tiles[y][x] === T.LAND) tiles[y][x] = T.PATH;
    };
    lay();
    while (x !== bx) { x += sx; lay(); }
    while (y !== by) { y += sy; lay(); }
  };

  // Hafen <-> Inseln
  for (const I of Object.values(ISLANDS)) {
    road(HUB.cx, HUB.cy, I.cx, HUB.cy);
    road(I.cx, HUB.cy, I.cx, I.cy);
  }
  // Inselwege zu allen Posten-Plätzen
  for (const [id, I] of Object.entries(ISLANDS)) {
    SLOTS.slice(0, counts[id] ?? SLOTS.length).forEach(([dx, dy], i) => {
      road(I.cx, I.cy, I.cx + dx, I.cy);
      road(I.cx + dx, I.cy, I.cx + dx, I.cy + dy);
      nodes[`${I.cx + dx},${I.cy + dy}`] = { island: id, slot: i };
    });
    set(I.cx, I.cy, T.FLAG);
  }
  for (const k of Object.keys(nodes)) { const [x, y] = k.split(",").map(Number); set(x, y, T.NODE); }

  // Hafen: Start-Haus und Garderobe
  set(HUB.cx, HUB.cy - 2, T.HOUSE);
  road(HUB.cx, HUB.cy, HUB.cx, HUB.cy - 1);
  set(HUB.cx + 3, HUB.cy - 1, T.SHOP);
  road(HUB.cx, HUB.cy, HUB.cx + 3, HUB.cy);
  road(HUB.cx + 3, HUB.cy, HUB.cx + 3, HUB.cy);
  set(HUB.cx + 3, HUB.cy, T.PATH);

  // Deko (Büsche, Bäume ...) – nicht direkt neben Wegen, damit alles erreichbar bleibt
  const r = rng(42);
  const pathish = (x, y) => [T.PATH, T.NODE, T.FLAG, T.BRIDGE, T.HOUSE, T.SHOP].includes(tiles[y]?.[x]);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (tiles[y][x] !== T.LAND) continue;
    if (pathish(x + 1, y) || pathish(x - 1, y) || pathish(x, y + 1) || pathish(x, y - 1)) continue;
    if (r() < 0.3) { tiles[y][x] = T.DECOR; decor[y][x] = 1 + Math.floor(r() * 3); }
  }

  const start = { x: HUB.cx, y: HUB.cy + 1 };
  if (tiles[start.y][start.x] !== T.LAND && tiles[start.y][start.x] !== T.PATH) start.y = HUB.cy;
  tiles[start.y][start.x] = tiles[start.y][start.x] === T.DECOR ? T.LAND : tiles[start.y][start.x];

  return { tiles, region, decor, nodes, start, hub: HUB };
}

export function walkable(world, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  const t = world.tiles[y][x];
  return t !== T.WATER && t !== T.DECOR && t !== T.HOUSE;
}

// ---------- Rendering der statischen Karte ----------
function px(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }

function drawWater(g, X, Y, frame, x, y) {
  px(g, NES.blue, X, Y, 16, 16);
  const off = (frame * 4 + (x * 3 + y * 5) % 8) % 16;
  for (const [wy, wx] of [[4, 2], [11, 9]]) {
    const xx = (wx + off) % 16;
    px(g, NES.lblue, X + Math.min(xx, 12), Y + wy, 4, 1);
    px(g, NES.lblue, X + Math.min(xx, 12) + 1, Y + wy - 1, 2, 1);
  }
}

function drawGround(g, X, Y, reg, x, y) {
  const c = ISLAND_COLORS[reg] || ISLAND_COLORS.hub;
  px(g, c.ground, X, Y, 16, 16);
  // Punktmuster wie bei klassischen Weltkarten
  const o = (x + y) % 2 ? 0 : 8;
  px(g, c.dot, X + ((2 + o) % 16), Y + 3, 2, 1);
  px(g, c.dot, X + ((10 + o) % 16), Y + 11, 2, 1);
}

function drawShore(g, X, Y, world, x, y) {
  const water = (xx, yy) => (world.tiles[yy]?.[xx] ?? T.WATER) === T.WATER;
  if (water(x, y - 1)) { px(g, NES.white, X, Y, 16, 2); px(g, NES.black, X, Y + 2, 16, 1); }
  if (water(x, y + 1)) { px(g, NES.black, X, Y + 13, 16, 1); px(g, NES.lyellow, X, Y + 14, 16, 2); }
  if (water(x - 1, y)) { px(g, NES.white, X, Y, 2, 16); px(g, NES.black, X + 2, Y, 1, 16); }
  if (water(x + 1, y)) { px(g, NES.black, X + 13, Y, 1, 16); px(g, NES.lyellow, X + 14, Y, 2, 16); }
}

function drawPath(g, X, Y, world, x, y) {
  const isP = (xx, yy) => [T.PATH, T.NODE, T.FLAG, T.BRIDGE, T.HOUSE, T.SHOP].includes(world.tiles[yy]?.[xx]);
  const C = "#f0d098", E = "#a87850";
  const seg = (sx, sy, w, h) => { px(g, E, X + sx - 1, Y + sy - 1, w + 2, h + 2); };
  const fill = (sx, sy, w, h) => { px(g, C, X + sx, Y + sy, w, h); };
  const parts = [[5, 5, 6, 6]];
  if (isP(x, y - 1)) parts.push([5, 0, 6, 6]);
  if (isP(x, y + 1)) parts.push([5, 10, 6, 6]);
  if (isP(x - 1, y)) parts.push([0, 5, 6, 6]);
  if (isP(x + 1, y)) parts.push([10, 5, 6, 6]);
  parts.forEach((p) => seg(...p));
  parts.forEach((p) => fill(...p));
  px(g, NES.white, X + 7, Y + 7, 2, 2);
}

function drawBridge(g, X, Y, world, x, y) {
  const horiz = [T.BRIDGE, T.PATH].includes(world.tiles[y]?.[x - 1]) || [T.BRIDGE, T.PATH].includes(world.tiles[y]?.[x + 1]);
  if (horiz) {
    px(g, NES.dbrown, X, Y + 3, 16, 10);
    for (let i = 0; i < 16; i += 4) px(g, NES.brown, X + i, Y + 4, 3, 8);
    px(g, NES.black, X, Y + 2, 16, 1); px(g, NES.black, X, Y + 13, 16, 1);
  } else {
    px(g, NES.dbrown, X + 3, Y, 10, 16);
    for (let i = 0; i < 16; i += 4) px(g, NES.brown, X + 4, Y + i, 8, 3);
    px(g, NES.black, X + 2, Y, 1, 16); px(g, NES.black, X + 13, Y, 1, 16);
  }
}

function drawDecor(g, X, Y, reg, kind) {
  const K = NES.black;
  if (reg === "yellow" && kind !== 3) { // Palme (Dschungel)
    px(g, K, X + 7, Y + 6, 3, 10); px(g, NES.brown, X + 8, Y + 6, 1, 10);
    px(g, K, X + 1, Y + 2, 14, 5); px(g, NES.lgreen, X + 2, Y + 3, 12, 3);
    px(g, K, X + 3, Y + 1, 10, 2); px(g, NES.green, X + 4, Y + 2, 8, 1);
    px(g, NES.green, X + 2, Y + 6, 3, 2); px(g, NES.green, X + 11, Y + 6, 3, 2);
    px(g, NES.dbrown, X + 7, Y + 5, 3, 2);
    return;
  }
  if (kind === 3 || (reg === "blue" && kind === 1)) { // Felsen
    px(g, K, X + 3, Y + 6, 10, 8); px(g, NES.grey, X + 4, Y + 7, 8, 6); px(g, NES.white, X + 5, Y + 8, 3, 2); px(g, NES.dgrey, X + 8, Y + 11, 4, 2);
    if (reg === "green") px(g, NES.white, X + 4, Y + 6, 8, 2);
    return;
  }
  if (kind === 2) { // Baum
    const snow = reg === "green";
    const leaf = snow ? NES.white : reg === "red" ? NES.orange : reg === "blue" ? NES.green : NES.lgreen;
    const dark = snow ? NES.sky : reg === "red" ? NES.dred : NES.dgreen;
    if (snow) { // Tanne mit Schnee
      px(g, K, X + 6, Y + 1, 4, 2); px(g, K, X + 4, Y + 3, 8, 3); px(g, K, X + 2, Y + 6, 12, 5);
      px(g, NES.dgreen, X + 7, Y + 2, 2, 1); px(g, NES.dgreen, X + 5, Y + 4, 6, 1); px(g, NES.dgreen, X + 3, Y + 7, 10, 3);
      px(g, leaf, X + 6, Y + 3, 4, 1); px(g, leaf, X + 4, Y + 6, 8, 1); px(g, dark, X + 5, Y + 9, 6, 1);
    } else {
      px(g, K, X + 3, Y + 1, 10, 10); px(g, leaf, X + 4, Y + 2, 8, 8); px(g, dark, X + 8, Y + 6, 3, 3); px(g, NES.white, X + 5, Y + 3, 2, 2);
    }
    px(g, K, X + 6, Y + 11, 4, 4); px(g, NES.brown, X + 7, Y + 11, 2, 4);
    return;
  }
  // Busch mit Gesicht
  const b = reg === "green" ? NES.white : NES.lgreen;
  px(g, K, X + 2, Y + 4, 12, 10); px(g, K, X + 4, Y + 2, 8, 2);
  px(g, b, X + 3, Y + 5, 10, 8); px(g, b, X + 5, Y + 3, 6, 2);
  px(g, K, X + 6, Y + 7, 1, 2); px(g, K, X + 9, Y + 7, 1, 2);
}

function drawFlag(g, X, Y, reg) {
  const c = ISLAND_COLORS[reg].main;
  px(g, NES.black, X + 3, Y + 1, 2, 14); px(g, NES.white, X + 3, Y + 1, 1, 14);
  px(g, NES.black, X + 5, Y + 1, 9, 7); px(g, c, X + 5, Y + 2, 8, 5);
  px(g, NES.white, X + 7, Y + 3, 3, 3);
  px(g, NES.black, X + 1, Y + 14, 6, 2);
}

function drawHouse(g, X, Y) {
  // Giebeldach mit Ziegelstreifen
  for (let i = 0; i < 8; i++) px(g, NES.black, X + 7 - i, Y + 1 + i, 2 + i * 2, 1);
  for (let i = 1; i < 8; i++) px(g, i % 2 ? NES.red : NES.dred, X + 8 - i, Y + 1 + i, i * 2, 1);
  px(g, NES.yellow, X + 7, Y + 4, 2, 2);
  px(g, NES.black, X + 3, Y + 9, 10, 7); px(g, NES.lyellow, X + 4, Y + 9, 8, 7);
  px(g, NES.black, X + 6, Y + 11, 4, 5);
}

function drawShop(g, X, Y) {
  px(g, NES.black, X, Y + 3, 16, 13);
  px(g, NES.purple, X + 1, Y + 4, 14, 11);
  px(g, NES.black, X + 2, Y, 2, 4); px(g, NES.black, X + 7, Y, 2, 4); px(g, NES.black, X + 12, Y, 2, 4);
  px(g, NES.yellow, X + 2, Y + 1, 2, 3); px(g, NES.yellow, X + 7, Y + 1, 2, 3); px(g, NES.yellow, X + 12, Y + 1, 2, 3);
  px(g, NES.black, X + 5, Y + 8, 6, 8); px(g, NES.yellow, X + 6, Y + 9, 4, 7);
  px(g, NES.black, X + 8, Y + 12, 1, 1);
}

export function renderWorld(world, frame) {
  const c = document.createElement("canvas");
  c.width = W * TILE; c.height = H * TILE;
  const g = c.getContext("2d");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * TILE, Y = y * TILE, t = world.tiles[y][x], reg = world.region[y][x];
    if (t === T.WATER || t === T.BRIDGE) drawWater(g, X, Y, frame, x, y);
    else { drawGround(g, X, Y, reg, x, y); drawShore(g, X, Y, world, x, y); }
    if (t === T.PATH || t === T.NODE || t === T.FLAG || t === T.SHOP) drawPath(g, X, Y, world, x, y);
    if (t === T.BRIDGE) drawBridge(g, X, Y, world, x, y);
    if (t === T.DECOR) drawDecor(g, X, Y, reg, world.decor[y][x]);
    if (t === T.FLAG) drawFlag(g, X, Y, reg);
    if (t === T.HOUSE) drawHouse(g, X, Y);
    if (t === T.SHOP) drawShop(g, X, Y);
  }
  return c;
}

// Posten-Feld (dynamisch, Zustand offen/gelöst)
const STAR = ["...#....", "...#....", "..###...", "#######.", ".#####..", "..###...", ".##.##..", ".#...#.."];
export function drawNode(g, X, Y, state, islandColor) {
  px(g, NES.black, X + 1, Y + 1, 14, 14);
  if (state === "solved") {
    px(g, islandColor, X + 2, Y + 2, 12, 12);
    px(g, NES.white, X + 4, Y + 8, 2, 2); px(g, NES.white, X + 6, Y + 10, 2, 2);
    px(g, NES.white, X + 8, Y + 8, 2, 2); px(g, NES.white, X + 10, Y + 6, 2, 2); px(g, NES.white, X + 11, Y + 4, 2, 2);
  } else {
    px(g, NES.orange, X + 2, Y + 2, 12, 12);
    px(g, NES.yellow, X + 2, Y + 2, 12, 1); px(g, NES.yellow, X + 2, Y + 2, 1, 12);
    px(g, NES.dred, X + 2, Y + 13, 12, 1); px(g, NES.dred, X + 13, Y + 2, 1, 12);
    STAR.forEach((row, y) => { for (let x = 0; x < 8; x++) if (row[x] === "#") px(g, NES.white, X + 4 + x, Y + 4 + y); });
  }
}
