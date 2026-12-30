import { GAME_ID } from "./config.js?v=1798638869";
import { openDB, sha256 } from "./db.js?v=1798638869";
import { mergeContent, DEFAULT_CONTENT, ISLAND_IDS } from "./content.js?v=1798638869";
import { MINI_GAMES, runMiniGame } from "./minigames.js?v=1798638869";
import { MAP, postXY } from "./map.js?v=1798638869";
import { avatarDataURL, ISLAND_COLORS } from "./sprites.js?v=1798638869";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SESSION = GAME_ID === "spielplan" ? "gami-admin-ok" : "gami-admin-ok-" + GAME_ID;

let db, draft, players = {}, dirty = false;

init();

async function init() {
  db = await openDB();
  if (db.mode === "demo") $("#demo-banner").hidden = false;
  const hash = await db.get("admin/hash");
  if (hash && sessionStorage.getItem(SESSION) === hash) return start();
  showLogin(hash);
}

function showLogin(hash) {
  $("#login").hidden = false;
  const first = !hash;
  $("#login-text").textContent = first
    ? "Noch kein Admin-Passwort gesetzt. Lege jetzt eines fest (mind. 6 Zeichen)."
    : "Bitte Admin-Passwort eingeben.";
  $("#pw2").hidden = !first;
  $("#login-btn").textContent = first ? "PASSWORT FESTLEGEN" : "ANMELDEN";
  const go = async () => {
    const pw = $("#pw").value;
    if (first) {
      if (pw.length < 6) return ($("#login-err").textContent = "Mindestens 6 Zeichen.");
      if (pw !== $("#pw2").value) return ($("#login-err").textContent = "Die Passwörter stimmen nicht überein.");
      const h = await sha256("gami:" + pw);
      await db.set("admin/hash", h);
      sessionStorage.setItem(SESSION, h);
      return start();
    }
    const h = await sha256("gami:" + pw);
    if (h !== hash) return ($("#login-err").textContent = "Falsches Passwort.");
    sessionStorage.setItem(SESSION, h);
    start();
  };
  $("#login-btn").onclick = go;
  $("#pw").onkeydown = $("#pw2").onkeydown = (e) => { if (e.key === "Enter") go(); };
}

async function start() {
  $("#login").hidden = true;
  $("#admin").hidden = false;
  draft = mergeContent(await db.get("content"));
  $("#game-title").textContent = draft.settings.title;

  document.querySelectorAll("#tabs button").forEach((b) => (b.onclick = () => {
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
    document.querySelectorAll(".tab").forEach((t) => (t.hidden = t.id !== "tab-" + b.dataset.tab));
  }));

  db.on("players", (p) => { players = p || {}; renderPlayers(); });
  setInterval(renderPlayers, 30_000);

  renderPosts();
  renderQuestions();
  renderSettings();
  renderGames();
  db.on("boards", (b) => renderBoards(b || {}));
  document.querySelectorAll(".save-content").forEach((b) => (b.onclick = saveContent));
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  $("#kick-all").onclick = async () => {
    const n = Object.keys(players).length;
    if (!n) return toast("Es sind keine Spieler:innen vorhanden.");
    if (!confirm(`Wirklich alle ${n} Spieler:innen inkl. Coins und Ranking löschen?\nDas kann nicht rückgängig gemacht werden.`)) return;
    await db.remove("players");
    await db.remove("duels");
    toast("Alle Spieler:innen wurden entfernt.");
  };
  $("#add-post").onclick = () => {
    draft.posts.push({ id: "p" + Date.now().toString(36), island: "red", title: "Neuer Posten", text: "", type: "done", code: "", coins: 5, question: "", options: [], answer: 0, links: [] });
    markDirty(); renderPosts();
  };
  $("#add-q").onclick = () => {
    draft.duelQuestions.push({ q: "Neue Frage?", options: ["Richtig", "Falsch", "Auch falsch"], answer: 0 });
    markDirty(); renderQuestions();
  };
  $("#change-pw").onclick = async () => {
    const pw = $("#new-pw").value;
    if (pw.length < 6) return toast("Mindestens 6 Zeichen.");
    const h = await sha256("gami:" + pw);
    await db.set("admin/hash", h);
    sessionStorage.setItem(SESSION, h);
    $("#new-pw").value = "";
    toast("Passwort geändert.");
  };
  $("#export").onclick = async () => {
    const data = { exported: new Date().toISOString(), content: draft, players: await db.get("players"), boards: await db.get("boards") };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `spielplan-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#import-file").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      draft = mergeContent(data.content || data);
      await saveContent();
      renderPosts(); renderQuestions(); renderSettings();
      toast("Inhalte importiert.");
    } catch { toast("Die Datei konnte nicht gelesen werden."); }
    e.target.value = "";
  };
  $("#reset-content").onclick = async () => {
    if (!confirm("Alle Posten, Fragen und Einstellungen auf die Beispiele zurücksetzen?")) return;
    draft = JSON.parse(JSON.stringify(DEFAULT_CONTENT));
    await saveContent();
    renderPosts(); renderQuestions(); renderSettings();
  };
  $("#clear-duels").onclick = async () => { await db.remove("duels"); toast("Duelle gelöscht."); };
}

function markDirty() { dirty = true; }

async function saveContent() {
  readSettings();
  await db.set("content", draft);
  dirty = false;
  $("#game-title").textContent = draft.settings.title;
  toast("Gespeichert ✓");
}

// ---------------- Spieler:innen ----------------
function ago(ts) {
  if (!ts) return "–";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 90) return "online";
  if (s < 3600) return `vor ${Math.round(s / 60)} Min.`;
  if (s < 86400) return `vor ${Math.round(s / 3600)} Std.`;
  return new Date(ts).toLocaleDateString("de-CH");
}

function renderPlayers() {
  if (document.activeElement?.closest?.("#player-rows")) return; // nicht beim Tippen neu zeichnen
  const list = Object.entries(players).filter(([, p]) => p && p.name).sort(([, a], [, b]) => (b.coins || 0) - (a.coins || 0));
  $("#player-count").textContent = `${list.length} Spieler:innen`;
  $("#player-rows").innerHTML = list.map(([id, p]) => {
    const solved = Object.keys(p.solved || {});
    const isl = new Set(draft.posts.filter((x) => solved.includes(x.id)).map((x) => x.island));
    return `<tr data-id="${id}">
      <td><img src="${avatarDataURL(p.avatar, 2)}" alt=""></td>
      <td>${esc(p.name)}</td>
      <td>${p.coins || 0}</td>
      <td>${solved.length}</td>
      <td>${ISLAND_IDS.map((i) => `<span class="isl ${isl.has(i) ? "on" : ""}" style="background:${ISLAND_COLORS[i].main}"></span>`).join("")}</td>
      <td>${ago(p.lastSeen)}</td>
      <td><div class="acts">
        <input type="number" placeholder="±Coins" data-coins>
        <button class="btn btn-small btn-blue" data-act="coins">OK</button>
        <button class="btn btn-small" data-act="del">Entfernen</button>
      </div></td></tr>`;
  }).join("") || `<tr><td colspan="7">Noch keine Spieler:innen.</td></tr>`;
  $("#player-rows").querySelectorAll("[data-act]").forEach((b) => (b.onclick = async () => {
    const tr = b.closest("tr"), id = tr.dataset.id, p = players[id];
    if (b.dataset.act === "del") {
      if (!confirm(`${p.name} wirklich entfernen?`)) return;
      await db.remove(`players/${id}`);
      toast(`${p.name} wurde entfernt.`);
    } else {
      const n = parseInt(tr.querySelector("[data-coins]").value, 10);
      if (!n) return;
      await db.inc(`players/${id}/coins`, n);
      tr.querySelector("[data-coins]").value = "";
      document.activeElement.blur();
      toast(`${n > 0 ? "+" : ""}${n} Coins für ${p.name}`);
    }
  }));
}

// ---------------- Posten ----------------
function renderPosts() {
  const html = ISLAND_IDS.map((isl) => {
    const c = ISLAND_COLORS[isl];
    const posts = draft.posts.map((p, i) => ({ p, i })).filter(({ p }) => p.island === isl);
    return `<div class="island-group"><h2 style="background:${c.main}">${esc(draft.islands[isl]?.name || c.label)} (${posts.length})</h2>
      <div class="card-grid">${posts.map(({ p, i }, n) => postCard(p, i, n)).join("") || "<p class='warn'>Noch keine Posten auf dieser Insel.</p>"}</div></div>`;
  }).join("");
  $("#post-list").innerHTML = html;
  const list = $("#post-list");
  list.querySelectorAll("[data-f]").forEach((el) => {
    el.addEventListener("input", () => {
      const p = draft.posts[el.dataset.i], f = el.dataset.f;
      if (f === "required" || f === "board") p[f] = el.checked;
      else if (f === "links") p.links = el.value.split("\n").map((ln) => {
        const [a, b] = ln.split("|").map((x) => x.trim());
        return b ? { label: a, url: b } : a ? { label: a, url: a } : null;
      }).filter(Boolean);
      else if (f === "options") p.options = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
      else if (f === "coins") p.coins = Number(el.value) || 0;
      else if (f === "answer") p.answer = Math.max(0, (Number(el.value) || 1) - 1);
      else p[f] = el.value;
      markDirty();
      if (f === "island" || f === "type") renderPosts();
    });
  });
  list.querySelectorAll("[data-move]").forEach((b) => (b.onclick = () => {
    const i = Number(b.dataset.i), dir = Number(b.dataset.move);
    const isl = draft.posts[i].island;
    let j = i + dir;
    while (j >= 0 && j < draft.posts.length && draft.posts[j].island !== isl) j += dir;
    if (j < 0 || j >= draft.posts.length) return;
    [draft.posts[i], draft.posts[j]] = [draft.posts[j], draft.posts[i]];
    markDirty(); renderPosts();
  }));
  list.querySelectorAll("[data-pos]").forEach((b) => (b.onclick = () => pickPosition(Number(b.dataset.pos))));
  list.querySelectorAll("[data-delpost]").forEach((b) => (b.onclick = () => {
    if (!confirm("Diesen Posten löschen?")) return;
    draft.posts.splice(Number(b.dataset.delpost), 1);
    markDirty(); renderPosts();
  }));
}

function postCard(p, i, n) {
  const f = (name, val, extra = "") => `data-i="${i}" data-f="${name}" ${extra} value="${esc(val)}"`;
  return `<div class="card">
    <div class="head"><h3>#${n + 1} ${esc(p.title)}</h3>
      <div class="acts"><button data-move="-1" data-i="${i}" title="nach oben">▲</button><button data-move="1" data-i="${i}" title="nach unten">▼</button><button data-delpost="${i}" title="löschen">✕</button></div></div>
    <div class="two">
      <label>Insel <select data-i="${i}" data-f="island">${ISLAND_IDS.map((x) => `<option value="${x}" ${x === p.island ? "selected" : ""}>${ISLAND_COLORS[x].label}</option>`).join("")}</select></label>
      <label>Coins <input type="number" min="0" ${f("coins", p.coins)}></label>
    </div>
    <label>Titel <input ${f("title", p.title)}></label>
    <label>Beschreibung / Aufgabe <textarea data-i="${i}" data-f="text">${esc(p.text)}</textarea></label>
    <div class="checks">
      <label class="switch"><input type="checkbox" data-i="${i}" data-f="required" ${p.required ? "checked" : ""}> <span>★ Pflichtposten</span></label>
      <label class="switch"><input type="checkbox" data-i="${i}" data-f="board" ${p.board ? "checked" : ""}> <span>📌 Pinnwand anzeigen</span></label>
    </div>
    <div class="pos-row">📍 ${p.pos || postXY(p) ? "Position gesetzt" : "Keine Position"} <button type="button" class="btn btn-small btn-ghost" data-pos="${i}">Position auf der Karte wählen</button></div>
    <label>Links (eine pro Zeile: Text | URL) <textarea data-i="${i}" data-f="links">${esc((p.links || []).map((l) => `${l.label} | ${l.url}`).join("\n"))}</textarea></label>
    <label>Lösungsart <select data-i="${i}" data-f="type">
      <option value="code" ${p.type === "code" ? "selected" : ""}>Lösungswort</option>
      <option value="quiz" ${p.type === "quiz" ? "selected" : ""}>Multiple Choice</option>
      <option value="done" ${p.type === "done" ? "selected" : ""}>Nur «Erledigt» klicken</option></select></label>
    ${p.type === "code" ? `<label>Lösungswort (Gross/Klein egal) <input ${f("code", p.code || "")}></label>` : ""}
    ${p.type === "quiz" ? `<label>Frage <input ${f("question", p.question || "")}></label>
      <label>Antworten (eine pro Zeile) <textarea data-i="${i}" data-f="options">${esc((p.options || []).join("\n"))}</textarea></label>
      <label>Richtige Antwort (Nr.) <input type="number" min="1" ${f("answer", (Number(p.answer) || 0) + 1)}></label>` : ""}
  </div>`;
}

// Position eines Postens durch Klick auf die Karte festlegen
function pickPosition(i) {
  const p = draft.posts[i];
  const wrap = document.createElement("div");
  wrap.id = "pos-picker";
  const others = draft.posts.filter((x, j) => j !== i && ISLAND_IDS.includes(x.island)).map((x) => {
    const [px, py] = postXY(x);
    return `<span class="other" style="left:${(px / MAP.w) * 100}%;top:${(py / MAP.h) * 100}%">${esc(x.title)}</span>`;
  }).join("");
  const [cx, cy] = postXY(p);
  wrap.innerHTML = `<div class="box">
    <div class="admin-bar"><b style="color:var(--ink)">Klicke auf die Stelle für «${esc(p.title)}»</b><button class="btn btn-small btn-ghost" id="pos-cancel">Abbrechen</button></div>
    <div class="mapwrap"><img src="${MAP.src}" alt="Karte">${others}
      <span class="marker" id="pos-marker" style="left:${(cx / MAP.w) * 100}%;top:${(cy / MAP.h) * 100}%">${esc(p.title)}</span></div></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector("#pos-cancel").onclick = () => wrap.remove();
  wrap.querySelector(".mapwrap").onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    p.pos = [Math.round(fx * 10000) / 10000, Math.round(fy * 10000) / 10000];
    markDirty();
    wrap.remove();
    renderPosts();
    toast("Position gesetzt – Speichern nicht vergessen.");
  };
}

// ---------------- Duell-Fragen ----------------
function renderQuestions() {
  $("#q-list").innerHTML = `<div class="card-grid">${draft.duelQuestions.map((q, i) => `<div class="card">
    <div class="head"><h3>Frage ${i + 1}</h3><div class="acts"><button data-delq="${i}">✕</button></div></div>
    <label>Frage <input data-qi="${i}" data-qf="q" value="${esc(q.q)}"></label>
    <label>Antworten (eine pro Zeile) <textarea data-qi="${i}" data-qf="options">${esc(q.options.join("\n"))}</textarea></label>
    <label>Richtige Antwort (Nr.) <input type="number" min="1" data-qi="${i}" data-qf="answer" value="${(Number(q.answer) || 0) + 1}"></label>
    <label>Fun Fact (optional) <textarea data-qi="${i}" data-qf="fact">${esc(q.fact || "")}</textarea></label>
  </div>`).join("")}</div>`;
  $("#q-list").querySelectorAll("[data-qf]").forEach((el) => el.addEventListener("input", () => {
    const q = draft.duelQuestions[el.dataset.qi];
    if (el.dataset.qf === "options") q.options = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
    else if (el.dataset.qf === "answer") q.answer = Math.max(0, (Number(el.value) || 1) - 1);
    else if (el.dataset.qf === "fact") q.fact = el.value;
    else q.q = el.value;
    markDirty();
  }));
  $("#q-list").querySelectorAll("[data-delq]").forEach((b) => (b.onclick = () => {
    if (draft.duelQuestions.length <= 3) return toast("Es braucht mindestens 3 Fragen.");
    draft.duelQuestions.splice(Number(b.dataset.delq), 1);
    markDirty(); renderQuestions();
  }));
}

// ---------------- Einstellungen ----------------
function renderSettings() {
  $("#s-title").value = draft.settings.title;
  $("#s-sub").value = draft.settings.subtitle || "";
  $("#s-duel").value = draft.settings.duelCoins;
  $("#s-code").value = draft.settings.accessCode ?? "";
  $("#s-cool").value = draft.settings.duelCooldownMin;
  $("#s-epic").value = draft.settings.tierEpicPosts ?? 15;
  $("#s-legend").value = draft.settings.tierLegendWins ?? 3;
  $("#s-mini").value = draft.settings.miniGameChance ?? 50;
  for (const i of ISLAND_IDS) $("#i-" + i).value = draft.islands[i]?.name || "";
  document.querySelectorAll("#tab-settings input:not([type=password])").forEach((el) => (el.oninput = markDirty));
}
function readSettings() {
  draft.settings.title = $("#s-title").value.trim() || "SPIELPLAN";
  draft.settings.subtitle = $("#s-sub").value.trim();
  draft.settings.duelCoins = Math.max(0, Number($("#s-duel").value) || 0);
  draft.settings.accessCode = $("#s-code").value.trim();
  draft.settings.duelCooldownMin = Math.max(0, Number($("#s-cool").value) || 0);
  draft.settings.tierEpicPosts = Math.max(1, Number($("#s-epic").value) || 15);
  draft.settings.tierLegendWins = Math.max(1, Number($("#s-legend").value) || 3);
  draft.settings.miniGameChance = Math.max(0, Math.min(100, Number($("#s-mini").value) || 0));
  for (const i of ISLAND_IDS) draft.islands[i] = { name: $("#i-" + i).value.trim() || ISLAND_COLORS[i].label };
}

// ---------------- Pinnwände ----------------
let boardsCache = {};
function renderBoards(boards) {
  boardsCache = boards;
  if (document.activeElement?.closest?.(".board-admin-form")) return; // nicht beim Tippen neu zeichnen
  const posts = draft.posts.filter((p) => p.board || boards[p.id]);
  $("#board-admin").innerHTML = posts.map((p) => {
    const items = Object.entries(boards[p.id] || {}).filter(([, e]) => e && e.title).sort(([, a], [, b]) => (b.created || 0) - (a.created || 0));
    return `<div class="admin-bar"><h3>📌 ${esc(p.title)} (${items.length})</h3>
        <button class="btn btn-small btn-blue" data-badd="${esc(p.id)}">+ ${esc(p.boardItem || "Eintrag")} hinzufügen</button></div>
      <form class="card board-admin-form" data-bform="${esc(p.id)}" hidden>
        <input type="hidden" name="id">
        <div class="two">
          <label>Name* <input name="title" maxlength="60" required></label>
          <label>Stufe <select name="level"><option>Zyklus 1</option><option>Zyklus 2</option><option>Zyklus 3</option><option>Alle Stufen</option></select></label>
        </div>
        <div class="two">
          <label>Fach / Thema <input name="subject" maxlength="40"></label>
          <label>Link <input name="url" maxlength="300" placeholder="https://…"></label>
        </div>
        <label>Warum eignet es sich? <textarea name="note" maxlength="240" rows="2"></textarea></label>
        <label>Angeheftet von <input name="by" maxlength="30" value="Kursleitung"></label>
        <div class="row"><button type="button" class="btn btn-small btn-ghost" data-bcancel>Abbrechen</button><button class="btn btn-small btn-green">Speichern</button></div>
      </form>
      <table class="admin-table"><thead><tr><th>Name</th><th>Stufe</th><th>Fach</th><th>Kommentar</th><th>Link</th><th>von</th><th></th></tr></thead><tbody>
      ${items.map(([id, e]) => `<tr><td><b>${esc(e.title)}</b></td><td>${esc(e.level || "")}</td><td>${esc(e.subject || "")}</td><td>${esc(e.note || "")}</td>
        <td>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">↗</a>` : ""}</td><td>${esc(e.by || "")}</td>
        <td><div class="acts"><button class="btn btn-small btn-ghost" data-bedit="${esc(p.id)}|${id}">Bearbeiten</button><button class="btn btn-small" data-bdel="${esc(p.id)}|${id}">Löschen</button></div></td></tr>`).join("") || `<tr><td colspan="7">Noch keine Einträge.</td></tr>`}
      </tbody></table>`;
  }).join("") || "<p>Bei keinem Posten ist eine Pinnwand eingeschaltet. Das geht unter «Posten» pro Posten.</p>";

  const root = $("#board-admin");
  const formFor = (pid) => root.querySelector(`[data-bform="${CSS.escape(pid)}"]`);
  root.querySelectorAll("[data-badd]").forEach((b) => (b.onclick = () => {
    const f = formFor(b.dataset.badd); f.reset(); f.id.value = ""; f.by.value = "Kursleitung"; f.hidden = false; f.title.focus();
  }));
  root.querySelectorAll("[data-bedit]").forEach((b) => (b.onclick = () => {
    const [pid, id] = b.dataset.bedit.split("|");
    const e = boardsCache[pid]?.[id]; if (!e) return;
    const f = formFor(pid); f.hidden = false;
    f.id.value = id; f.title.value = e.title || ""; f.level.value = e.level || "Alle Stufen"; f.subject.value = e.subject || "";
    f.url.value = e.url || ""; f.note.value = e.note || ""; f.by.value = e.by || "";
    f.scrollIntoView({ behavior: "smooth", block: "center" }); f.title.focus();
  }));
  root.querySelectorAll("[data-bcancel]").forEach((b) => (b.onclick = () => { b.closest("form").hidden = true; document.activeElement.blur(); renderBoards(boardsCache); }));
  root.querySelectorAll("[data-bform]").forEach((f) => (f.onsubmit = async (ev) => {
    ev.preventDefault();
    const pid = f.dataset.bform;
    const title = f.title.value.trim(); if (!title) return;
    let url = f.url.value.trim(); if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
    const id = f.id.value || "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const old = boardsCache[pid]?.[id] || {};
    await db.set(`boards/${pid}/${id}`, {
      ...old, title, level: f.level.value, subject: f.subject.value.trim(), url, note: f.note.value.trim(),
      by: f.by.value.trim(), uid: old.uid || "admin", created: old.created || Date.now(),
    });
    f.hidden = true; document.activeElement.blur();
    toast(f.id.value ? "Eintrag gespeichert." : "Eintrag angeheftet.");
    renderBoards(boardsCache);
  }));
  root.querySelectorAll("[data-bdel]").forEach((b) => (b.onclick = async () => {
    const [pid, id] = b.dataset.bdel.split("|");
    if (!confirm("Diesen Eintrag von der Pinnwand löschen?")) return;
    await db.remove(`boards/${pid}/${id}`);
    toast("Eintrag gelöscht.");
  }));
}

// ---------------- Mini-Games ----------------
const GAME_ICONS = { pong: "🏓", invaders: "👾", snake: "🐍", blocks: "🧱" };
function renderGames() {
  const cfg = draft.settings.miniGames;
  $("#game-list").innerHTML = Object.entries(MINI_GAMES).map(([k, g]) => {
    const c = cfg[k] || { enabled: true, duration: g.duration };
    return `<div class="card game-card ${c.enabled === false ? "off" : ""}">
      <div class="head"><h3>${GAME_ICONS[k] || "🎮"} ${esc(g.name)}</h3>
        <label class="switch"><input type="checkbox" data-gk="${k}" data-gf="enabled" ${c.enabled !== false ? "checked" : ""}> <span>${c.enabled !== false ? "eingeschaltet" : "ausgeschaltet"}</span></label></div>
      <p>${esc(g.help)}</p>
      <label>Spielzeit (Sekunden) <input type="number" min="10" max="120" data-gk="${k}" data-gf="duration" value="${Number(c.duration) || g.duration}"></label>
      <button type="button" class="btn btn-small btn-blue" data-try="${k}">▶ Ausprobieren</button>
    </div>`;
  }).join("");
  $("#game-list").querySelectorAll("[data-gk]").forEach((el) => el.addEventListener("input", () => {
    const k = el.dataset.gk;
    cfg[k] = { ...(cfg[k] || { enabled: true, duration: MINI_GAMES[k].duration }) };
    if (el.dataset.gf === "enabled") { cfg[k].enabled = el.checked; renderGames(); }
    else cfg[k].duration = Math.max(10, Math.min(120, Number(el.value) || MINI_GAMES[k].duration));
    markDirty();
  }));
  $("#game-list").querySelectorAll("[data-try]").forEach((b) => (b.onclick = () => tryGame(b.dataset.try)));
}

function tryGame(k) {
  const g = MINI_GAMES[k];
  const dur = Number(draft.settings.miniGames[k]?.duration) || g.duration;
  const wrap = document.createElement("div");
  wrap.className = "overlay try-overlay";
  wrap.innerHTML = `<div class="panel modal-box duel-box">
    <div class="mg-head"><h2>${esc(g.name)}</h2><button class="btn btn-small btn-ghost" id="try-close">Schliessen</button></div>
    <p class="admin-note">${esc(g.help)}</p>
    <div id="try-host"></div><p id="try-result" class="result-big"></p></div>`;
  document.body.appendChild(wrap);
  let closed = false;
  wrap.querySelector("#try-close").onclick = () => { closed = true; wrap.remove(); };
  runMiniGame(k, wrap.querySelector("#try-host"), Math.floor(Math.random() * 2 ** 31), { duration: dur }).then((score) => {
    if (closed) return;
    wrap.querySelector("#try-result").textContent = `${score} Punkte`;
  });
}

let toastTimer;
function toast(msg, ms = 2500) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}
