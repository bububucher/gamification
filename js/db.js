// Kleine Datenbank-Schicht mit zwei Varianten:
//  - Firebase Realtime Database (echtes Multiplayer)
//  - Lokaler Demo-Modus (localStorage + Sync zwischen Tabs)
// Beide bieten dieselben Funktionen: get, set, update, remove, inc, on
import { FIREBASE_CONFIG, GAME_ID } from "./config.js?v=1796141822";

const split = (p) => p.split("/").filter(Boolean);
const clone = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));

function readAt(tree, path) {
  let n = tree;
  for (const k of split(path)) {
    if (n == null || typeof n !== "object") return null;
    n = n[k];
  }
  return n === undefined ? null : n;
}
function writeAt(tree, path, val) {
  const keys = split(path);
  let n = tree;
  for (let i = 0; i < keys.length - 1; i++) {
    if (n[keys[i]] == null || typeof n[keys[i]] !== "object") n[keys[i]] = {};
    n = n[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (val === null || val === undefined) delete n[last];
  else n[last] = clone(val);
}

function localDB() {
  const KEY = "gami-db-" + GAME_ID;
  const chan = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null;
  let tree = {};
  const load = () => {
    try { tree = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { tree = {}; }
  };
  load();
  const listeners = new Set();
  const fire = () => {
    for (const l of listeners) {
      const v = readAt(tree, l.path);
      const s = JSON.stringify(v);
      if (s !== l.last) { l.last = s; l.cb(clone(v)); }
    }
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch {}
    chan && chan.postMessage("changed");
    fire();
  };
  const external = () => { load(); fire(); };
  chan && (chan.onmessage = external);
  window.addEventListener("storage", (e) => e.key === KEY && external());

  return {
    mode: "demo",
    async get(p) { load(); return clone(readAt(tree, p)); },
    async set(p, v) { load(); writeAt(tree, p, v); save(); },
    async update(p, obj) {
      load();
      for (const [k, v] of Object.entries(obj)) writeAt(tree, p + "/" + k, v);
      save();
    },
    async remove(p) { load(); writeAt(tree, p, null); save(); },
    async inc(p, n) { load(); writeAt(tree, p, (Number(readAt(tree, p)) || 0) + n); save(); },
    on(p, cb) {
      const l = { path: p, cb, last: undefined };
      listeners.add(l);
      const v = readAt(tree, p);
      l.last = JSON.stringify(v);
      setTimeout(() => cb(clone(v)), 0);
      return () => listeners.delete(l);
    },
  };
}

async function firebaseDB(cfg) {
  const V = "10.12.2";
  const appMod = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const d = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-database.js`);
  const app = appMod.initializeApp(cfg);
  const db = d.getDatabase(app);
  const r = (p) => d.ref(db, p);
  return {
    mode: "firebase",
    async get(p) { const s = await d.get(r(p)); return s.exists() ? s.val() : null; },
    set: (p, v) => d.set(r(p), v),
    update: (p, obj) => d.update(r(p), obj),
    remove: (p) => d.remove(r(p)),
    inc: (p, n) => d.set(r(p), d.increment(n)),
    on(p, cb) { return d.onValue(r(p), (s) => cb(s.exists() ? s.val() : null)); },
  };
}

// Alle Pfade werden automatisch unter games/<GAME_ID>/ abgelegt.
export async function openDB() {
  const base = FIREBASE_CONFIG ? await firebaseDB(FIREBASE_CONFIG) : localDB();
  const P = (p) => `games/${GAME_ID}/${p}`;
  return {
    mode: base.mode,
    get: (p) => base.get(P(p)),
    set: (p, v) => base.set(P(p), v),
    update: (p, o) => base.update(P(p), o),
    remove: (p) => base.remove(P(p)),
    inc: (p, n) => base.inc(P(p), n),
    on: (p, cb) => base.on(P(p), cb),
  };
}

export async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
