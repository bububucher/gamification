// Runde Spielfiguren (Brettspiel-Look), Inselfarben und Töne

export const ISLAND_COLORS = {
  green:  { main: "#2e9e3e", label: "Grün" },
  red:    { main: "#d8342b", label: "Rot" },
  yellow: { main: "#e9a800", label: "Gelb" },
  blue:   { main: "#1f6fd1", label: "Blau" },
  hub:    { main: "#8a5a2b", label: "Stadt" },
};

// Start-Figuren sind absichtlich schlicht. Die anderen gibt es in der Garderobe.
export const AVATARS = {
  plain_grey:  { name: "Grauer Stein",  starter: true, color: "#9aa0a6" },
  plain_beige: { name: "Beiger Stein",  starter: true, color: "#d8c8a8" },
  plain_brown: { name: "Brauner Stein", starter: true, color: "#9b7653" },
  fox:     { name: "Fuchs",       color: "#f28c28", emoji: "🦊" },
  cat:     { name: "Katze",       color: "#f6c945", emoji: "🐱" },
  frog:    { name: "Frosch",      color: "#5cc95c", emoji: "🐸" },
  lion:    { name: "Löwe",        color: "#e8a33d", emoji: "🦁" },
  panda:   { name: "Panda",       color: "#f2f2f2", emoji: "🐼" },
  unicorn: { name: "Einhorn",     color: "#f6a6d6", emoji: "🦄" },
  robot:   { name: "Roboter",     color: "#8fb8de", emoji: "🤖" },
  wizard:  { name: "Zauberer:in", color: "#7b5cd6", emoji: "🧙" },
  dragon:  { name: "Drache",      color: "#3fae6a", emoji: "🐉" },
  owl:     { name: "Eule",        color: "#b07a4f", emoji: "🦉" },
  penguin: { name: "Pinguin",     color: "#4a6fa5", emoji: "🐧" },
  octopus: { name: "Krake",       color: "#e85d75", emoji: "🐙" },
};
// Alte Avatar-IDs (Pixel-Version) auf neue abbilden
const LEGACY = { blob_grey: "plain_grey", blob_beige: "plain_beige", blob_brown: "plain_brown" };
export const avatarId = (id) => (AVATARS[id] ? id : LEGACY[id] || (id ? "fox" : "plain_grey"));

export const STARTER_AVATARS = Object.keys(AVATARS).filter((k) => AVATARS[k].starter);
export const UNLOCK_AVATARS = Object.keys(AVATARS).filter((k) => !AVATARS[k].starter);

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// Zeichnet eine Spielfigur mit Mittelpunkt (x, y) und Radius r
export function drawToken(g, id, x, y, r, opts = {}) {
  const av = AVATARS[avatarId(id)];
  g.save();
  g.fillStyle = "rgba(0,0,0,.28)";
  g.beginPath(); g.ellipse(x, y + r * 0.95, r * 0.9, r * 0.32, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = shade(av.color, 0.62);
  g.beginPath(); g.arc(x, y + r * 0.18, r, 0, Math.PI * 2); g.fill();
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, shade(av.color, 1.25));
  grad.addColorStop(1, av.color);
  g.fillStyle = grad;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.lineWidth = Math.max(1.5, r * 0.14);
  g.strokeStyle = opts.highlight || "#ffffff";
  g.stroke();
  if (av.emoji) {
    g.font = `${Math.round(r * 1.25)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(av.emoji, x, y + r * 0.08);
  } else {
    g.fillStyle = "rgba(0,0,0,.65)";
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.12, r * 0.1, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + r * 0.3, y - r * 0.12, r * 0.1, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = Math.max(1, r * 0.08);
    g.beginPath(); g.moveTo(x - r * 0.25, y + r * 0.3); g.lineTo(x + r * 0.25, y + r * 0.3); g.stroke();
  }
  g.restore();
}

const cache = new Map();
export function avatarDataURL(id, scale = 3) {
  const key = id + ":" + scale;
  if (cache.has(key)) return cache.get(key);
  const s = 16 * scale;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  drawToken(c.getContext("2d"), id, s / 2, s * 0.44, s * 0.36);
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}

// ---------- Töne (sanft) ----------
let actx = null;
export let muted = false;
export function setMuted(m) { muted = m; }
export function beep(notes) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    for (const [freq, dur, type = "triangle"] of notes) {
      const o = actx.createOscillator();
      const gn = actx.createGain();
      o.type = type;
      o.frequency.value = freq;
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(gn).connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur * 0.85;
    }
  } catch {}
}
export const SFX = {
  coin: () => beep([[880, 0.1], [1320, 0.35]]),
  open: () => beep([[660, 0.08], [880, 0.12]]),
  wrong: () => beep([[300, 0.18], [220, 0.3]]),
  duel: () => beep([[523, 0.12], [659, 0.12], [784, 0.2]]),
  win: () => beep([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.45]]),
  lose: () => beep([[440, 0.18], [370, 0.18], [294, 0.45]]),
  unlock: () => beep([[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.09], [1319, 0.09], [1568, 0.45]]),
};
