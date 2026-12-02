// Pixel-Grafiken im NES-Stil (alles eigene Grafiken, 16x16 Pixel)

export const NES = {
  black: "#000000", white: "#fcfcfc", grey: "#bcbcbc", dgrey: "#7c7c7c",
  blue: "#0078f8", lblue: "#3cbcfc", sky: "#a4e4fc", navy: "#0000bc",
  green: "#00a800", lgreen: "#58d854", dgreen: "#005800",
  red: "#d82800", lred: "#f87858", dred: "#a81000",
  orange: "#e45c10", yellow: "#f8b800", lyellow: "#fce0a8",
  brown: "#ac7c00", dbrown: "#503000", skin: "#fcbcb0", pink: "#f878f8",
  purple: "#6844fc", dpurple: "#4428bc",
};

export const ISLAND_COLORS = {
  red:    { main: "#d82800", ground: "#f87858", dot: "#a81000", label: "Rot" },     // Vulkan
  blue:   { main: "#0078f8", ground: "#9cb0a0", dot: "#6c8070", label: "Blau" },    // Felsen
  green:  { main: "#00a800", ground: "#e4f4fc", dot: "#a4e4fc", label: "Grün" },    // Schnee
  yellow: { main: "#f8b800", ground: "#00a800", dot: "#58d854", label: "Gelb" },    // Dschungel
  hub:    { main: "#58d854", ground: "#58d854", dot: "#00a800", label: "Hafen" },
};

// ---------- Avatare ----------
// Buchstaben: K=Umriss, H=Haare/Kopfbedeckung, S=Haut, E=Auge, T=Shirt,
// P=Hose, B=Schuhe, A/C/D = Zusatzfarben für Accessoires
const BODY = [
  "................",
  "................",
  ".....KKKKKK.....",
  "....KHHHHHHK....",
  "....KSSSSSSK....",
  "....KSESSESK....",
  "....KSSSSSSK....",
  ".....KSSSSK.....",
  "....KTTTTTTK....",
  "...KTTTTTTTTK...",
  "...KSKTTTTKSK...",
  "....KKTTTTKK....",
  ".....KPPPPK.....",
  ".....KPKKPK.....",
  "....KBBKKBBK....",
  "................",
];
const BODY2 = BODY.slice(0, 12).concat([
  ".....KPPPPK.....",
  "....KPPKKPK.....",
  "...KBBK..KBBK...",
  "................",
]);

const BLOB = [
  "................",
  "................",
  "................",
  "................",
  ".....KKKKKK.....",
  "....KGGGGGGK....",
  "...KGGGGGGGGK...",
  "...KGEGGGGEGK...",
  "...KGGGGGGGGK...",
  "...KGGGGGGGGK...",
  "...KGGGGGGGGK...",
  "...KGGGGGGGGK...",
  "...KGGGGGGGGK...",
  "....KGKGGKGK....",
  ".....K.KK.K.....",
  "................",
];
const BLOB2 = [
  "................",
  "................",
  "................",
  "................",
  "................",
  ".....KKKKKK.....",
  "...KKGGGGGGKK...",
  "..KGGEGGGGEGGK..",
  "..KGGGGGGGGGGK..",
  "..KGGGGGGGGGGK..",
  "..KGGGGGGGGGGK..",
  "..KGGGGGGGGGGK..",
  "...KGGGGGGGGK...",
  "...KKGKGGKGKK...",
  "....K..KK..K....",
  "................",
];

// Overlays für Kopfbedeckungen (überschreiben die oberen Zeilen)
const HATS = {
  crown: [
    "....A.A..A.A....",
    "....AAAAAAAA....",
    "....ACAACAAA....",
    "....KAAAAAAK....",
  ],
  wizard: [
    ".......KAK......",
    "......KAACK.....",
    ".....KAAAAAK....",
    "...KKAAAAAAAKK..",
  ],
  helmet: [
    "................",
    ".....KAAAAK.....",
    "....KAAAAAAK....",
    "....KAAAAAAK....",
    "....KAKKKKAK....",
    "....KAKEEKAK....",
  ],
  ears: [
    "....KK....KK....",
    "...KAK....KAK...",
    "...KAAKKKKAAK...",
    "....KAAAAAAK....",
  ],
  ninja: [
    "................",
    "................",
    ".....KKKKKK.....",
    "....KAAAAAAK....",
    "....KAAAAAAK....",
    "....KSESSESK....",
    "....KAAAAAAK....",
    ".....KAAAAK.....",
  ],
  robot: [
    ".......KK.......",
    ".......KC.......",
    ".....KKKKKK.....",
    "....KAAAAAAK....",
    "....KAAAAAAK....",
    "....KACAACAK....",
    "....KAAAAAAK....",
    ".....KAKKAK.....",
  ],
  pirate: [
    "................",
    "................",
    ".....KKKKKK.....",
    "....KAAAAAAKA...",
    "....KAACAAAK.A..",
    "....KSKKSESK....",
  ],
  astro: [
    "................",
    "....KKKKKKKK....",
    "...KAAAAAAAAK...",
    "...KACCCCCCAK...",
    "...KACSSSSCAK...",
    "...KACSESECAK...",
    "...KACCCCCCAK...",
    "....KAAAAAAK....",
  ],
};

export const AVATARS = {
  // Langweilige Start-Avatare
  blob_grey:  { name: "Grauer Klecks",  starter: true, kind: "blob", pal: { G: "#a0a0a0" } },
  blob_beige: { name: "Beiger Klecks",  starter: true, kind: "blob", pal: { G: "#d8c8a8" } },
  blob_brown: { name: "Brauner Klecks", starter: true, kind: "blob", pal: { G: "#987858" } },
  // Freischaltbar nach Besuch aller vier Inseln
  royal:  { name: "Majestät",   hat: "crown",  pal: { H: "#f8b800", T: "#d82800", P: "#6844fc", B: "#503000", A: "#f8b800", C: "#d82800" } },
  wizard: { name: "Zauberer:in", hat: "wizard", pal: { H: "#bcbcbc", T: "#4428bc", P: "#4428bc", B: "#503000", A: "#6844fc", C: "#f8b800" } },
  knight: { name: "Ritter:in",   hat: "helmet", pal: { H: "#bcbcbc", T: "#7c7c7c", P: "#7c7c7c", B: "#503000", A: "#bcbcbc" } },
  cat:    { name: "Katze",       hat: "ears",   pal: { H: "#e45c10", S: "#f8b800", T: "#fcfcfc", P: "#e45c10", B: "#e45c10", A: "#e45c10" } },
  ninja:  { name: "Ninja",       hat: "ninja",  pal: { H: "#000000", T: "#202020", P: "#202020", B: "#000000", A: "#2c2c2c" } },
  robot:  { name: "Roboter",     hat: "robot",  pal: { H: "#bcbcbc", T: "#3cbcfc", P: "#7c7c7c", B: "#7c7c7c", A: "#bcbcbc", C: "#d82800" } },
  pirate: { name: "Pirat:in",    hat: "pirate", pal: { H: "#503000", T: "#fcfcfc", P: "#0000bc", B: "#000000", A: "#d82800", C: "#fcfcfc" } },
  astro:  { name: "Astronaut:in", hat: "astro", pal: { H: "#fcfcfc", T: "#fcfcfc", P: "#fcfcfc", B: "#7c7c7c", A: "#fcfcfc", C: "#3cbcfc" } },
  frog:   { name: "Frosch",      hat: null,     pal: { H: "#00a800", S: "#58d854", T: "#00a800", P: "#005800", B: "#f8b800" } },
};

const BASE_PAL = { K: "#000000", E: "#000000", S: "#fcbcb0", H: "#503000", T: "#0078f8", P: "#0000bc", B: "#503000", A: "#fcfcfc", C: "#d82800", D: "#7c7c7c" };

function avatarRows(id, frame) {
  const av = AVATARS[id] || AVATARS.blob_grey;
  if (av.kind === "blob") return frame ? BLOB2 : BLOB;
  const rows = (frame ? BODY2 : BODY).slice();
  const hat = av.hat && HATS[av.hat];
  if (hat) {
    hat.forEach((line, i) => {
      const cur = rows[i].split("");
      for (let x = 0; x < 16; x++) if (line[x] !== ".") cur[x] = line[x];
      rows[i] = cur.join("");
    });
  }
  return rows;
}

const cache = new Map();
// Liefert ein 16x16-Canvas des Avatars (frame 0/1)
export function avatarCanvas(id, frame = 0) {
  const key = id + ":" + frame;
  if (cache.has(key)) return cache.get(key);
  const av = AVATARS[id] || AVATARS.blob_grey;
  const pal = { ...BASE_PAL, ...av.pal };
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d");
  avatarRows(id, frame).forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      g.fillStyle = pal[ch] || "#ff00ff";
      g.fillRect(x, y, 1, 1);
    }
  });
  cache.set(key, c);
  return c;
}

export function avatarDataURL(id, scale = 3) {
  const src = avatarCanvas(id, 0);
  const c = document.createElement("canvas");
  c.width = c.height = 16 * scale;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(src, 0, 0, 16 * scale, 16 * scale);
  return c.toDataURL();
}

export const STARTER_AVATARS = Object.keys(AVATARS).filter((k) => AVATARS[k].starter);
export const UNLOCK_AVATARS = Object.keys(AVATARS).filter((k) => !AVATARS[k].starter);

// ---------- Sound (kleine NES-artige Pieptöne) ----------
let actx = null;
export let muted = false;
export function setMuted(m) { muted = m; }
export function beep(notes) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    for (const [freq, dur, type = "square"] of notes) {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur);
      t += dur * 0.9;
    }
  } catch {}
}
export const SFX = {
  coin: () => beep([[988, 0.08], [1319, 0.35]]),
  open: () => beep([[523, 0.06], [784, 0.08]]),
  wrong: () => beep([[220, 0.15, "sawtooth"], [165, 0.25, "sawtooth"]]),
  duel: () => beep([[392, 0.1], [392, 0.1], [523, 0.2]]),
  win: () => beep([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.4]]),
  lose: () => beep([[392, 0.15], [330, 0.15], [262, 0.4]]),
  bump: () => beep([[110, 0.05, "triangle"]]),
  unlock: () => beep([[523, 0.08], [659, 0.08], [784, 0.08], [1047, 0.08], [1319, 0.08], [1568, 0.4]]),
};
