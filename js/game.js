import { GAME_ID } from "./config.js?v=1798638869";
import { openDB } from "./db.js?v=1798638869";
import { mergeContent, ISLAND_IDS } from "./content.js?v=1798638869";
import { MAP, walkable, regionAt, ISLANDS, START, SHOP, postXY, nearestWalkable, findPath } from "./map.js?v=1798638869";
import { drawToken, avatarDataURL, avatarId, AVATARS, TIERS, STARTER_AVATARS, UNLOCK_AVATARS, ISLAND_COLORS, SFX, setMuted } from "./sprites.js?v=1798638869";
import { MINI_GAMES, runMiniGame } from "./minigames.js?v=1798638869";

// Fehler sichtbar machen statt still abzubrechen
window.addEventListener("error", (e) => showFatal(e.message));
window.addEventListener("unhandledrejection", (e) => showFatal(e.reason?.message || String(e.reason)));
function showFatal(msg) {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;background:#d8342b;color:#fff;padding:10px 14px;border-radius:12px;font:13px system-ui;z-index:99";
  d.textContent = "Fehler: " + msg;
  document.body.appendChild(d);
}

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const now = () => Date.now();
const ONLINE_MS = 90_000;
// Pro Spiel eigener Schlüssel, weil mehrere Spiele unter derselben Adresse (github.io) laufen.
// «spielplan» behält den alten Schlüssel, damit bestehende Spieler:innen erhalten bleiben.
const UID_KEY = GAME_ID === "spielplan" ? "gami-uid" : "gami-uid-" + GAME_ID;
const POS_VERSION = 2;        // Positionen in Bildpixeln der Original-Karte
const NEAR_POST = 42, NEAR_PLAYER = 55, SPEED = 170; // Bildpixel / Sekunde

let db, content;
let uid = null;
let idStore = localStorage; // im Demo-Modus: pro Tab (sessionStorage), damit 2 Tabs = 2 Spieler:innen
let me = null;
let joined = false;
let players = {};
let duels = {};
const pos = { x: START.x, y: START.y, moving: false, step: 0, target: null };
const others = {};
const keys = new Set();
let lastRegion = null;
let wrongLock = {};
let held = null; // (Kompatibilität: wird beim Schliessen von Dialogen zurückgesetzt)
const mapImg = new Image();

function safeStore(st) {
  const mem = {};
  return {
    getItem: (k) => { try { return st.getItem(k); } catch { return mem[k] ?? null; } },
    setItem: (k, v) => { try { st.setItem(k, v); } catch { mem[k] = String(v); } },
    removeItem: (k) => { try { st.removeItem(k); } catch { delete mem[k]; } },
  };
}

// ============================================================
// Start
// ============================================================
init();

async function init() {
  db = await openDB();
  if (db.mode === "demo") { $("#demo-banner").hidden = false; idStore = sessionStorage; }
  idStore = safeStore(idStore);
  uid = idStore.getItem(UID_KEY);
  mapImg.src = MAP.src;

  db.on("content", (c) => {
    content = mergeContent(c);
    applyTitles();
    if (joined) updateHud();
  });
  content = mergeContent(await db.get("content"));
  applyTitles();

  db.on("players", (p) => {
    players = p || {};
    if (joined) { renderRanking(); updateHud(); }
  });
  db.on("duels", (d) => { duels = d || {}; if (joined) handleDuels(); });

  if (uid && (await db.get(`players/${uid}`))) enterGame();
  else showStart();
}

function applyTitles() {
  $("#start-title").textContent = content.settings.title;
  $("#start-sub").textContent = content.settings.subtitle || "";
  document.title = content.settings.title + " – Gamification";
}

const postsOf = () => content.posts.filter((p) => ISLAND_IDS.includes(p.island));

// ============================================================
// Startbildschirm
// ============================================================
function showStart(msg) {
  $("#game").hidden = true;
  $("#start").hidden = false;
  $("#start-error").textContent = msg || "";
  let chosen = STARTER_AVATARS[0];
  const grid = $("#starter-avatars");
  grid.innerHTML = "";
  for (const id of STARTER_AVATARS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "avatar-opt" + (id === chosen ? " sel" : "");
    b.innerHTML = `<img src="${avatarDataURL(id)}" alt=""><span>${esc(AVATARS[id].name)}</span>`;
    b.onclick = () => { chosen = id; grid.querySelectorAll(".avatar-opt").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); };
    grid.appendChild(b);
  }
  const code = String(content.settings.accessCode || "").trim();
  $("#code-wrap").hidden = !code;
  const go = async () => {
    if (code && $("#code-input").value.trim() !== code) {
      $("#start-error").textContent = "Der Zugangscode stimmt nicht. Du erhältst ihn von der Kursleitung.";
      $("#code-input").focus();
      return;
    }
    const name = $("#name-input").value.trim().replace(/\s+/g, " ");
    if (name.length < 2) { $("#start-error").textContent = "Bitte mindestens 2 Zeichen eingeben."; return; }
    const taken = Object.values(players).some((p) => p.name?.toLowerCase() === name.toLowerCase());
    if (taken) { $("#start-error").textContent = "Dieser Name ist schon vergeben."; return; }
    $("#start-btn").disabled = true;
    uid = "p" + now().toString(36) + Math.random().toString(36).slice(2, 7);
    idStore.setItem(UID_KEY, uid);
    await db.set(`players/${uid}`, {
      name, avatar: chosen, coins: 0, x: START.x, y: START.y, pv: POS_VERSION,
      created: now(), lastSeen: now(),
    });
    $("#start-btn").disabled = false;
    enterGame();
  };
  $("#start-btn").onclick = go;
  $("#name-input").onkeydown = (e) => { if (e.key === "Enter") go(); };
  $("#code-input").onkeydown = (e) => { if (e.key === "Enter") go(); };
  setTimeout(() => $("#name-input").focus(), 50);
}

// ============================================================
// Spiel betreten
// ============================================================
let loopStarted = false;
let unsubMe = null;
function enterGame() {
  $("#start").hidden = true;
  $("#game").hidden = false;
  let first = true;
  unlockShown = {};
  unsubMe && unsubMe();
  unsubMe = db.on(`players/${uid}`, (rec) => {
    if (!rec) { if (joined) kicked(); return; }
    const prevCoins = me?.coins;
    me = rec;
    if (first) {
      first = false;
      joined = true;
      let x = rec.x, y = rec.y;
      if (rec.pv !== POS_VERSION) { [x, y] = [START.x, START.y]; db.update(`players/${uid}`, { x, y, pv: POS_VERSION }); }
      else if (!walkable(x, y)) [x, y] = nearestWalkable(x, y);
      pos.x = x; pos.y = y; pos.target = null;
      lastRegion = regionAt(x, y);
      setupInput();
      resize();
      if (!loopStarted) { loopStarted = true; requestAnimationFrame(loop); }
      heartbeat();
      handleDuels();
      if (!idStore.getItem("gami-intro-" + uid)) { idStore.setItem("gami-intro-" + uid, 1); showInfo(); }
    }
    if (prevCoins !== undefined && rec.coins > prevCoins) bumpCoins();
    updateHud();
    renderRanking();
  });
}

function kicked() {
  joined = false;
  me = null;
  idStore.removeItem(UID_KEY);
  pendingUnlock = false;
  closeModal(); endDuel();
  unsubMe && unsubMe(); unsubMe = null;
  uid = null;
  showStart("Dein Spielstand wurde von der Kursleitung entfernt. Du kannst neu starten.");
}

let hbTimer;
function heartbeat() {
  clearInterval(hbTimer);
  const beat = () => joined && db.update(`players/${uid}`, { lastSeen: now() });
  beat();
  hbTimer = setInterval(beat, 20_000);
}

// ============================================================
// Eingabe: Tastatur, Steuerkreuz, Antippen der Karte
// ============================================================
const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
let inputReady = false;
let overview = false;
function setupInput() {
  if (inputReady) return;
  inputReady = true;
  window.addEventListener("keydown", (e) => {
    if (e.target.matches?.("input, textarea, select")) return;
    const d = KEYMAP[e.key];
    if (d) { e.preventDefault(); keys.add(d); pos.target = null; }
    else if (e.key === " " || e.key === "Enter") {
      if (modalOpen()) return;
      e.preventDefault();
      action();
    } else if (e.key === "Escape") {
      if (!$("#modal").hidden) closeModal();
    }
  });
  window.addEventListener("keyup", (e) => { const d = KEYMAP[e.key]; if (d) keys.delete(d); });
  window.addEventListener("blur", () => keys.clear());

  document.querySelectorAll(".dpad button").forEach((b) => {
    const down = (e) => { e.preventDefault(); keys.add(b.dataset.dir); pos.target = null; b.classList.add("held"); };
    const up = (e) => { e.preventDefault(); keys.delete(b.dataset.dir); b.classList.remove("held"); };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("pointercancel", up);
  });
  $("#btn-a").addEventListener("pointerdown", (e) => { e.preventDefault(); if (!modalOpen()) action(); });

  // Karte antippen: hinlaufen. Tippt man auf eine Posten-Beschriftung, läuft man zum Posten.
  cv.addEventListener("pointerdown", (e) => {
    if (modalOpen()) return;
    const r = cv.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [wx, wy] = toWorld(sx, sy);
    const hit = labelHits.find((h) => sx >= h.x0 && sx <= h.x1 && sy >= h.y0 && sy <= h.y1);
    let [tx, ty] = hit ? hit.target : [wx, wy];
    [tx, ty] = nearestWalkable(tx, ty);
    const path = findPath(pos.x, pos.y, tx, ty);
    if (!path) { toast("Dorthin gibt es keinen Weg."); return; }
    pos.target = { x: tx, y: ty, path, onArrive: hit?.onArrive };
    if (overview) { overview = false; $("#btn-map").classList.remove("on"); }
  });

  $("#btn-avatar").onclick = openWardrobe;
  $("#btn-info").onclick = showInfo;
  $("#btn-map").onclick = () => { overview = !overview; $("#btn-map").classList.toggle("on", overview); };
  $("#btn-sound").onclick = () => {
    const m = $("#btn-sound").classList.toggle("off");
    setMuted(m);
    $("#btn-sound").textContent = m ? "🔇" : "🔊";
  };
  $("#btn-rank").onclick = () => {
    const r = $("#ranking");
    if (window.innerWidth <= 900) { r.classList.remove("collapsed"); r.scrollIntoView({ behavior: "smooth" }); }
    else r.classList.toggle("collapsed");
  };
  window.addEventListener("resize", resize);
}

const modalOpen = () => !$("#modal").hidden || !$("#duel").hidden;

// ============================================================
// Kamera / Canvas
// ============================================================
const cv = $("#screen");
const g = cv.getContext("2d");
let CW = 960, CH = 540, DPR = 1;
let cam = { x: 0, y: 0, s: 1 };
let labelHits = [];

function resize() {
  const stage = $("#stage");
  CW = Math.max(280, stage.clientWidth);
  const portrait = window.innerHeight > window.innerWidth;
  CH = Math.round(portrait ? Math.min(CW * 1.15, window.innerHeight * 0.62) : Math.min(CW * MAP.h / MAP.w, window.innerHeight * 0.78));
  DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(CW * DPR);
  cv.height = Math.round(CH * DPR);
  cv.style.height = CH + "px";
}

function updateCamera() {
  // Übersicht: ganze Karte. Sonst: mitlaufen mit Zoom.
  const fit = Math.min(CW / MAP.w, CH / MAP.h);
  const target = overview ? fit : Math.max(fit, Math.min(1.25, CW / (CW < 600 ? 560 : 950)));
  cam.s += (target - cam.s) * 0.15;
  const vw = CW / cam.s, vh = CH / cam.s;
  let cx = overview ? MAP.w / 2 : pos.x, cy = overview ? MAP.h / 2 : pos.y;
  const x = vw >= MAP.w ? (MAP.w - vw) / 2 : clamp(cx - vw / 2, 0, MAP.w - vw);
  const y = vh >= MAP.h ? (MAP.h - vh) / 2 : clamp(cy - vh / 2, 0, MAP.h - vh);
  cam.x += (x - cam.x) * 0.2;
  cam.y += (y - cam.y) * 0.2;
}
const toScreen = (x, y) => [(x - cam.x) * cam.s, (y - cam.y) * cam.s];
const toWorld = (sx, sy) => [sx / cam.s + cam.x, sy / cam.s + cam.y];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ============================================================
// Spielschleife
// ============================================================
let lastT = performance.now();
let lastSync = 0;
let frameNo = 0;

function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0);
  lastT = t;
  frameNo++;
  if (joined) { update(dt); draw(); }
  requestAnimationFrame(loop);
}

function tryMove(dx, dy) {
  const nx = pos.x + dx, ny = pos.y + dy;
  if (walkable(nx, ny)) { pos.x = nx; pos.y = ny; return true; }
  if (dx && walkable(pos.x + dx, pos.y)) { pos.x += dx; return true; }
  if (dy && walkable(pos.x, pos.y + dy)) { pos.y += dy; return true; }
  return false;
}

function update(dt) {
  let vx = 0, vy = 0;
  if (!modalOpen()) {
    if (keys.has("left")) vx -= 1;
    if (keys.has("right")) vx += 1;
    if (keys.has("up")) vy -= 1;
    if (keys.has("down")) vy += 1;
    if (!vx && !vy && pos.target) {
      const wp = pos.target.path?.[0] || [pos.target.x, pos.target.y];
      const dx = wp[0] - pos.x, dy = wp[1] - pos.y;
      const d = Math.hypot(dx, dy);
      if (d < 5) {
        if (pos.target.path && pos.target.path.length > 1) pos.target.path.shift();
        else {
          const cb = pos.target.onArrive;
          pos.target = null;
          cb && cb();
        }
      } else { vx = dx / d; vy = dy / d; }
    }
  }
  const len = Math.hypot(vx, vy);
  const wasMoving = pos.moving;
  pos.moving = false;
  if (len) {
    const step = SPEED * dt;
    if (tryMove((vx / len) * step, (vy / len) * step)) { pos.moving = true; pos.step += dt; }
    else if (pos.target) {
      // blockiert: Weg neu berechnen (max. 3 Versuche)
      pos.target.retries = (pos.target.retries || 0) + 1;
      const path = pos.target.retries <= 3 && findPath(pos.x, pos.y, pos.target.x, pos.target.y);
      if (path) pos.target.path = path; else pos.target = null;
    }
  }
  const t = now();
  if ((pos.moving && t - lastSync > 250) || (wasMoving && !pos.moving)) {
    lastSync = t;
    db.update(`players/${uid}`, { x: Math.round(pos.x * 10) / 10, y: Math.round(pos.y * 10) / 10, lastSeen: t });
  }
  if (wasMoving && !pos.moving) arrived();
  if (pos.moving) {
    const reg = regionAt(pos.x, pos.y);
    if (reg !== lastRegion) {
      lastRegion = reg;
      showBanner(reg === "hub" ? "Stadt" : content.islands[reg]?.name || reg, ISLAND_COLORS[reg].main);
    }
  }
  for (const [id, p] of Object.entries(players)) {
    if (id === uid) continue;
    const o = others[id] || (others[id] = { x: p.x ?? START.x, y: p.y ?? START.y, step: 0 });
    const tx = p.pv === POS_VERSION ? p.x : START.x, ty = p.pv === POS_VERSION ? p.y : START.y;
    if (Math.hypot(tx - o.x, ty - o.y) > 300) { o.x = tx; o.y = ty; }
    const ox = o.x, oy = o.y;
    o.x += (tx - o.x) * 0.15; o.y += (ty - o.y) * 0.15;
    if (Math.hypot(o.x - ox, o.y - oy) > 0.3) o.step += dt;
  }
}

function arrived() { updateHint(); }

let bannerTimer;
function showBanner(text, color) {
  const b = $("#island-banner");
  b.textContent = text;
  b.style.background = color;
  b.hidden = false;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => (b.hidden = true), 2200);
}

function onlineOthers() {
  const t = now();
  return Object.entries(players).filter(([id, p]) => id !== uid && p && p.name && t - (p.lastSeen || 0) < ONLINE_MS);
}

function roundRect(x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function pill(text, sx, sy, { bg = "#fff", fg = "#1d2b3a", border = null, size = 12, glow = false } = {}) {
  g.font = `600 ${size}px Fredoka, "Trebuchet MS", sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + size * 1.2;
  const h = Math.round(size * 1.7);
  const x = Math.round(sx - w / 2), y = Math.round(sy - h / 2);
  g.save();
  if (glow) { g.shadowColor = "rgba(255,220,80,.95)"; g.shadowBlur = 14; }
  else { g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 4; g.shadowOffsetY = 1; }
  g.fillStyle = bg;
  roundRect(x, y, w, h, h / 2); g.fill();
  g.restore();
  if (border) { g.lineWidth = 2; g.strokeStyle = border; roundRect(x, y, w, h, h / 2); g.stroke(); }
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, sx, sy + 1);
  return { x0: x, y0: y, x1: x + w, y1: y + h };
}

function draw() {
  updateCamera();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = "#1a7fd0";
  g.fillRect(0, 0, CW, CH);
  if (mapImg.complete && mapImg.naturalWidth) {
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(mapImg, -cam.x * cam.s, -cam.y * cam.s, MAP.w * cam.s, MAP.h * cam.s);
  }
  const act = currentAction();
  labelHits = [];

  // Inselnamen in den Ecken (wie im Original)
  g.save();
  for (const [id, I] of Object.entries(ISLANDS)) {
    const [sx, sy] = toScreen(...I.corner);
    const size = Math.max(14, Math.round(30 * cam.s));
    g.font = `700 ${size}px Fredoka, "Trebuchet MS", sans-serif`;
    g.textAlign = I.align; g.textBaseline = "middle";
    g.lineWidth = Math.max(3, size / 6); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineJoin = "round";
    const name = content.islands[id]?.name || "";
    const lines = name.length > 14 && name.includes(" ") ? splitTwo(name) : [name];
    lines.forEach((ln, i) => {
      const yy = sy + (I.corner[1] > MAP.h / 2 ? (i - lines.length + 1) : i) * size * 1.05;
      g.strokeText(ln, sx, yy); g.fillStyle = "#111"; g.fillText(ln, sx, yy);
    });
  }
  g.restore();

  // Posten-Beschriftungen
  for (const p of postsOf()) {
    const [x, y] = postXY(p);
    const [sx, sy] = toScreen(x, y);
    if (sx < -120 || sy < -30 || sx > CW + 120 || sy > CH + 30) continue;
    const c = ISLAND_COLORS[p.island].main;
    const solved = me?.solved?.[p.id];
    const near = act?.post === p;
    const pulse = p.required && !solved && Math.floor(frameNo / 30) % 2 === 0;
    const box = p.required && !solved
      ? pill("★ " + p.title + " · Pflicht", sx, sy, { bg: "#ffd23f", fg: "#1d2b3a", border: "#b77900", glow: near || pulse, size: 13 })
      : pill(solved ? "✓ " + (p.required ? "★ " : "") + p.title : p.title, sx, sy, solved
        ? { bg: c, fg: "#fff", glow: near, size: 12 }
        : { bg: "#fff", fg: c, border: c, glow: near, size: 12 });
    labelHits.push({ ...box, target: [x, y], onArrive: () => openPost(p) });
  }
  // Garderobe
  {
    const [sx, sy] = toScreen(SHOP.x, SHOP.y);
    const box = pill("👕 " + SHOP.label, sx, sy, { bg: "#6b3fa0", fg: "#fff", glow: act?.shop, size: 12 });
    labelHits.push({ ...box, target: [SHOP.x, SHOP.y], onArrive: openWardrobe });
  }

  // Ziel-Markierung beim Antippen
  if (pos.target) {
    const [sx, sy] = toScreen(pos.target.x, pos.target.y);
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2;
    g.beginPath(); g.arc(sx, sy, 6 + (frameNo % 30) / 5, 0, Math.PI * 2); g.stroke();
  }

  // Figuren
  const R = Math.max(13, 19 * cam.s);
  const sprites = [];
  for (const [id, p] of onlineOthers()) {
    const o = others[id]; if (!o) continue;
    sprites.push({ x: o.x, y: o.y, avatar: p.avatar, step: o.step, name: p.name, me: false, inDuel: isInDuel(id) });
  }
  sprites.push({ x: pos.x, y: pos.y, avatar: me?.avatar, step: pos.step, name: me?.name, me: true });
  sprites.sort((a, b) => a.y - b.y);
  for (const s of sprites) {
    const [sx, sy0] = toScreen(s.x, s.y);
    if (sx < -40 || sy0 < -40 || sx > CW + 40 || sy0 > CH + 40) continue;
    const bob = Math.abs(Math.sin(s.step * 12)) * R * 0.25;
    const sy = sy0 - R * 0.6 - bob;
    drawToken(g, avatarId(s.avatar), sx, sy, R, { highlight: s.me ? "#ffd23f" : "#ffffff" });
    if (s.inDuel) pill("⚔", sx + R, sy - R, { bg: "#d8342b", fg: "#fff", size: 10 });
    pill((s.name || "").slice(0, 14), sx, sy + R * 1.75, s.me ? { bg: "#ffd23f", fg: "#1d2b3a", size: 11 } : { bg: "rgba(29,43,58,.85)", fg: "#fff", size: 11 });
  }
  if (frameNo % 15 === 0) updateHint();
}

function splitTwo(s) {
  const w = s.split(" ");
  let best = [s], bd = Infinity;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < bd) { bd = Math.abs(a.length - b.length); best = [a, b]; }
  }
  return best;
}

// ============================================================
// Kontext-Aktion (Taste A / Leertaste)
// ============================================================
function currentAction() {
  if (!me) return null;
  let best = null, bd = NEAR_POST;
  for (const p of postsOf()) {
    const [x, y] = postXY(p);
    const d = Math.hypot(x - pos.x, y - pos.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (best) return { post: best, label: `Posten «${best.title}» öffnen`, run: () => openPost(best) };
  if (Math.hypot(SHOP.x - pos.x, SHOP.y - pos.y) < NEAR_POST) return { shop: true, label: "Garderobe betreten", run: openWardrobe };
  for (const [id, p] of onlineOthers()) {
    const o = others[id] || p;
    if (Math.hypot(o.x - pos.x, o.y - pos.y) < NEAR_PLAYER) {
      return { label: `⚔ Duell gegen ${p.name} starten (Quiz oder Mini-Game)`, run: () => challenge(id) };
    }
  }
  return null;
}

let lastHint = "";
function updateHint() {
  const a = currentAction();
  const reg = regionAt(pos.x, pos.y);
  let text;
  const facts = content.duelQuestions.filter((q) => q.fact);
  const slot = Math.floor(now() / 15000);
  if (a) text = `▶ A / Leertaste: ${a.label}`;
  else if (facts.length && slot % 2) text = `💡 Wusstest du? ${facts[(slot * 7919) % facts.length].fact}`;
  else if (reg && reg !== "hub") text = `${content.islands[reg]?.name || ""}: Lauf zu einer Posten-Beschriftung oder tippe sie an.`;
  else {
    const req = content.posts.find((p) => p.required && !me?.solved?.[p.id]);
    text = req
      ? `Stadt: Vergiss den Pflichtposten nicht: ★ «${req.title}» (${content.islands[req.island]?.name}). Tippe ihn auf der Karte an.`
      : "Stadt: Lauf über die Brücken zu den vier Inseln, oder tippe einen Posten auf der Karte an.";
  }
  if (text !== lastHint) { lastHint = text; $("#hint").textContent = text; }
}

function action() {
  const a = currentAction();
  if (a) { SFX.open(); a.run(); }
}

// ============================================================
// HUD & Ranking
// ============================================================
function visitedIslands() {
  const solved = me?.solved || {};
  const set = new Set();
  for (const p of content.posts) if (solved[p.id]) set.add(p.island);
  return set;
}
function islandsWithPosts() {
  return ISLAND_IDS.filter((i) => content.posts.some((p) => p.island === i));
}
function isUnlocked() {
  const v = visitedIslands();
  const need = islandsWithPosts();
  return need.length > 0 && need.every((i) => v.has(i));
}

let lastAvatar = null;
function updateHud() {
  if (!me) return;
  $("#hud-name").textContent = me.name;
  $("#hud-coins").textContent = me.coins || 0;
  if (lastAvatar !== me.avatar) { lastAvatar = me.avatar; $("#hud-avatar").src = avatarDataURL(me.avatar); }
  const v = visitedIslands();
  $("#hud-islands").innerHTML = ISLAND_IDS.map(
    (i) => `<span class="${v.has(i) ? "on" : ""}" style="background:${ISLAND_COLORS[i].main}" title="${esc(content.islands[i]?.name)}"></span>`
  ).join("");
  const list = ranked();
  const place = list.findIndex(([id]) => id === uid) + 1;
  $("#hud-rank").textContent = `PLATZ ${place || "–"}/${list.length}`;
  $("#btn-avatar").style.opacity = isUnlocked() ? 1 : 0.5;

  // Neue Figuren-Stufe freigeschaltet?
  for (const tier of ["rare", "epic", "legendary"]) {
    const seen = tier === "rare" ? me.unlocked : me.tiersSeen?.[tier];
    if (tierUnlocked(tier) && !seen && !unlockShown[tier]) {
      unlockShown[tier] = true;
      db.update(`players/${uid}`, tier === "rare" ? { unlocked: true } : { [`tiersSeen/${tier}`]: true });
      pendingUnlock = pendingUnlock || [];
      pendingUnlock.push(tier);
    }
  }
  if (pendingUnlock && pendingUnlock.length && !modalOpen()) showUnlock();
}

// Freischalt-Regeln der Figuren-Stufen
function solvedCount() { return content.posts.filter((p) => me?.solved?.[p.id]).length; }
function tierInfo(tier) {
  const S = content.settings;
  const needPosts = Number(S.tierEpicPosts ?? 15), needWins = Number(S.tierLegendWins ?? 3);
  const isl = visitedIslands().size, islNeed = islandsWithPosts().length;
  switch (tier) {
    case "rare": return { ok: isUnlocked(), text: "Auf allen vier Inseln mindestens einen Posten lösen", have: isl, need: islNeed };
    case "epic": return { ok: solvedCount() >= needPosts, text: `${needPosts} Posten lösen`, have: solvedCount(), need: needPosts };
    case "legendary": return { ok: (me?.duelWins || 0) >= needWins, text: `${needWins} Duelle gewinnen`, have: me?.duelWins || 0, need: needWins };
    default: return { ok: true, text: "", have: 0, need: 0 };
  }
}
// Stufen bauen aufeinander auf: Episch braucht Selten, Legendär braucht Episch
const TIER_ORDER = ["start", "rare", "epic", "legendary"];
function tierInfoFull(tier) {
  const i = TIER_ORDER.indexOf(tier);
  const own = tierInfo(tier);
  const prev = i > 1 ? tierInfoFull(TIER_ORDER[i - 1]) : { ok: true };
  if (own.ok && !prev.ok) return { ...own, ok: false, text: `Zuerst «${TIERS[TIER_ORDER[i - 1]].name}» freischalten`, have: 0, need: 1 };
  return own;
}
const tierUnlocked = (tier) => tierInfoFull(tier).ok;

let unlockShown = {}, pendingUnlock = false;
function showUnlock() {
  const tier = Array.isArray(pendingUnlock) ? pendingUnlock.shift() : "rare";
  if (!pendingUnlock || !pendingUnlock.length) pendingUnlock = false;
  const T = TIERS[tier];
  const ids = UNLOCK_AVATARS.filter((id) => AVATARS[id].tier === tier);
  SFX.unlock();
  openModal(`
      <div class="unlock-head tier-${tier}"><span>${T.icon}</span> Neue Spielfiguren: ${T.name}!</div>
      <p>${tier === "rare" ? "Du hast alle vier Inseln besucht. Schluss mit dem grauen Stein!" : tier === "epic" ? "Du hast schon viele Posten gelöst – dafür gibt's epische Figuren mit Aura und Effekten." : "Du hast Duelle gewonnen – jetzt bist du eine Legende!"}</p>
      <div class="unlock-row">${ids.map((id) => `<canvas class="av-live" data-live="${id}" width="96" height="96"></canvas>`).join("")}</div>
      <div class="row"><button class="btn btn-ghost" data-close>Später</button><button class="btn" id="go-wardrobe">Zur Garderobe</button></div>`);
  animateAvatars();
  $("#go-wardrobe").onclick = openWardrobe;
}

// Animierte Figuren-Vorschau in Dialogen
let liveRaf = 0;
function animateAvatars() {
  cancelAnimationFrame(liveRaf);
  const tick = () => {
    const cvs = document.querySelectorAll("#modal-box canvas[data-live]");
    if (!cvs.length || $("#modal").hidden) return;
    const t = performance.now();
    cvs.forEach((c) => {
      const g2 = c.getContext("2d");
      g2.clearRect(0, 0, c.width, c.height);
      drawToken(g2, c.dataset.live, c.width / 2, c.height * 0.54, c.width * 0.26, { t });
    });
    liveRaf = requestAnimationFrame(tick);
  };
  liveRaf = requestAnimationFrame(tick);
}

function ranked() {
  return Object.entries(players)
    .filter(([, p]) => p && p.name)
    .sort(([, a], [, b]) => (b.coins || 0) - (a.coins || 0) || (a.created || 0) - (b.created || 0));
}

let rankSig = "";
function renderRanking() {
  const list = ranked();
  const t = now();
  const sig = JSON.stringify(list.map(([id, p]) => [id, p.name, p.coins, p.avatar, t - (p.lastSeen || 0) < ONLINE_MS]));
  if (sig === rankSig) return;
  rankSig = sig;
  let place = 0, prev = null;
  $("#rank-list").innerHTML = list.map(([id, p], i) => {
    if ((p.coins || 0) !== prev) { place = i + 1; prev = p.coins || 0; }
    const online = t - (p.lastSeen || 0) < ONLINE_MS;
    return `<li class="${id === uid ? "me" : ""} rank-${place}">
      <span class="pl">${place}.</span>
      <img src="${avatarDataURL(p.avatar, 2)}" alt="">
      <span class="nm ${online ? "" : "off"}" title="${online ? "online" : "offline"}">${esc(p.name)}</span>
      <span class="cn">${p.coins || 0}</span></li>`;
  }).join("") || "<li>Noch niemand da.</li>";
}
setInterval(() => joined && renderRanking(), 15_000);

function bumpCoins() {
  const el = $(".coin-display");
  el.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400, easing: "ease-out" });
}

let toastTimer;
function toast(msg, ms = 2800) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

// ============================================================
// Dialoge
// ============================================================
function openModal(html) {
  $("#modal-box").classList.remove("wide");
  $("#modal-box").innerHTML = html;
  $("#modal-box").querySelectorAll("[data-yt] button").forEach((b) => (b.onclick = () => {
    const ph = b.closest("[data-yt]");
    ph.outerHTML = `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ph.dataset.yt)}?autoplay=1" title="${esc(ph.dataset.title)}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>`;
  }));
  $("#modal").hidden = false;
  $("#modal-box").querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeModal));
  const f = $("#modal-box").querySelector("input, button:not([data-close])");
  f && setTimeout(() => f.focus(), 30);
}
function closeModal() {
  $("#modal").hidden = true;
  if (boardUnsub) { boardUnsub(); boardUnsub = null; }
  held = null;
  if (pendingUnlock && pendingUnlock.length && joined) setTimeout(showUnlock, 200);
}
$("#modal").addEventListener("pointerdown", (e) => { if (e.target.id === "modal") closeModal(); });

function islandTag(isl) {
  const c = ISLAND_COLORS[isl] || ISLAND_COLORS.hub;
  return `<span class="tag" style="background:${c.main}">${esc(content.islands[isl]?.name || c.label)}</span>`;
}

function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : "#"; }
function linksHtml(p) {
  const links = (p.links || []).filter((l) => l && l.url);
  if (!links.length) return "";
  return `<div class="post-links">${links.map((l) => {
    const yt = String(l.url).match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)|youtu\.be\/([\w-]+)|youtube\.com\/watch\?v=([\w-]+)/);
    if (yt) {
      const id = yt[1] || yt[2] || yt[3];
      // Video erst nach Klick laden (Datenschutz: vorher keine Verbindung zu YouTube)
      return `<div class="video-ph" data-yt="${esc(id)}" data-title="${esc(l.label)}">
        <b>▶ ${esc(l.label)}</b>
        <button type="button" class="btn btn-small">Video laden</button>
        <p>Beim Laden wird eine Verbindung zu YouTube (Google) hergestellt.</p></div>`;
    }
    return `<a class="btn btn-small btn-ghost link-btn" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">↗ ${esc(l.label || l.url)}</a>`;
  }).join("")}</div>`;
}

function openPost(p) {
  openPostInner(p);
  if (p.board) attachBoard(p);
}

function openPostInner(p) {
  const solved = me?.solved?.[p.id];
  let body = `${islandTag(p.island)}${p.required ? ' <span class="tag tag-req">★ Pflichtposten</span>' : ""}<h2>${esc(p.title)}</h2><p>${esc(p.text || "").replace(/\n/g, "<br>")}</p>${linksHtml(p)}${p.board ? '<div id="board-slot"></div>' : ""}`;
  if (solved) {
    body += `<p class="solved-badge">✓ Gelöst! Du hast hier ${p.coins} Coins erhalten.</p><div class="row"><button class="btn" data-close>Weiter</button></div>`;
    return openModal(body);
  }
  const locked = wrongLock[p.id] && now() - wrongLock[p.id] < 20_000;
  if (p.type === "quiz") {
    const opts = (p.options || []).map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5);
    body += `<p class="q">${esc(p.question)}</p>
      <div class="options">${opts.map(({ o, i }) => `<button class="btn btn-blue" data-opt="${i}" ${locked ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
      ${locked ? `<p class="error">Kurz warten – du kannst es gleich nochmal versuchen.</p>` : ""}
      <p class="reward">Belohnung: ${p.coins} Coins</p><div class="row"><button class="btn btn-ghost" data-close>Zurück</button></div>`;
    openModal(body);
    $("#modal-box").querySelectorAll("[data-opt]").forEach((b) => (b.onclick = () => {
      if (Number(b.dataset.opt) === Number(p.answer)) solve(p);
      else { wrongLock[p.id] = now(); SFX.wrong(); openModal(`${islandTag(p.island)}<h2>Leider falsch!</h2><p>Lies nochmal nach und versuch es in 20 Sekunden erneut.</p><div class="row"><button class="btn" data-close>OK</button></div>`); }
    }));
  } else if (p.type === "code") {
    body += `<label class="q" for="code-in" style="font-size:10px">LÖSUNGSWORT</label>
      <input id="code-in" autocomplete="off" autocapitalize="characters">
      <p class="error" id="code-err"></p>
      <p class="reward">Belohnung: ${p.coins} Coins</p>
      <div class="row"><button class="btn btn-ghost" data-close>Zurück</button><button class="btn btn-green" id="code-ok">Prüfen</button></div>`;
    openModal(body);
    const check = () => {
      const v = $("#code-in").value.trim().toLowerCase();
      if (v && v === String(p.code || "").trim().toLowerCase()) solve(p);
      else { SFX.wrong(); $("#code-err").textContent = "Das stimmt leider nicht."; }
    };
    $("#code-ok").onclick = check;
    $("#code-in").onkeydown = (e) => { if (e.key === "Enter") check(); };
  } else {
    body += `<p class="reward">Belohnung: ${p.coins} Coins</p><div class="row"><button class="btn btn-ghost" data-close>Zurück</button><button class="btn btn-green" id="done-ok">Posten erledigt ✓</button></div>`;
    openModal(body);
    $("#done-ok").onclick = () => solve(p);
  }
}

async function solve(p) {
  if (me?.solved?.[p.id]) return;
  me.solved = { ...(me.solved || {}), [p.id]: true };
  await db.update(`players/${uid}`, { [`solved/${p.id}`]: true });
  await db.inc(`players/${uid}/coins`, Number(p.coins) || 0);
  SFX.coin();
  openModal(`${islandTag(p.island)}<h2>Geschafft! 🎉</h2><p class="result-big reward">+${p.coins} Coins</p><div class="row"><button class="btn" data-close>Weiter</button></div>`);
}

// ---------- Pinnwand (z. B. «Games im Unterricht») ----------
const NOTE_COLORS = ["#fff4b8", "#d9f2ff", "#e3f9d9", "#ffe0ec", "#efe6ff", "#ffe9d1"];
let boardUnsub = null;
function attachBoard(p) {
  const slot = $("#board-slot");
  if (!slot) return;
  slot.innerHTML = `<div class="board">
    <div class="board-head"><b>📌 Pinnwand</b><button class="btn btn-small" id="board-add">+ ${esc(p.boardItem || "Eintrag")} ergänzen</button></div>
    <form id="board-form" class="board-form" hidden>
      <label>Name* <input name="title" maxlength="60" required></label>
      <div class="two">
        <label>Stufe <select name="level"><option>Zyklus 1</option><option>Zyklus 2</option><option>Zyklus 3</option><option>Alle Stufen</option></select></label>
        <label>Fach / Thema <input name="subject" maxlength="40" placeholder="z. B. Mathematik"></label>
      </div>
      <label>Link (optional) <input name="url" maxlength="300" placeholder="https://…"></label>
      <label>Warum eignet es sich? <textarea name="note" maxlength="240" rows="2"></textarea></label>
      <div class="row"><button type="button" class="btn btn-small btn-ghost" id="board-cancel">Abbrechen</button><button class="btn btn-small btn-green">Anheften</button></div>
    </form>
    <div id="board-list" class="board-grid"><p class="hint-small">Lade Pinnwand …</p></div></div>`;
  const form = $("#board-form");
  $("#board-add").onclick = () => { form.hidden = false; form.title.focus(); $("#board-add").hidden = true; };
  $("#board-cancel").onclick = () => { form.hidden = true; form.reset(); $("#board-add").hidden = false; };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get("title") || "").trim();
    if (!title) return;
    let url = String(f.get("url") || "").trim();
    if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
    const id = "e" + now().toString(36) + Math.random().toString(36).slice(2, 5);
    await db.set(`boards/${p.id}/${id}`, {
      title, level: f.get("level"), subject: String(f.get("subject") || "").trim(), url,
      note: String(f.get("note") || "").trim(), by: me?.name || "", uid, created: now(),
    });
    SFX.coin();
    form.reset(); form.hidden = true; $("#board-add").hidden = false;
  };
  boardUnsub && boardUnsub();
  boardUnsub = db.on(`boards/${p.id}`, (entries) => renderBoard(p, entries || {}));
}

function renderBoard(p, entries) {
  const list = $("#board-list");
  if (!list) { boardUnsub && boardUnsub(); boardUnsub = null; return; }
  const items = Object.entries(entries).filter(([, e]) => e && e.title).sort(([, a], [, b]) => (b.created || 0) - (a.created || 0));
  list.innerHTML = items.length ? items.map(([id, e], i) => `
    <div class="note" style="background:${NOTE_COLORS[i % NOTE_COLORS.length]}">
      ${e.uid === uid ? `<button class="note-del" data-del="${id}" title="Eigenen Eintrag löschen">✕</button>` : ""}
      <b>${esc(e.title)}</b>
      <div class="note-meta">${esc(e.level || "")}${e.subject ? " · " + esc(e.subject) : ""}</div>
      ${e.note ? `<p>${esc(e.note)}</p>` : ""}
      ${e.url ? `<a href="${esc(safeUrl(e.url))}" target="_blank" rel="noopener">↗ Öffnen</a>` : ""}
      <div class="note-by">${e.by ? "von " + esc(e.by) : ""}</div>
    </div>`).join("") : `<p class="hint-small">Noch nichts angeheftet. Sei die erste Person!</p>`;
  list.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => db.remove(`boards/${p.id}/${b.dataset.del}`)));
}

function openWardrobe() {
  const sections = ["start", "rare", "epic", "legendary"].map((tier) => {
    const T = TIERS[tier];
    const info = tierInfoFull(tier);
    const ids = Object.keys(AVATARS).filter((id) => AVATARS[id].tier === tier);
    const pct = info.need ? Math.min(100, Math.round((info.have / info.need) * 100)) : 100;
    return `<div class="tier-sec tier-${tier} ${info.ok ? "" : "locked"}">
      <div class="tier-title"><span>${T.icon} ${T.name}</span>${tier === "start" ? "" : info.ok ? '<span class="tier-ok">freigeschaltet</span>' : `<span class="tier-need">🔒 ${esc(info.text)} (${Math.min(info.have, info.need)}/${info.need})</span>`}</div>
      ${tier !== "start" && !info.ok ? `<div class="tier-bar"><div style="width:${pct}%"></div></div>` : ""}
      <div class="avatar-grid">${ids.map((id) => `<button class="avatar-opt ${id === me.avatar ? "sel" : ""}" data-av="${id}" ${info.ok ? "" : "disabled"}>
        <canvas data-live="${id}" width="96" height="96"></canvas><span>${esc(AVATARS[id].name)}</span></button>`).join("")}</div>
    </div>`;
  }).join("");
  openModal(`<h2>👕 Garderobe</h2><p class="hint-small">Spiel weiter, um seltenere Figuren freizuschalten!</p>${sections}
    <div class="row"><button class="btn" data-close>Fertig</button></div>`);
  $("#modal-box").classList.add("wide");
  animateAvatars();
  $("#modal-box").querySelectorAll("[data-av]").forEach((b) => (b.onclick = async () => {
    await db.update(`players/${uid}`, { avatar: b.dataset.av });
    SFX.coin();
    $("#modal-box").querySelectorAll("[data-av]").forEach((x) => x.classList.toggle("sel", x === b));
  }));
}

function showIslandInfo(isl) {
  const posts = content.posts.filter((p) => p.island === isl);
  const done = posts.filter((p) => me?.solved?.[p.id]).length;
  openModal(`${islandTag(isl)}<h2>${esc(content.islands[isl]?.name)}</h2>
    <p>Gelöste Posten: ${done} / ${posts.length}</p>
    <p>${posts.map((p, i) => `${me?.solved?.[p.id] ? "✓" : "□"} ${i + 1}. ${esc(p.title)} (${p.coins})`).join("<br>")}</p>
    <div class="row"><button class="btn" data-close>OK</button></div>`);
}

function showInfo() {
  openModal(`<h2>So geht's</h2>
    <p>🚶 Lauf mit den Pfeiltasten (oder WASD bzw. dem Steuerkreuz) über die Karte. Oder tippe einfach auf eine Stelle bzw. einen Posten – deine Figur läuft hin.</p>
    <p>★ Der Posten <b>Gamification</b> (gelbes Schild) ist <b>Pflicht</b> – den musst du auf jeden Fall lösen.</p>
    <p>📍 Auf den vier Inseln warten die <b>Posten</b>. Stell dich daneben und drück <b>A</b> (Leertaste/Enter) oder tippe die Beschriftung an. Für gelöste Posten gibt's Coins.</p>
    <p>👕 In der <b>Garderobe</b> (Stadt) warten neue Spielfiguren: 🥈 <b>Selten</b> nach allen vier Inseln, 💜 <b>Episch</b> nach ${content.settings.tierEpicPosts ?? 15} gelösten Posten, 🌈 <b>Legendär</b> nach ${content.settings.tierLegendWins ?? 3} gewonnenen Duellen.</p>
    <p>⚔ Triffst du jemanden, stell dich daneben und drück <b>A</b>: <b>Duell</b>! Per Zufall gibt's ein Quiz oder ein kurzes Mini-Game (Schläger-Duell, Weltraum-Abwehr, Schlange oder Block-Stapler). Wer gewinnt, bekommt ${content.settings.duelCoins} Coins.</p>
    <p>🗺️ Mit dem Karten-Knopf siehst du die ganze Welt. Im Ranking siehst du deinen Platz.</p>
    <div class="row"><button class="btn" data-close>Alles klar!</button></div>`);
}

// ============================================================
// Quiz-Duell
// ============================================================
const DUEL_Q = 3, DUEL_SECONDS = 12, INVITE_MS = 25_000;
let duelState = null; // {id, phase, ...}

function isInDuel(id) {
  return Object.values(duels).some((d) => d && (d.a === id || d.b === id) && d.status === "active" && now() - (d.started || 0) < 120_000);
}

async function challenge(otherId) {
  if (duelState) return;
  const other = players[otherId];
  if (!other) return;
  const cd = (content.settings.duelCooldownMin || 0) * 60_000;
  const last = me.duelWith?.[otherId] || 0;
  if (now() - last < cd) {
    const min = Math.ceil((cd - (now() - last)) / 60_000);
    return toast(`Gegen ${other.name} kannst du erst in ${min} Min. wieder antreten.`);
  }
  if (isInDuel(otherId)) return toast(`${other.name} ist gerade in einem Duell.`);
  const pool = content.duelQuestions.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, DUEL_Q);
  const id = "d" + now().toString(36) + Math.random().toString(36).slice(2, 6);
  duelState = { id, phase: "waiting" };
  const chance = Number(content.settings.miniGameChance ?? 50);
  const cfg = content.settings.miniGames || {};
  const kinds = Object.keys(MINI_GAMES).filter((k) => cfg[k]?.enabled !== false);
  const isGame = kinds.length > 0 && Math.random() * 100 < chance;
  const pick = kinds[Math.floor(Math.random() * kinds.length)];
  const extra = isGame
    ? { kind: "game", game: pick, seed: Math.floor(Math.random() * 2 ** 31), duration: Number(cfg[pick]?.duration) || MINI_GAMES[pick].duration }
    : { kind: "quiz" };
  await db.set(`duels/${id}`, { a: uid, b: otherId, aName: me.name, bName: other.name, aAv: me.avatar, bAv: other.avatar, qs: pool, status: "pending", created: now(), ...extra });
  SFX.duel();
  showDuel(`<h2>⚔ Herausforderung</h2>${vsHtml(me.name, me.avatar, other.name, other.avatar)}
    <p>Warte auf ${esc(other.name)} …</p><div class="row"><button class="btn btn-ghost" id="duel-cancel">Abbrechen</button></div>`);
  $("#duel-cancel").onclick = () => { db.update(`duels/${id}`, { status: "cancelled" }); endDuel(); };
  setTimeout(() => {
    const d = duels[id];
    if (duelState?.id === id && d?.status === "pending") {
      db.update(`duels/${id}`, { status: "expired" });
      endDuel();
      toast(`${other.name} hat nicht reagiert.`);
    }
  }, INVITE_MS);
  // alte Duelle aufräumen
  for (const [did, d] of Object.entries(duels)) if (d && now() - (d.created || 0) > 10 * 60_000) db.remove(`duels/${did}`);
}

function vsHtml(n1, a1, n2, a2) {
  return `<div class="vs"><div><img src="${avatarDataURL(a1)}">${esc(n1)}</div><div class="big">VS</div><div><img src="${avatarDataURL(a2)}">${esc(n2)}</div></div>`;
}
function showDuel(html) { $("#duel-box").innerHTML = html; $("#duel").hidden = false; held = null; }
function closeDuel() { $("#duel").hidden = true; }
function endDuel() { duelState = null; closeDuel(); }

function handleDuels() {
  if (!uid) return;
  for (const [id, d] of Object.entries(duels)) {
    if (!d || (d.a !== uid && d.b !== uid)) continue;
    const mine = duelState?.id === id;
    const age = now() - (d.created || 0);

    // Einladung erhalten
    if (d.b === uid && d.status === "pending" && age < INVITE_MS && !duelState) {
      duelState = { id, phase: "invited" };
      SFX.duel();
      showDuel(`<h2>⚔ Duell!</h2>${vsHtml(d.aName, d.aAv, me.name, me.avatar)}
        <p>${esc(d.aName)} fordert dich heraus: ${d.kind === "game"
          ? `<b>Mini-Game «${esc(MINI_GAMES[d.game]?.name)}»</b> (${d.duration || MINI_GAMES[d.game]?.duration} Sekunden). Wer mehr Punkte holt, gewinnt`
          : `<b>Quiz</b> mit ${DUEL_Q} Fragen. Wer mehr richtig hat, gewinnt`} ${content.settings.duelCoins} Coins.</p>
        <div class="row"><button class="btn btn-ghost" id="duel-no">Nein danke</button><button class="btn" id="duel-yes">Annehmen!</button></div>`);
      $("#duel-no").onclick = () => { db.update(`duels/${id}`, { status: "declined" }); endDuel(); };
      $("#duel-yes").onclick = () => db.update(`duels/${id}`, { status: "active", started: now() });
      continue;
    }
    if (!mine) continue;

    if (["declined", "cancelled", "expired"].includes(d.status) && duelState.phase !== "result") {
      if (d.status === "declined" && d.a === uid) toast(`${d.bName} hat abgelehnt.`);
      if (d.status === "cancelled" && d.b === uid) toast(`${d.aName} hat das Duell abgebrochen.`);
      endDuel();
      continue;
    }
    if (d.status === "active" && (duelState.phase === "waiting" || duelState.phase === "invited")) {
      const other = d.a === uid ? d.b : d.a;
      db.update(`players/${uid}`, { [`duelWith/${other}`]: now() });
      startQuiz(id, d);
      continue;
    }
    if (d.status === "active" && duelState.phase === "done") checkResult(id, d);
  }
}

function startQuiz(id, d) {
  duelState = { id, phase: "quiz", q: 0, answers: {} };
  let n = 3;
  const tick = () => {
    if (duelState?.id !== id) return;
    const g = d.kind === "game" ? MINI_GAMES[d.game] : null;
    if (n > 0) {
      showDuel(`<h2>⚔ ${g ? "Mini-Game: " + esc(g.name) : "Quiz-Duell"}</h2>${g ? `<p>${esc(g.help)}</p>` : ""}<p class="result-big">${n}</p>`);
      n--; setTimeout(tick, g ? 1300 : 700);
    }
    else if (g) playGame(id, d);
    else askQuestion(id, d);
  };
  tick();
}

// ---------- Mini-Game im Duell ----------
async function playGame(id, d) {
  const st = duelState;
  if (!st || st.id !== id) return;
  st.phase = "game";
  const g = MINI_GAMES[d.game];
  const other = d.a === uid ? d.b : d.a;
  const oName = d.a === uid ? d.bName : d.aName;
  showDuel(`<div class="mg-head"><h2>${esc(g.name)}</h2><div class="mg-vs">Du <b id="mg-me">0</b> : <b id="mg-them">0</b> ${esc(oName)}</div></div><div id="mg-host"></div>`);
  let lastSend = 0, pending = null;
  const send = (sc) => {
    $("#mg-me") && ($("#mg-me").textContent = sc);
    pending = sc;
    if (now() - lastSend > 500) { lastSend = now(); db.update(`duels/${id}/live`, { [uid]: sc }); pending = null; }
  };
  const iv = setInterval(() => {
    if (pending !== null && now() - lastSend > 500) { lastSend = now(); db.update(`duels/${id}/live`, { [uid]: pending }); pending = null; }
    const t = duels[id]?.live?.[other];
    if ($("#mg-them") && t !== undefined) $("#mg-them").textContent = t;
  }, 250);
  const score = await runMiniGame(d.game, $("#mg-host"), d.seed || 1, { onScore: send, duration: d.duration });
  clearInterval(iv);
  if (duelState?.id !== id) return;
  st.myScore = score; // eigene Punktzahl lokal merken (nicht von Live-Daten abhängig)
  await db.update(`duels/${id}`, { [`scores/${uid}`]: score, [`live/${uid}`]: score });
  st.phase = "done";
  setTimeout(() => {
    if (duelState?.id !== id || duelState.phase !== "done") return;
    showDuel(`<h2>${esc(g.name)}</h2><p>Du hast <b>${score} Punkte</b>. Warte auf ${esc(oName)} …</p>`);
    checkResult(id, duels[id] || d);
  }, 1200);
  setTimeout(() => { if (duelState?.id === id && duelState.phase === "done") checkResult(id, duels[id] || d, true); }, 45_000);
}

function askQuestion(id, d) {
  const st = duelState;
  if (!st || st.id !== id) return;
  if (st.q >= DUEL_Q || st.q >= d.qs.length) {
    st.phase = "done";
    st.doneAt = now();
    showDuel(`<h2>⚔ Duell</h2><p>Warte auf das Ergebnis …</p>`);
    checkResult(id, duels[id] || d);
    setTimeout(() => { if (duelState?.id === id && duelState.phase === "done") checkResult(id, duels[id] || d, true); }, 45_000);
    return;
  }
  const qi = d.qs[st.q];
  const Q = content.duelQuestions[qi] || { q: "?", options: ["?"], answer: 0 };
  const opts = Q.options.map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5);
  const t0 = now();
  showDuel(`<h2>Frage ${st.q + 1}/${DUEL_Q}</h2><div class="timer"><div id="tbar" style="width:100%"></div></div>
    <p class="q">${esc(Q.q)}</p><div class="options">${opts.map(({ o, i }) => `<button class="btn btn-blue" data-o="${i}">${esc(o)}</button>`).join("")}</div>`);
  let answered = false;
  const answer = (c) => {
    if (answered || duelState?.id !== id) return;
    answered = true;
    clearInterval(iv);
    const t = Math.min(now() - t0, DUEL_SECONDS * 1000);
    const ok = c === Number(Q.answer);
    ok ? SFX.coin() : SFX.wrong();
    st.answers[st.q] = { c, t };
    db.update(`duels/${id}/answers/${uid}`, { [st.q]: { c, t } });
    st.q++;
    setTimeout(() => askQuestion(id, d), 350);
  };
  $("#duel-box").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => answer(Number(b.dataset.o))));
  const iv = setInterval(() => {
    const left = 1 - (now() - t0) / (DUEL_SECONDS * 1000);
    const bar = $("#tbar");
    if (bar) bar.style.width = Math.max(0, left * 100) + "%";
    if (left <= 0) answer(-1);
  }, 100);
}

function factsHtml(d) {
  const items = (d.qs || []).slice(0, DUEL_Q).map((qi) => content.duelQuestions[qi]).filter((q) => q && q.fact);
  if (!items.length) return "";
  return `<div class="facts"><b>💡 Wusstest du?</b>${items.map((q) => `<p>${esc(q.fact)}</p>`).join("")}</div>`;
}

function scoreOf(d, who) {
  // eigene Antworten aus dem lokalen Speicher (zuverlässiger als die Live-Daten)
  const ans = who === uid && duelState?.answers && Object.keys(duelState.answers).length ? duelState.answers : d.answers?.[who] || {};
  let correct = 0, time = 0, count = 0;
  for (let i = 0; i < DUEL_Q; i++) {
    const a = ans[i];
    const Q = content.duelQuestions[d.qs[i]];
    if (a) { count++; time += a.t; if (Q && a.c === Number(Q.answer)) correct++; }
    else time += DUEL_SECONDS * 1000;
  }
  return { correct, time, count };
}

async function checkResult(id, d, force = false) {
  if (!d || duelState?.id !== id || duelState.phase !== "done") return;
  const other = d.a === uid ? d.b : d.a;
  const isGame = d.kind === "game";
  const mine = scoreOf(d, uid), theirs = scoreOf(d, other);
  const need = Math.min(DUEL_Q, d.qs.length);
  const myPts = Number(duelState.myScore ?? d.scores?.[uid] ?? 0), theirPts = d.scores?.[other];
  if (!force && (isGame ? theirPts === undefined : theirs.count < need)) return;
  duelState.phase = "result";
  let result = "draw";
  if (isGame) {
    const tp = Number(theirPts ?? d.live?.[other] ?? 0);
    if (myPts !== tp) result = myPts > tp ? "win" : "lose";
  } else if (mine.correct !== theirs.correct) result = mine.correct > theirs.correct ? "win" : "lose";
  else if (mine.correct > 0 && Math.abs(mine.time - theirs.time) > 50) result = mine.time < theirs.time ? "win" : "lose";

  const coins = Number(content.settings.duelCoins) || 0;
  if (result === "win" && !d.paid?.[uid]) {
    await db.update(`duels/${id}`, { [`paid/${uid}`]: true });
    await db.inc(`players/${uid}/coins`, coins);
    await db.inc(`players/${uid}/duelWins`, 1);
  }
  result === "win" ? SFX.win() : result === "lose" ? SFX.lose() : SFX.open();
  const oName = d.a === uid ? d.bName : d.aName;
  const head = result === "win" ? "🏆 Gewonnen!" : result === "lose" ? "Verloren …" : "Unentschieden";
  showDuel(`<h2>${head}</h2>
    ${isGame
      ? `<p>${esc(MINI_GAMES[d.game]?.name)}<br>Du: <b>${myPts} Punkte</b><br>${esc(oName)}: <b>${Number(theirPts ?? d.live?.[other] ?? 0)} Punkte</b>${theirPts === undefined ? " – nicht fertig gespielt" : ""}</p>`
      : `<p>Du: ${mine.correct}/${need} richtig (${(mine.time / 1000).toFixed(1)} s)<br>${esc(oName)}: ${theirs.correct}/${need} richtig (${(theirs.time / 1000).toFixed(1)} s)${theirs.count < need ? " – nicht fertig gespielt" : ""}</p>`}
    ${result === "win" ? `<p class="result-big reward">+${coins} Coins</p>` : result === "lose" ? "<p>Nächstes Mal klappt's!</p>" : "<p>Keine Coins diesmal.</p>"}
    ${isGame ? "" : factsHtml(d)}
    <div class="row"><button class="btn" id="duel-close">Weiter</button></div>`);
  $("#duel-close").onclick = endDuel;
}
