// Runde Spielfiguren (Brettspiel-Look), Inselfarben und Töne

export const ISLAND_COLORS = {
  green:  { main: "#2e9e3e", label: "Grün" },
  red:    { main: "#d8342b", label: "Rot" },
  yellow: { main: "#e9a800", label: "Gelb" },
  blue:   { main: "#1f6fd1", label: "Blau" },
  hub:    { main: "#8a5a2b", label: "Stadt" },
};

// Stufen der Spielfiguren (Seltenheit). Freischaltung siehe game.js → tierUnlocked()
export const TIERS = {
  start:     { name: "Start",     icon: "⚪" },
  rare:      { name: "Selten",    icon: "🥈", rim: ["#ffffff", "#c9d3de", "#8e9aa8"] },
  epic:      { name: "Episch",    icon: "💜", rim: ["#e3c8ff", "#a66bff", "#5a22c9"] },
  legendary: { name: "Legendär",  icon: "🌈", rim: "rainbow" },
};

// fx: Effekte – shine (Glanz), aura (rotierender Lichtkranz), orbit (kreisende Lichter),
//     sparkle (Funkeln), flame (Flammen), crown (Krone), rainbow (Regenbogenrand)
export const AVATARS = {
  plain_grey:  { name: "Grauer Stein",  tier: "start", color: "#9aa0a6" },
  plain_beige: { name: "Beiger Stein",  tier: "start", color: "#d8c8a8" },
  plain_brown: { name: "Brauner Stein", tier: "start", color: "#9b7653" },

  fox:     { name: "Fuchs",    tier: "rare", color: "#ff8a2b", color2: "#c2410c", emoji: "🦊", fx: ["shine"] },
  cat:     { name: "Katze",    tier: "rare", color: "#ffd23f", color2: "#d99a00", emoji: "🐱", fx: ["shine"] },
  frog:    { name: "Frosch",   tier: "rare", color: "#5ee07a", color2: "#178a3a", emoji: "🐸", fx: ["shine"] },
  panda:   { name: "Panda",    tier: "rare", color: "#f4f4f4", color2: "#9aa4ad", emoji: "🐼", fx: ["shine"] },
  penguin: { name: "Pinguin",  tier: "rare", color: "#6fb6ff", color2: "#1f5fae", emoji: "🐧", fx: ["shine"] },
  owl:     { name: "Eule",     tier: "rare", color: "#c99a6b", color2: "#7a4d24", emoji: "🦉", fx: ["shine"] },
  octopus: { name: "Krake",    tier: "rare", color: "#ff7a95", color2: "#c0264a", emoji: "🐙", fx: ["shine"] },
  lion:    { name: "Löwe",     tier: "rare", color: "#ffb347", color2: "#b8650c", emoji: "🦁", fx: ["shine"] },

  robot:   { name: "Robo-X",       tier: "epic", color: "#7fd8ff", color2: "#1c6fa8", emoji: "🤖", fx: ["shine", "orbit"], glow: "#5cc8ff" },
  wizard:  { name: "Erzmagier:in", tier: "epic", color: "#9b7bff", color2: "#3d1ca8", emoji: "🧙", fx: ["shine", "sparkle"], glow: "#c9a8ff" },
  ninja:   { name: "Schatten-Ninja", tier: "epic", color: "#4a4e69", color2: "#16162a", emoji: "🥷", fx: ["shine", "aura"], glow: "#ff4d6d" },
  alien:   { name: "Sternenbesuch", tier: "epic", color: "#7cff9b", color2: "#139c4a", emoji: "👽", fx: ["shine", "aura", "orbit"], glow: "#7cff9b" },
  ghost:   { name: "Geisterblitz", tier: "epic", color: "#e6f0ff", color2: "#7b8db5", emoji: "👻", fx: ["shine", "aura"], glow: "#b8c9ff" },

  dragon:  { name: "Feuerdrache",    tier: "legendary", color: "#ff5a36", color2: "#7a0d00", emoji: "🐉", fx: ["shine", "flame", "crown", "rainbow"], glow: "#ff8a1f" },
  unicorn: { name: "Regenbogen-Einhorn", tier: "legendary", color: "#ffb3e6", color2: "#b84fd1", emoji: "🦄", fx: ["shine", "sparkle", "crown", "rainbow"], glow: "#ff9de6" },
  legend:  { name: "Gaming-Legende", tier: "legendary", color: "#ffd23f", color2: "#a86b00", emoji: "🕹️", fx: ["shine", "orbit", "sparkle", "crown", "rainbow"], glow: "#ffe27a" },
};
// Alte Avatar-IDs auf neue abbilden
const LEGACY = { blob_grey: "plain_grey", blob_beige: "plain_beige", blob_brown: "plain_brown" };
export const avatarId = (id) => (AVATARS[id] ? id : LEGACY[id] || (id ? "fox" : "plain_grey"));

export const STARTER_AVATARS = Object.keys(AVATARS).filter((k) => AVATARS[k].tier === "start");
export const UNLOCK_AVATARS = Object.keys(AVATARS).filter((k) => AVATARS[k].tier !== "start");

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function star(g, x, y, r, rot = 0) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * Math.PI) / 4, rr = i % 2 ? r * 0.35 : r;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath(); g.fill();
}

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

// Zeichnet eine Spielfigur mit Mittelpunkt (x, y) und Radius r.
// opts.t = Zeit in ms (für Animationen), opts.highlight = Randfarbe (z. B. eigene Figur)
export function drawToken(g, id, x, y, r, opts = {}) {
  const av = AVATARS[avatarId(id)];
  const tier = TIERS[av.tier] || TIERS.start;
  const fx = av.fx || [];
  const t = (opts.t ?? now()) / 1000;
  const has = (f) => fx.includes(f);
  g.save();

  // Schatten
  g.fillStyle = "rgba(0,0,0,.3)";
  g.beginPath(); g.ellipse(x, y + r * 1.0, r * 0.95, r * 0.32, 0, 0, Math.PI * 2); g.fill();

  // Aura / Leuchten hinter der Figur
  if (av.glow) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 3);
    const gl = g.createRadialGradient(x, y, r * 0.6, x, y, r * 1.75);
    gl.addColorStop(0, av.glow + "aa"); gl.addColorStop(1, av.glow + "00");
    g.globalAlpha = pulse; g.fillStyle = gl;
    g.beginPath(); g.arc(x, y, r * 1.75, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }
  if (has("aura")) {
    g.save(); g.translate(x, y); g.rotate(t * 1.6);
    g.strokeStyle = av.glow || "#fff"; g.lineWidth = r * 0.12; g.lineCap = "round";
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, r * 1.38, (i * 2 * Math.PI) / 3, (i * 2 * Math.PI) / 3 + 1.1); g.stroke(); }
    g.restore();
  }
  if (has("flame")) {
    for (let i = 0; i < 9; i++) {
      const ph = (t * 1.4 + i / 9) % 1;
      const a = (i / 9) * Math.PI * 2 + Math.sin(t + i) * 0.2;
      const fx_ = x + Math.cos(a) * r * 0.95, fy = y + Math.sin(a) * r * 0.6 - ph * r * 1.1;
      g.globalAlpha = 1 - ph;
      g.fillStyle = ph < 0.4 ? "#ffe27a" : ph < 0.7 ? "#ff8a1f" : "#ff3d1f";
      g.beginPath(); g.arc(fx_, fy, r * (0.28 - ph * 0.2), 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }

  // Sockel + Oberseite
  const c2 = av.color2 || shade(av.color, 0.62);
  g.fillStyle = c2;
  g.beginPath(); g.arc(x, y + r * 0.2, r, 0, Math.PI * 2); g.fill();
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.05);
  grad.addColorStop(0, shade(av.color, 1.3));
  grad.addColorStop(0.55, av.color);
  grad.addColorStop(1, c2);
  g.fillStyle = grad;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();

  // Rand je nach Stufe
  const lw = Math.max(1.5, r * (av.tier === "start" ? 0.14 : 0.2));
  if (opts.highlight && av.tier === "start") g.strokeStyle = opts.highlight;
  else if (tier.rim === "rainbow") {
    const cg = g.createConicGradient ? g.createConicGradient(t * 2, x, y) : null;
    if (cg) ["#ff4d4d", "#ffb84d", "#fff04d", "#5cff7a", "#4dc3ff", "#a66bff", "#ff4dd2", "#ff4d4d"].forEach((c, i, arr) => cg.addColorStop(i / (arr.length - 1), c));
    g.strokeStyle = cg || "#ffd23f";
  } else if (tier.rim) {
    const lg = g.createLinearGradient(x - r, y - r, x + r, y + r);
    lg.addColorStop(0, tier.rim[0]); lg.addColorStop(0.5, tier.rim[1]); lg.addColorStop(1, tier.rim[2]);
    g.strokeStyle = lg;
  } else g.strokeStyle = opts.highlight || "#ffffff";
  g.lineWidth = lw;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  if (opts.highlight && av.tier !== "start") { // eigene Figur: zusätzlicher feiner Ring
    g.lineWidth = Math.max(1, r * 0.07); g.strokeStyle = opts.highlight;
    g.beginPath(); g.arc(x, y, r + lw * 0.85, 0, Math.PI * 2); g.stroke();
  }

  // Gesicht / Emoji
  if (av.emoji) {
    g.save();
    g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = r * 0.25; g.shadowOffsetY = r * 0.06;
    g.font = `${Math.round(r * 1.3)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(av.emoji, x, y + r * 0.1);
    g.restore();
  } else {
    g.fillStyle = "rgba(0,0,0,.65)";
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.12, r * 0.1, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + r * 0.3, y - r * 0.12, r * 0.1, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(0,0,0,.55)"; g.lineWidth = Math.max(1, r * 0.08);
    g.beginPath(); g.moveTo(x - r * 0.25, y + r * 0.3); g.lineTo(x + r * 0.25, y + r * 0.3); g.stroke();
  }

  // Glanzlicht
  if (has("shine")) {
    g.save();
    g.beginPath(); g.arc(x, y, r * 0.92, 0, Math.PI * 2); g.clip();
    g.fillStyle = "rgba(255,255,255,.35)";
    g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.5, r * 0.42, r * 0.2, -0.6, 0, Math.PI * 2); g.fill();
    // wandernder Glanzstreifen
    const sx = x - r * 1.6 + ((t * 0.6) % 2.2) * r * 1.6;
    const sg = g.createLinearGradient(sx - r * 0.3, 0, sx + r * 0.3, 0);
    sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.35)"); sg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = sg; g.fillRect(sx - r * 0.3, y - r, r * 0.6, r * 2);
    g.restore();
  }

  // Kreisende Lichter
  if (has("orbit")) {
    for (let i = 0; i < 3; i++) {
      const a = t * 2.4 + (i * Math.PI * 2) / 3;
      const ox = x + Math.cos(a) * r * 1.35, oy = y + Math.sin(a) * r * 0.55;
      g.fillStyle = "#ffffff"; g.shadowColor = av.glow || "#fff"; g.shadowBlur = r * 0.5;
      g.beginPath(); g.arc(ox, oy, r * 0.13, 0, Math.PI * 2); g.fill();
    }
    g.shadowBlur = 0;
  }
  // Funkeln
  if (has("sparkle")) {
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.9 + i * 0.21) % 1;
      const a = i * 2.4 + Math.floor(t * 0.9 + i * 0.21) * 1.7;
      const d = r * (1.15 + 0.35 * ((i * 37) % 10) / 10);
      g.globalAlpha = Math.sin(ph * Math.PI);
      g.fillStyle = i % 2 ? "#ffffff" : "#ffe27a";
      star(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.22 * Math.sin(ph * Math.PI), t);
    }
    g.globalAlpha = 1;
  }
  // Krone
  if (has("crown")) {
    const cy = y - r * 1.02 + Math.sin(t * 3) * r * 0.05, cw = r * 0.9, ch = r * 0.5;
    g.fillStyle = "#ffd23f"; g.strokeStyle = "#a86b00"; g.lineWidth = Math.max(1, r * 0.06);
    g.beginPath();
    g.moveTo(x - cw / 2, cy); g.lineTo(x - cw / 2, cy - ch * 0.75); g.lineTo(x - cw / 4, cy - ch * 0.35);
    g.lineTo(x, cy - ch); g.lineTo(x + cw / 4, cy - ch * 0.35); g.lineTo(x + cw / 2, cy - ch * 0.75); g.lineTo(x + cw / 2, cy);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ff4d6d"; g.beginPath(); g.arc(x, cy - ch * 0.3, r * 0.08, 0, Math.PI * 2); g.fill();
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
  const fancy = (AVATARS[avatarId(id)].fx || []).length > 1;
  drawToken(c.getContext("2d"), id, s / 2, s * (fancy ? 0.52 : 0.44), s * (fancy ? 0.27 : 0.36), { t: 400 });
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
