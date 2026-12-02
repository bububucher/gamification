import { openDB } from "./db.js?v=1796196950";
import { mergeContent, ISLAND_IDS } from "./content.js?v=1796196950";
import { buildWorld, renderWorld, drawNode, walkable, T, TILE, W, H, ISLANDS, SLOTS } from "./world.js?v=1796196950";

// Fehler sichtbar machen statt still abzubrechen
window.addEventListener("error", (e) => showFatal(e.message));
window.addEventListener("unhandledrejection", (e) => showFatal(e.reason?.message || String(e.reason)));
function showFatal(msg) {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;background:#d82800;color:#fff;padding:10px;font:10px monospace;z-index:99";
  d.textContent = "Fehler: " + msg;
  document.body.appendChild(d);
}
import { avatarCanvas, avatarDataURL, AVATARS, STARTER_AVATARS, UNLOCK_AVATARS, ISLAND_COLORS, SFX, setMuted, NES } from "./sprites.js?v=1796196950";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const now = () => Date.now();
const ONLINE_MS = 90_000;
const UID_KEY = "gami-uid";

let db, content, world, worldImgs;
let uid = null;
let idStore = localStorage; // im Demo-Modus: pro Tab (sessionStorage), damit 2 Tabs = 2 Spieler:innen
let me = null;            // eigener Datensatz aus der DB
let joined = false;
let players = {};
let duels = {};
const nodePost = {};      // "x,y" -> post
const nodeLabel = {};     // "x,y" -> "1".."8"
const pos = { x: 0, y: 0, px: 0, py: 0, tx: 0, ty: 0, moving: false, dir: 1, step: 0 };
const others = {};        // uid -> {px,py}
let held = null;          // gehaltene Richtung
let lastRegion = null;
let wrongLock = {};       // postId -> timestamp

// Speicher, der auch bei blockiertem Browser-Speicher funktioniert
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
  try { await Promise.race([document.fonts.load("8px 'Press Start 2P'"), new Promise((r) => setTimeout(r, 1500))]); } catch {}

  db.on("content", (c) => {
    content = mergeContent(c);
    $("#start-title").textContent = content.settings.title;
    $("#start-sub").textContent = content.settings.subtitle || "";
    document.title = content.settings.title + " – Gamification";
    mapPosts();
    if (joined) updateHud();
  });
  content = mergeContent(await db.get("content"));
  mapPosts();
  $("#start-title").textContent = content.settings.title;
  $("#start-sub").textContent = content.settings.subtitle || "";

  db.on("players", (p) => {
    players = p || {};
    if (joined) { renderRanking(); updateHud(); }
  });
  db.on("duels", (d) => { duels = d || {}; if (joined) handleDuels(); });

  if (uid && (await db.get(`players/${uid}`))) enterGame();
  else showStart();
}

let worldSig = "";
function mapPosts() {
  // Welt passend zur Anzahl Posten pro Insel (neu) aufbauen
  const counts = {};
  for (const isl of ISLAND_IDS) counts[isl] = Math.min(SLOTS.length, content.posts.filter((p) => p.island === isl).length);
  const sig = JSON.stringify(counts);
  if (sig !== worldSig) {
    worldSig = sig;
    world = buildWorld(counts);
    worldImgs = [renderWorld(world, 0), renderWorld(world, 1)];
    if (joined && !walkable(world, pos.x, pos.y)) {
      pos.x = pos.tx = world.start.x; pos.y = pos.ty = world.start.y;
      pos.px = pos.x * TILE; pos.py = pos.y * TILE; pos.moving = false;
    }
  }
  for (const k of Object.keys(nodePost)) { delete nodePost[k]; delete nodeLabel[k]; }
  for (const isl of ISLAND_IDS) {
    const list = content.posts.filter((p) => p.island === isl).slice(0, SLOTS.length);
    const I = ISLANDS[isl];
    list.forEach((p, i) => {
      const [dx, dy] = SLOTS[i];
      const key = `${I.cx + dx},${I.cy + dy}`;
      nodePost[key] = p;
      nodeLabel[key] = wrapTitle(p.title);
    });
  }
}

function wrapTitle(t, max = 15) {
  // lange Wörter an Bindestrichen bzw. hart umbrechen
  const words = String(t || "").split(/\s+/).flatMap((w) => {
    if (w.length <= max) return [w];
    const parts = w.split(/(?<=-)/);
    const out = [];
    for (const part of parts) for (let i = 0; i < part.length; i += max) out.push(part.slice(i, i + max));
    return out;
  });
  const lines = [""];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if (!cur) lines[lines.length - 1] = w;
    else if ((cur + " " + w).length <= max) lines[lines.length - 1] = cur + " " + w;
    else lines.push(w);
  }
  if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].slice(0, max - 1) + "…"; }
  return lines.map((l) => (l.length > max ? l.slice(0, max - 1) + "…" : l));
}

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
    b.className = "avatar-opt" + (id === chosen ? " sel" : "");
    b.innerHTML = `<img src="${avatarDataURL(id)}" alt=""><span>${esc(AVATARS[id].name)}</span>`;
    b.onclick = () => { chosen = id; grid.querySelectorAll(".avatar-opt").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); };
    grid.appendChild(b);
  }
  const go = async () => {
    const name = $("#name-input").value.trim().replace(/\s+/g, " ");
    if (name.length < 2) { $("#start-error").textContent = "Bitte mindestens 2 Zeichen eingeben."; return; }
    const taken = Object.values(players).some((p) => p.name?.toLowerCase() === name.toLowerCase());
    if (taken) { $("#start-error").textContent = "Dieser Name ist schon vergeben."; return; }
    $("#start-btn").disabled = true;
    uid = "p" + now().toString(36) + Math.random().toString(36).slice(2, 7);
    idStore.setItem(UID_KEY, uid);
    await db.set(`players/${uid}`, {
      name, avatar: chosen, coins: 0, x: world.start.x, y: world.start.y, dir: 1,
      created: now(), lastSeen: now(),
    });
    $("#start-btn").disabled = false;
    enterGame();
  };
  $("#start-btn").onclick = go;
  $("#name-input").onkeydown = (e) => { if (e.key === "Enter") go(); };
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
  unlockShown = false;
  unsubMe && unsubMe();
  unsubMe = db.on(`players/${uid}`, (rec) => {
    if (!rec) {
      if (joined) kicked();
      return;
    }
    const prevCoins = me?.coins;
    me = rec;
    if (first) {
      first = false;
      joined = true;
      pos.x = pos.tx = rec.x ?? world.start.x;
      pos.y = pos.ty = rec.y ?? world.start.y;
      if (!walkable(world, pos.x, pos.y)) { pos.x = pos.tx = world.start.x; pos.y = pos.ty = world.start.y; }
      pos.px = pos.x * TILE; pos.py = pos.y * TILE;
      lastRegion = world.region[pos.y][pos.x];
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
// Eingabe
// ============================================================
const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
let inputReady = false;
function setupInput() {
  if (inputReady) return;
  inputReady = true;
  const heldKeys = [];
  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) return;
    const d = KEYMAP[e.key];
    if (d) {
      e.preventDefault();
      if (!heldKeys.includes(d)) heldKeys.push(d);
      held = heldKeys[heldKeys.length - 1];
    } else if (e.key === " " || e.key === "Enter") {
      if (modalOpen()) return;
      e.preventDefault();
      action();
    } else if (e.key === "Escape") {
      if (!$("#modal").hidden) closeModal();
    }
  });
  window.addEventListener("keyup", (e) => {
    const d = KEYMAP[e.key];
    if (!d) return;
    const i = heldKeys.indexOf(d);
    if (i >= 0) heldKeys.splice(i, 1);
    held = heldKeys[heldKeys.length - 1] || null;
  });
  window.addEventListener("blur", () => { heldKeys.length = 0; held = null; });

  document.querySelectorAll(".dpad button").forEach((b) => {
    const down = (e) => { e.preventDefault(); held = b.dataset.dir; b.classList.add("held"); };
    const up = (e) => { e.preventDefault(); if (held === b.dataset.dir) held = null; b.classList.remove("held"); };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("pointercancel", up);
  });
  $("#btn-a").addEventListener("pointerdown", (e) => { e.preventDefault(); if (!modalOpen()) action(); });

  $("#btn-avatar").onclick = openWardrobe;
  $("#btn-sound").onclick = () => {
    const m = $("#btn-sound").classList.toggle("off");
    setMuted(m);
    $("#btn-sound").textContent = m ? "×" : "♪";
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
let VW = 20, VH = 15;
const S = 2; // interne Auflösung x2, damit Schrift (Namen, Posten-Titel) lesbar bleibt
function resize() {
  const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 700;
  VW = portrait ? 15 : 20;
  VH = portrait ? 15 : 14;
  cv.width = VW * TILE * S;
  cv.height = VH * TILE * S;
  g.imageSmoothingEnabled = false;
}

// ============================================================
// Spielschleife
// ============================================================
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const SPEED = 2; // Pixel pro Frame
let frameNo = 0;

function loop() {
  frameNo++;
  if (joined) { update(); draw(); }
  requestAnimationFrame(loop);
}

function update() {
  if (!pos.moving && held && !modalOpen()) {
    const [dx, dy] = DIRS[held];
    if (dx) pos.dir = dx;
    const nx = pos.x + dx, ny = pos.y + dy;
    if (walkable(world, nx, ny)) {
      pos.tx = nx; pos.ty = ny; pos.moving = true;
    } else if (frameNo % 20 === 0) SFX.bump();
  }
  if (pos.moving) {
    const gx = pos.tx * TILE, gy = pos.ty * TILE;
    pos.px += Math.sign(gx - pos.px) * SPEED;
    pos.py += Math.sign(gy - pos.py) * SPEED;
    pos.step++;
    if (pos.px === gx && pos.py === gy) {
      pos.moving = false;
      pos.x = pos.tx; pos.y = pos.ty;
      arrived();
    }
  }
  // andere Spieler:innen sanft nachziehen
  for (const [id, p] of Object.entries(players)) {
    if (id === uid) continue;
    const o = others[id] || (others[id] = { px: (p.x ?? 0) * TILE, py: (p.y ?? 0) * TILE, step: 0 });
    const gx = (p.x ?? 0) * TILE, gy = (p.y ?? 0) * TILE;
    if (Math.abs(gx - o.px) > TILE * 3 || Math.abs(gy - o.py) > TILE * 3) { o.px = gx; o.py = gy; }
    if (o.px !== gx || o.py !== gy) {
      o.px += Math.sign(gx - o.px) * SPEED; o.py += Math.sign(gy - o.py) * SPEED; o.step++;
    }
  }
}

function arrived() {
  db.update(`players/${uid}`, { x: pos.x, y: pos.y, dir: pos.dir, lastSeen: now() });
  const reg = world.region[pos.y][pos.x];
  if (reg && reg !== lastRegion) {
    lastRegion = reg;
    const name = reg === "hub" ? "Hafen" : content.islands[reg]?.name || reg;
    showBanner(name, ISLAND_COLORS[reg].main);
  }
  updateHint();
}

let bannerTimer;
function showBanner(text, color) {
  const b = $("#island-banner");
  b.textContent = text;
  b.style.borderColor = color;
  b.style.color = color === ISLAND_COLORS.hub.main ? "#fcfcfc" : color;
  b.hidden = false;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => (b.hidden = true), 2200);
}

function onlineOthers() {
  const t = now();
  return Object.entries(players).filter(([id, p]) => id !== uid && t - (p.lastSeen || 0) < ONLINE_MS);
}

function draw() {
  const camX = clamp(pos.px + 8 - (VW * TILE) / 2, 0, W * TILE - VW * TILE);
  const camY = clamp(pos.py + 8 - (VH * TILE) / 2, 0, H * TILE - VH * TILE);
  const cx = Math.round(camX), cy = Math.round(camY);
  g.setTransform(S, 0, 0, S, 0, 0);
  g.imageSmoothingEnabled = false;
  const img = worldImgs[Math.floor(frameNo / 40) % 2];
  g.drawImage(img, cx, cy, VW * TILE, VH * TILE, 0, 0, VW * TILE, VH * TILE);

  // Posten-Felder
  for (const [key, nd] of Object.entries(world.nodes)) {
    const [x, y] = key.split(",").map(Number);
    const X = x * TILE - cx, Y = y * TILE - cy;
    if (X < -16 || Y < -16 || X > VW * TILE || Y > VH * TILE) continue;
    const post = nodePost[key];
    if (!post) continue;
    drawNode(g, X, Y, me?.solved?.[post.id] ? "solved" : "open", ISLAND_COLORS[nd.island].main);
  }

  // Figuren (nach y sortiert)
  const sprites = [];
  for (const [id, p] of onlineOthers()) {
    const o = others[id];
    if (!o) continue;
    sprites.push({ px: o.px, py: o.py, avatar: p.avatar, dir: p.dir || 1, step: o.step, name: p.name, me: false, inDuel: isInDuel(id) });
  }
  sprites.push({ px: pos.px, py: pos.py, avatar: me?.avatar, dir: pos.dir, step: pos.step, name: me?.name, me: true });
  sprites.sort((a, b) => a.py - b.py || (a.me ? 1 : -1));
  for (const s of sprites) {
    const X = Math.round(s.px - cx), Y = Math.round(s.py - cy);
    if (X < -32 || Y < -32 || X > VW * TILE + 16 || Y > VH * TILE + 16) continue;
    const bob = Math.floor(s.step / 8) % 2;
    const sp = avatarCanvas(s.avatar, Math.floor(frameNo / 16) % 2 || bob);
    // Schatten
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(X + 4, Y + 14, 8, 2);
    g.save();
    if (s.dir < 0) { g.translate(X + 16, Y - 3); g.scale(-1, 1); g.drawImage(sp, 0, 0); }
    else g.drawImage(sp, X, Y - 3);
    g.restore();
    if (s.inDuel) { g.fillStyle = NES.red; g.font = "8px 'Press Start 2P'"; g.textAlign = "center"; g.fillText("⚔", X + 8, Y - 14); }
  }
  // Texte in voller Auflösung
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = "8px 'Press Start 2P', monospace";
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  const label = (lines, X, Y, color) => {
    lines.forEach((ln, i) => {
      const w = Math.ceil(g.measureText(ln).width) + 6;
      g.fillStyle = "rgba(0,0,0,.78)"; g.fillRect(Math.round(X - w / 2), Y - 9 + i * 11, w, 11);
      g.fillStyle = color; g.fillText(ln, X, Y + i * 11);
    });
  };
  // Posten-Titel unter den Feldern
  for (const [key, lines] of Object.entries(nodeLabel)) {
    const [x, y] = key.split(",").map(Number);
    const X = (x * TILE - cx + 8) * S, Y = (y * TILE - cy + 16) * S + 10;
    if (X < -150 || Y < -30 || X > cv.width + 150 || Y > cv.height + 30) continue;
    const solved = me?.solved?.[nodePost[key].id];
    label(solved ? ["✓ " + lines[0], ...lines.slice(1)] : lines, X, Y, solved ? NES.lgreen : NES.white);
  }
  // Namen über den Figuren
  for (const s of sprites) {
    const X = (Math.round(s.px - cx) + 8) * S, Y = (Math.round(s.py - cy) - 4) * S;
    label([(s.name || "").slice(0, 12)], X, Y, s.me ? NES.yellow : NES.white);
  }
  if (frameNo % 15 === 0) updateHint();
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ============================================================
// Kontext-Aktion (Taste A)
// ============================================================
function currentAction() {
  if (!me || pos.moving) return null;
  const key = `${pos.x},${pos.y}`;
  const t = world.tiles[pos.y][pos.x];
  if (t === T.NODE && nodePost[key]) {
    const p = nodePost[key];
    return { label: `Posten «${p.title}» öffnen`, run: () => openPost(p) };
  }
  if (t === T.SHOP) return { label: "Garderobe betreten", run: openWardrobe };
  if (t === T.FLAG) {
    const isl = world.region[pos.y][pos.x];
    return { label: `Inselfahne: ${content.islands[isl]?.name}`, run: () => showIslandInfo(isl) };
  }
  if (world.tiles[pos.y - 1]?.[pos.x] === T.HOUSE) return { label: "Spielregeln lesen", run: showInfo };
  // Mitspielende in der Nähe?
  for (const [id, p] of onlineOthers()) {
    if (Math.abs((p.x ?? -9) - pos.x) <= 1 && Math.abs((p.y ?? -9) - pos.y) <= 1) {
      return { label: `⚔ Quiz-Duell gegen ${p.name} starten`, run: () => challenge(id) };
    }
  }
  return null;
}

let lastHint = "";
function updateHint() {
  const a = currentAction();
  const reg = world.region[pos.y]?.[pos.x];
  let text;
  if (a) text = `▶ A: ${a.label}`;
  else if (reg && reg !== "hub") text = `${content.islands[reg]?.name || ""} – such die orangen Posten-Felder ★`;
  else text = "Hafen – geh über die Brücken zu den vier Inseln.";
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

  if (isUnlocked() && !me.unlocked && !unlockShown) {
    unlockShown = true;
    db.update(`players/${uid}`, { unlocked: true });
    if (modalOpen()) pendingUnlock = true;
    else showUnlock();
  }
}

let unlockShown = false, pendingUnlock = false;
function showUnlock() {
  pendingUnlock = false;
  SFX.unlock();
  openModal(`
      <h2>★ GARDEROBE OFFEN! ★</h2>
      <p>Du hast alle vier Inseln besucht. Jetzt darfst du dir einen neuen Avatar aussuchen – Schluss mit dem Klecks!</p>
      <div class="row"><button class="btn btn-ghost" data-close>Später</button><button class="btn" id="go-wardrobe">Zur Garderobe</button></div>`);
  $("#go-wardrobe").onclick = openWardrobe;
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
  el.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400, easing: "steps(4)" });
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
  $("#modal-box").innerHTML = html;
  $("#modal").hidden = false;
  $("#modal-box").querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeModal));
  const f = $("#modal-box").querySelector("input, button:not([data-close])");
  f && setTimeout(() => f.focus(), 30);
}
function closeModal() {
  $("#modal").hidden = true;
  held = null;
  if (pendingUnlock && joined) setTimeout(showUnlock, 200);
}
$("#modal").addEventListener("pointerdown", (e) => { if (e.target.id === "modal") closeModal(); });

function islandTag(isl) {
  const c = ISLAND_COLORS[isl];
  return `<span class="tag" style="background:${c.main};${isl === "yellow" || isl === "blue" ? "" : "color:#fcfcfc"}">${esc(content.islands[isl]?.name || c.label)}</span>`;
}

function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : "#"; }
function linksHtml(p) {
  const links = (p.links || []).filter((l) => l && l.url);
  if (!links.length) return "";
  return `<div class="post-links">${links.map((l) => {
    const yt = String(l.url).match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)|youtu\.be\/([\w-]+)|youtube\.com\/watch\?v=([\w-]+)/);
    if (yt) {
      const id = yt[1] || yt[2] || yt[3];
      return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(l.label)}" allowfullscreen allow="encrypted-media; picture-in-picture"></iframe></div>`;
    }
    return `<a class="btn btn-small btn-ghost link-btn" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">↗ ${esc(l.label || l.url)}</a>`;
  }).join("")}</div>`;
}

function openPost(p) {
  const solved = me?.solved?.[p.id];
  let body = `${islandTag(p.island)}<h2>${esc(p.title)}</h2><p>${esc(p.text || "").replace(/\n/g, "<br>")}</p>${linksHtml(p)}`;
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
  openModal(`${islandTag(p.island)}<h2>★ GESCHAFFT! ★</h2><p class="result-big reward">+${p.coins} COINS</p><div class="row"><button class="btn" data-close>Weiter</button></div>`);
}

function openWardrobe() {
  const unlocked = isUnlocked();
  const ids = [...STARTER_AVATARS, ...UNLOCK_AVATARS];
  openModal(`<h2>GARDEROBE</h2>
    <p>${unlocked ? "Such dir einen Avatar aus!" : "Die schönen Avatare gibt es erst, wenn du auf allen vier Inseln mindestens einen Posten gelöst hast."}</p>
    <div class="avatar-grid">${ids.map((id) => {
      const lock = !AVATARS[id].starter && !unlocked;
      return `<button class="avatar-opt ${id === me.avatar ? "sel" : ""} ${lock ? "locked" : ""}" data-av="${id}" ${lock ? "disabled" : ""}>
        <img src="${avatarDataURL(id)}" alt=""><span>${lock ? "🔒 " : ""}${esc(AVATARS[id].name)}</span></button>`;
    }).join("")}</div>
    <div class="row"><button class="btn" data-close>Fertig</button></div>`);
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
  openModal(`<h2>SO GEHT'S</h2>
    <p>▶ Lauf mit den Pfeiltasten (oder WASD bzw. dem Steuerkreuz) über die Welt.</p>
    <p>▶ Auf den vier Inseln warten orange <b>Posten-Felder</b>. Stell dich drauf und drück <b>A</b> (Leertaste/Enter), um sie zu lösen. Dafür gibt's Coins.</p>
    <p>▶ Hast du auf <b>allen vier Inseln</b> einen Posten gelöst, öffnet sich im Hafen die <b>Garderobe</b> (lila Haus) mit neuen Avataren.</p>
    <p>▶ Triffst du jemanden, stell dich daneben und drück <b>A</b>: ⚔ <b>Quiz-Duell</b>! Wer mehr richtig hat (bei Gleichstand: wer schneller ist), gewinnt ${content.settings.duelCoins} Coins.</p>
    <p>▶ Im Ranking siehst du deinen Platz.</p>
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
  await db.set(`duels/${id}`, { a: uid, b: otherId, aName: me.name, bName: other.name, aAv: me.avatar, bAv: other.avatar, qs: pool, status: "pending", created: now() });
  SFX.duel();
  showDuel(`<h2>⚔ HERAUSFORDERUNG</h2>${vsHtml(me.name, me.avatar, other.name, other.avatar)}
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
      showDuel(`<h2>⚔ DUELL!</h2>${vsHtml(d.aName, d.aAv, me.name, me.avatar)}
        <p>${esc(d.aName)} fordert dich zu einem Quiz-Duell heraus. ${DUEL_Q} Fragen, wer mehr richtig hat, gewinnt ${content.settings.duelCoins} Coins.</p>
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
    if (n > 0) { showDuel(`<h2>⚔ DUELL</h2><p class="result-big">${n}</p>`); n--; setTimeout(tick, 700); }
    else askQuestion(id, d);
  };
  tick();
}

function askQuestion(id, d) {
  const st = duelState;
  if (!st || st.id !== id) return;
  if (st.q >= DUEL_Q || st.q >= d.qs.length) {
    st.phase = "done";
    st.doneAt = now();
    showDuel(`<h2>⚔ DUELL</h2><p>Warte auf das Ergebnis …</p>`);
    checkResult(id, duels[id] || d);
    setTimeout(() => { if (duelState?.id === id && duelState.phase === "done") checkResult(id, duels[id] || d, true); }, 45_000);
    return;
  }
  const qi = d.qs[st.q];
  const Q = content.duelQuestions[qi] || { q: "?", options: ["?"], answer: 0 };
  const opts = Q.options.map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5);
  const t0 = now();
  showDuel(`<h2>FRAGE ${st.q + 1}/${DUEL_Q}</h2><div class="timer"><div id="tbar" style="width:100%"></div></div>
    <p class="q">${esc(Q.q)}</p><div class="options">${opts.map(({ o, i }) => `<button class="btn btn-blue" data-o="${i}">${esc(o)}</button>`).join("")}</div>`);
  let answered = false;
  const answer = (c) => {
    if (answered || duelState?.id !== id) return;
    answered = true;
    clearInterval(iv);
    const t = Math.min(now() - t0, DUEL_SECONDS * 1000);
    const ok = c === Number(Q.answer);
    ok ? SFX.coin() : SFX.wrong();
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

function scoreOf(d, who) {
  const ans = d.answers?.[who] || {};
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
  const mine = scoreOf(d, uid), theirs = scoreOf(d, other);
  const need = Math.min(DUEL_Q, d.qs.length);
  if (!force && theirs.count < need) return;
  duelState.phase = "result";
  let result = "draw";
  if (mine.correct !== theirs.correct) result = mine.correct > theirs.correct ? "win" : "lose";
  else if (mine.correct > 0 && Math.abs(mine.time - theirs.time) > 50) result = mine.time < theirs.time ? "win" : "lose";

  const coins = Number(content.settings.duelCoins) || 0;
  if (result === "win" && !d.paid?.[uid]) {
    await db.update(`duels/${id}`, { [`paid/${uid}`]: true });
    await db.inc(`players/${uid}/coins`, coins);
  }
  result === "win" ? SFX.win() : result === "lose" ? SFX.lose() : SFX.open();
  const oName = d.a === uid ? d.bName : d.aName;
  const head = result === "win" ? "★ GEWONNEN! ★" : result === "lose" ? "VERLOREN …" : "UNENTSCHIEDEN";
  showDuel(`<h2>${head}</h2>
    <p>Du: ${mine.correct}/${need} richtig (${(mine.time / 1000).toFixed(1)} s)<br>${esc(oName)}: ${theirs.correct}/${need} richtig (${(theirs.time / 1000).toFixed(1)} s)${theirs.count < need ? " – nicht fertig gespielt" : ""}</p>
    ${result === "win" ? `<p class="result-big reward">+${coins} COINS</p>` : result === "lose" ? "<p>Nächstes Mal klappt's!</p>" : "<p>Keine Coins diesmal.</p>"}
    <div class="row"><button class="btn" id="duel-close">Weiter</button></div>`);
  $("#duel-close").onclick = endDuel;
}
