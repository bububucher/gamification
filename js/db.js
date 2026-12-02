// Kleine Datenbank-Schicht mit zwei Varianten:
//  - Firebase Realtime Database (echtes Multiplayer)
//  - Lokaler Demo-Modus (localStorage + Sync zwischen Tabs)
// Beide bieten dieselben Funktionen: get, set, update, remove, inc, on
import { FIREBASE_CONFIG, SUPABASE_CONFIG, GAME_ID } from "./config.js?v=1796223072";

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

// ---------- Supabase ----------
// Tabelle items(coll, id, data jsonb). Sammlungen (players, duels) haben eine Zeile pro Eintrag,
// alles andere (content, admin) ist eine Zeile in der Sammlung des Spiels.
// Alle Daten werden lokal zwischengespeichert und per Realtime aktuell gehalten.
const COLLECTIONS = ["players", "duels"];

async function supabaseDB(cfg) {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  const sb = createClient(cfg.url, cfg.anonKey, { realtime: { params: { eventsPerSecond: 20 } } });
  const cache = new Map(); // "coll|id" -> data
  const listeners = new Set();
  const gamePrefix = `games/${GAME_ID}`;

  // Pfad -> { coll, id, sub } ; id = null bedeutet ganze Sammlung
  function parse(path) {
    const s = split(path).slice(2); // ohne "games/<id>"
    if (COLLECTIONS.includes(s[0])) return { coll: `${gamePrefix}/${s[0]}`, id: s[1] ?? null, sub: s.slice(2) };
    return { coll: gamePrefix, id: s[0], sub: s.slice(1) };
  }
  function valueAt(path) {
    const { coll, id, sub } = parse(path);
    if (id === null) {
      const out = {};
      for (const [k, v] of cache) { const [c, i] = k.split("|"); if (c === coll) out[i] = v; }
      return Object.keys(out).length ? out : null;
    }
    const row = cache.get(coll + "|" + id);
    if (row === undefined) return null;
    return clone(readAt(row, sub.join("/")) ?? (sub.length ? null : row));
  }
  const fire = () => {
    for (const l of listeners) {
      const v = valueAt(l.path);
      const s = JSON.stringify(v);
      if (s !== l.last) { l.last = s; l.cb(clone(v)); }
    }
  };
  const setLocal = (coll, id, sub, val) => {
    const key = coll + "|" + id;
    if (!sub.length) { if (val === null || val === undefined) cache.delete(key); else cache.set(key, clone(val)); return; }
    const row = clone(cache.get(key) || {});
    writeAt(row, sub.join("/"), val);
    cache.set(key, row);
  };

  async function loadAll() {
    const { data, error } = await sb.from("items").select("coll,id,data").like("coll", `${gamePrefix}%`);
    if (error) throw new Error("Supabase: " + error.message);
    cache.clear();
    for (const r of data) cache.set(r.coll + "|" + r.id, r.data);
    fire();
  }
  await loadAll();

  sb.channel("items-" + GAME_ID)
    .on("postgres_changes", { event: "*", schema: "public", table: "items" }, (pl) => {
      const r = pl.new && pl.new.coll ? pl.new : pl.old;
      if (!r || !String(r.coll).startsWith(gamePrefix)) return;
      const key = r.coll + "|" + r.id;
      if (pl.eventType === "DELETE") cache.delete(key);
      else cache.set(key, pl.new.data);
      reapplyPending(key);
      fire();
    })
    .subscribe((status) => { if (status === "SUBSCRIBED") loadAll().catch(() => {}); });
  // Sicherheitsnetz: bei Rückkehr in den Tab und regelmässig neu laden
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadAll().catch(() => {}); });
  setInterval(() => loadAll().catch(() => {}), 60_000);

  const check = ({ error }) => { if (error) console.error("Supabase:", error.message); };
  // Noch nicht vom Server bestätigte Änderungen: werden nach Live-Updates erneut angewendet,
  // damit ein älterer Serverstand die eigene, gerade gemachte Änderung nicht überschreibt.
  const pending = new Set();
  function reapplyPending(key) {
    for (const pw of pending) if (pw.key === key && pw.inc === null) setLocal(pw.coll, pw.id, pw.sub, pw.value);
  }
  async function refreshRow(coll, id) {
    const { data, error } = await sb.from("items").select("data").eq("coll", coll).eq("id", id).maybeSingle();
    if (error) return;
    const key = coll + "|" + id;
    if (data) cache.set(key, data.data); else cache.delete(key);
    reapplyPending(key);
    fire();
  }
  const patch = async (coll, id, sub, value, inc = null) => {
    const pw = { key: coll + "|" + id, coll, id, sub, value: value === undefined ? null : value, inc };
    pending.add(pw);
    try {
      check(await sb.rpc("item_patch", { p_coll: coll, p_id: id, p_path: sub, p_value: pw.value, p_inc: inc }));
    } finally {
      pending.delete(pw);
      if (![...pending].some((x) => x.key === pw.key)) refreshRow(coll, id);
    }
  };

  async function setPath(path, val) {
    const { coll, id, sub } = parse(path);
    if (id === null) { // ganze Sammlung ersetzen/löschen
      for (const k of [...cache.keys()]) if (k.startsWith(coll + "|")) cache.delete(k);
      fire();
      await sb.from("items").delete().eq("coll", coll).then(check);
      if (val) for (const [i, v] of Object.entries(val)) await setPath(path + "/" + i, v);
      return;
    }
    setLocal(coll, id, sub, val); fire();
    if (!sub.length) {
      if (val === null || val === undefined) await sb.from("items").delete().eq("coll", coll).eq("id", id).then(check);
      else await sb.from("items").upsert({ coll, id, data: val, updated_at: new Date().toISOString() }).then(check);
    } else await patch(coll, id, sub, val);
  }

  return {
    mode: "supabase",
    async get(p) { return valueAt(p); },
    set: setPath,
    async update(p, obj) { await Promise.all(Object.entries(obj).map(([k, v]) => setPath(p + "/" + k, v))); },
    remove: (p) => setPath(p, null),
    async inc(p, n) {
      const { coll, id, sub } = parse(p);
      setLocal(coll, id, sub, (Number(readAt(cache.get(coll + "|" + id) || {}, sub.join("/"))) || 0) + n); fire();
      await patch(coll, id, sub, null, n);
    },
    on(p, cb) {
      const l = { path: p, cb, last: undefined };
      listeners.add(l);
      const v = valueAt(p);
      l.last = JSON.stringify(v);
      setTimeout(() => cb(clone(v)), 0);
      return () => listeners.delete(l);
    },
  };
}

// Alle Pfade werden automatisch unter games/<GAME_ID>/ abgelegt.
export async function openDB() {
  const base = SUPABASE_CONFIG ? await supabaseDB(SUPABASE_CONFIG)
    : FIREBASE_CONFIG ? await firebaseDB(FIREBASE_CONFIG) : localDB();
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
