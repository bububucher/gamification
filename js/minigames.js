// Kurze Mini-Games für Duelle. Beide Spieler:innen spielen gleichzeitig dasselbe Spiel
// mit demselben Zufalls-Startwert (seed); wer mehr Punkte holt, gewinnt.

export const MINI_GAMES = {
  pong:     { name: "Schläger-Duell",  duration: 30, help: "Bewege deinen Schläger mit ◀ ▶. Jeder Treffer gibt 1 Punkt, ein Ball am Computer vorbei 3 Punkte." },
  invaders: { name: "Weltraum-Abwehr", duration: 30, help: "Bewege dich mit ◀ ▶ und schiesse mit ● (Leertaste). Jedes Alien gibt 1 Punkt, eine ganze Welle 5 Extrapunkte." },
  snake:    { name: "Schlange",        duration: 30, help: "Steuere mit den Pfeilen und friss die Äpfel (1 Punkt). Am Rand tauchst du auf der anderen Seite wieder auf – nur nicht dich selbst beissen!" },
  blocks:   { name: "Block-Stapler",   duration: 40, help: "◀ ▶ bewegen, ▲ drehen, ▼ schneller, ● fallen lassen. Volle Reihen geben viele Punkte." },
};

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 300, H = 360;
const COL = { bg: "#0f2a4a", grid: "#16375f", me: "#ffd23f", cpu: "#ff6b6b", ball: "#ffffff", alien: "#7ee081", alien2: "#5cc8ff", bomb: "#ff8a1f", apple: "#ff5a5a", snake: "#7ee081", head: "#ffd23f", text: "#ffffff" };
const PIECE_COLORS = ["#5cc8ff", "#ffd23f", "#c77dff", "#7ee081", "#ff6b6b", "#4d7cff", "#ff9f43"];
const PIECES = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
];

// ------------------------------------------------------------
// Rahmen: Canvas, Eingabe (Tastatur + Touch-Knöpfe), Zeitlimit
// ------------------------------------------------------------
export function runMiniGame(kind, host, seed, { onScore, duration } = {}) {
  const def = { ...(MINI_GAMES[kind] || MINI_GAMES.pong) };
  if (duration) def.duration = Math.max(5, Math.min(180, Number(duration)));
  host.innerHTML = `
    <div class="mg-top"><span class="mg-time">${def.duration}s</span><span class="mg-score">0 Punkte</span></div>
    <canvas class="mg-canvas" width="${W * 2}" height="${H * 2}"></canvas>
    <div class="mg-pad">
      <button data-k="left" aria-label="links">◀</button>
      <button data-k="up" aria-label="hoch">▲</button>
      <button data-k="down" aria-label="runter">▼</button>
      <button data-k="right" aria-label="rechts">▶</button>
      <button data-k="fire" class="fire" aria-label="Aktion">●</button>
    </div>`;
  const cv = host.querySelector("canvas");
  const g = cv.getContext("2d");
  g.scale(2, 2);
  const keys = new Set();
  const presses = [];
  const KM = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down", " ": "fire", Enter: "fire" };
  const kd = (e) => {
    const k = KM[e.key]; if (!k) return;
    e.preventDefault(); e.stopPropagation();
    if (!keys.has(k)) presses.push(k);
    keys.add(k);
  };
  const ku = (e) => { const k = KM[e.key]; if (k) { keys.delete(k); e.preventDefault(); } };
  window.addEventListener("keydown", kd, true);
  window.addEventListener("keyup", ku, true);
  host.querySelectorAll(".mg-pad button").forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); presses.push(k); keys.add(k); b.classList.add("on"); });
    const up = (e) => { e.preventDefault(); keys.delete(k); b.classList.remove("on"); };
    b.addEventListener("pointerup", up); b.addEventListener("pointerleave", up); b.addEventListener("pointercancel", up);
  });
  // Pfeile/Wischen auf der Spielfläche (Handy)
  let touchStart = null;
  cv.addEventListener("pointerdown", (e) => { touchStart = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart[0], dy = e.clientY - touchStart[1];
    touchStart = null;
    if (Math.hypot(dx, dy) < 20) { presses.push("fire"); return; }
    presses.push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });

  const R = rng(seed);
  const game = GAMES[kind](R);
  let score = 0, lastSent = -1;
  const setScore = (s) => { score = Math.max(0, Math.round(s)); };

  return new Promise((resolve) => {
    const t0 = performance.now();
    let acc = 0, last = t0, done = false;
    const step = (now) => {
      if (done) return;
      acc += Math.min(100, now - last); last = now;
      while (acc >= 1000 / 60) {
        acc -= 1000 / 60;
        score = Math.max(0, game.update(keys, presses.splice(0), score));
      }
      game.draw(g);
      const left = Math.max(0, def.duration - (now - t0) / 1000);
      host.querySelector(".mg-time").textContent = Math.ceil(left) + "s";
      host.querySelector(".mg-score").textContent = score + " Punkte";
      if (score !== lastSent) { lastSent = score; onScore && onScore(score); }
      if (!host.isConnected) { // Fenster geschlossen: abbrechen
        done = true;
        window.removeEventListener("keydown", kd, true);
        window.removeEventListener("keyup", ku, true);
        resolve(score);
        return;
      }
      if (left <= 0) {
        done = true;
        window.removeEventListener("keydown", kd, true);
        window.removeEventListener("keyup", ku, true);
        g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, 0, W, H);
        g.fillStyle = "#fff"; g.font = "700 28px Fredoka, sans-serif"; g.textAlign = "center";
        g.fillText("Zeit um!", W / 2, H / 2);
        resolve(score);
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function bg(g) {
  g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
}
function rr(g, x, y, w, h, r, c) {
  g.fillStyle = c; g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill();
}
function flash(g, text, color) {
  g.fillStyle = color; g.font = "700 22px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText(text, W / 2, H / 2);
}

// ------------------------------------------------------------
// Die Spiele
// ------------------------------------------------------------
const GAMES = {
  // Schläger-Duell (Pong-artig) gegen den Computer
  pong(R) {
    const P = { x: W / 2 - 32, w: 64 }, C = { x: W / 2 - 32, w: 64 };
    let b, msg = 0, msgText = "";
    const serve = (dirDown) => {
      const a = (R() * 0.8 - 0.4);
      b = { x: W / 2, y: H / 2, vx: Math.sin(a) * 4, vy: (dirDown ? 1 : -1) * Math.cos(a) * 4, sp: 4 };
    };
    serve(true);
    return {
      update(keys, presses, score) {
        if (keys.has("left")) P.x -= 5.5;
        if (keys.has("right")) P.x += 5.5;
        P.x = Math.max(0, Math.min(W - P.w, P.x));
        // Computer folgt dem Ball mit begrenztem Tempo
        const target = b.x - C.w / 2 + (b.vy < 0 ? 0 : (W / 2 - b.x) * 0.5);
        C.x += Math.max(-3.4, Math.min(3.4, target - C.x));
        C.x = Math.max(0, Math.min(W - C.w, C.x));
        b.x += b.vx; b.y += b.vy;
        if (b.x < 6 || b.x > W - 6) { b.vx *= -1; b.x = Math.max(6, Math.min(W - 6, b.x)); }
        // eigener Schläger unten
        if (b.vy > 0 && b.y >= H - 30 && b.y <= H - 18 && b.x >= P.x - 6 && b.x <= P.x + P.w + 6) {
          const off = (b.x - (P.x + P.w / 2)) / (P.w / 2);
          b.sp = Math.min(9.5, b.sp * 1.06);
          b.vx = off * b.sp * 0.75; b.vy = -Math.sqrt(Math.max(1, b.sp * b.sp - b.vx * b.vx));
          score += 1;
        }
        // Computer-Schläger oben
        if (b.vy < 0 && b.y <= 30 && b.y >= 18 && b.x >= C.x - 6 && b.x <= C.x + C.w + 6) {
          const off = (b.x - (C.x + C.w / 2)) / (C.w / 2) + (R() - 0.5) * 0.4;
          b.vx = off * b.sp * 0.75; b.vy = Math.sqrt(Math.max(1, b.sp * b.sp - b.vx * b.vx));
        }
        if (b.y < -10) { score += 3; msg = 50; msgText = "+3 Tor!"; serve(true); }
        if (b.y > H + 10) { score -= 2; msg = 50; msgText = "Verpasst –2"; serve(true); }
        if (msg > 0) msg--;
        return score;
      },
      draw(g) {
        bg(g);
        g.strokeStyle = COL.grid; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.setLineDash([]);
        rr(g, C.x, 14, C.w, 10, 5, COL.cpu);
        rr(g, P.x, H - 24, P.w, 10, 5, COL.me);
        g.fillStyle = COL.ball; g.beginPath(); g.arc(b.x, b.y, 6, 0, Math.PI * 2); g.fill();
        if (msg > 0) flash(g, msgText, msgText.startsWith("+") ? COL.me : COL.cpu);
      },
    };
  },

  // Weltraum-Abwehr (Space-Invaders-artig)
  invaders(R) {
    const ship = { x: W / 2, inv: 0 };
    let shots = [], bombs = [], aliens = [], dir = 1, speed = 0.5, cool = 0, wave = 0, msg = 0, msgText = "";
    const newWave = () => {
      aliens = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) aliens.push({ x: 30 + c * 40, y: 40 + r * 30, r });
      dir = 1; speed = 0.5 + wave * 0.25; wave++;
    };
    newWave();
    return {
      update(keys, presses, score) {
        if (keys.has("left")) ship.x -= 4;
        if (keys.has("right")) ship.x += 4;
        ship.x = Math.max(16, Math.min(W - 16, ship.x));
        if (cool > 0) cool--;
        if ((keys.has("fire") || presses.includes("fire") || presses.includes("up")) && cool === 0 && shots.length < 3) { shots.push({ x: ship.x, y: H - 40 }); cool = 14; }
        shots.forEach((s) => (s.y -= 7)); shots = shots.filter((s) => s.y > -10);
        // Formation bewegen
        const n = aliens.length;
        const sp = speed * (1 + (24 - n) / 12);
        let edge = false;
        for (const a of aliens) { a.x += dir * sp; if (a.x < 14 || a.x > W - 14) edge = true; }
        if (edge) { dir *= -1; for (const a of aliens) { a.y += 12; a.x += dir * sp; } }
        // Treffer
        for (const s of shots) for (const a of aliens) {
          if (!a.dead && Math.abs(s.x - a.x) < 14 && Math.abs(s.y - a.y) < 11) { a.dead = true; s.y = -100; score += 1; }
        }
        aliens = aliens.filter((a) => !a.dead);
        if (!aliens.length) { score += 5; msg = 50; msgText = "Welle geschafft +5"; newWave(); }
        if (aliens.some((a) => a.y > H - 60)) { score -= 3; msg = 50; msgText = "Gelandet –3"; wave = Math.max(0, wave - 1); newWave(); }
        // Bomben
        if (aliens.length && R() < 0.025 + wave * 0.005) {
          const a = aliens[Math.floor(R() * aliens.length)];
          bombs.push({ x: a.x, y: a.y + 8 });
        }
        bombs.forEach((b) => (b.y += 3)); bombs = bombs.filter((b) => b.y < H + 10);
        if (ship.inv > 0) ship.inv--;
        for (const b of bombs) if (ship.inv === 0 && Math.abs(b.x - ship.x) < 14 && b.y > H - 40 && b.y < H - 16) {
          b.y = H + 50; score -= 2; ship.inv = 60; msg = 40; msgText = "Getroffen –2";
        }
        if (msg > 0) msg--;
        return score;
      },
      draw(g) {
        bg(g);
        for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect((i * 97) % W, (i * 53) % H, 2, 2); }
        for (const a of aliens) {
          g.fillStyle = a.r % 2 ? COL.alien2 : COL.alien;
          g.fillRect(a.x - 11, a.y - 6, 22, 12); g.fillRect(a.x - 14, a.y - 2, 28, 5);
          g.fillStyle = COL.bg; g.fillRect(a.x - 6, a.y - 3, 4, 4); g.fillRect(a.x + 2, a.y - 3, 4, 4);
        }
        g.fillStyle = COL.me; shots.forEach((s) => g.fillRect(s.x - 2, s.y - 8, 4, 10));
        g.fillStyle = COL.bomb; bombs.forEach((b) => g.fillRect(b.x - 2, b.y - 5, 4, 8));
        if (!(ship.inv > 0 && Math.floor(ship.inv / 5) % 2)) {
          g.fillStyle = COL.me;
          g.beginPath(); g.moveTo(ship.x, H - 42); g.lineTo(ship.x + 15, H - 18); g.lineTo(ship.x - 15, H - 18); g.closePath(); g.fill();
        }
        if (msg > 0) flash(g, msgText, msgText.includes("+") ? COL.me : COL.cpu);
      },
    };
  },

  // Schlange (Snake)
  snake(R) {
    const CS = 20, GW = W / CS, GH = H / CS;
    let body, dir, next, apple, tick = 0, msg = 0;
    const reset = () => { body = [[7, 9], [6, 9], [5, 9]]; dir = [1, 0]; next = [1, 0]; };
    const place = () => {
      do { apple = [Math.floor(R() * GW), Math.floor(R() * GH)]; } while (body.some((p) => p[0] === apple[0] && p[1] === apple[1]));
    };
    reset(); place();
    return {
      update(keys, presses, score) {
        for (const p of presses) {
          const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[p];
          if (d && (d[0] !== -dir[0] || d[1] !== -dir[1])) next = d;
        }
        if (++tick < 7) { if (msg > 0) msg--; return score; }
        tick = 0;
        dir = next;
        // Am Rand verlassen = auf der anderen Seite wieder auftauchen
        const h = [(body[0][0] + dir[0] + GW) % GW, (body[0][1] + dir[1] + GH) % GH];
        if (body.some((p) => p[0] === h[0] && p[1] === h[1])) {
          score -= 2; msg = 40; reset(); return score;
        }
        body.unshift(h);
        if (h[0] === apple[0] && h[1] === apple[1]) { score += 1; place(); } else body.pop();
        if (msg > 0) msg--;
        return score;
      },
      draw(g) {
        bg(g);
        g.fillStyle = COL.grid;
        for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) if ((x + y) % 2) g.fillRect(x * CS, y * CS, CS, CS);
        g.fillStyle = COL.apple; g.beginPath(); g.arc(apple[0] * CS + CS / 2, apple[1] * CS + CS / 2, CS / 2 - 3, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#7ee081"; g.fillRect(apple[0] * CS + CS / 2, apple[1] * CS + 1, 3, 5);
        body.forEach((p, i) => rr(g, p[0] * CS + 2, p[1] * CS + 2, CS - 4, CS - 4, 5, i ? COL.snake : COL.head));
        if (msg > 0) flash(g, "Autsch –2", COL.cpu);
      },
    };
  },

  // Block-Stapler (Tetris-artig)
  blocks(R) {
    const CS = 20, GW = 10, GH = 18, OX = 0;
    const grid = Array.from({ length: GH }, () => new Array(GW).fill(0));
    let cur, nxt = Math.floor(R() * 7), fall = 0, msg = 0, msgText = "", hold = 0;
    const rot = (m) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
    const fits = (m, x, y) => m.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < GW && y + j < GH && (y + j < 0 || !grid[y + j][x + i]))));
    const spawn = () => {
      const t = nxt; nxt = Math.floor(R() * 7);
      cur = { m: PIECES[t], t, x: Math.floor((GW - PIECES[t][0].length) / 2), y: -1 };
      if (!fits(cur.m, cur.x, cur.y + 1)) return false;
      return true;
    };
    spawn();
    const lock = (score) => {
      cur.m.forEach((r, j) => r.forEach((v, i) => { if (v && cur.y + j >= 0) grid[cur.y + j][cur.x + i] = cur.t + 1; }));
      score += 1;
      let lines = 0;
      for (let y = GH - 1; y >= 0; y--) if (grid[y].every((v) => v)) { grid.splice(y, 1); grid.unshift(new Array(GW).fill(0)); lines++; y++; }
      if (lines) { const pts = [0, 5, 12, 20, 30][lines]; score += pts; msg = 45; msgText = `${lines} Reihe${lines > 1 ? "n" : ""} +${pts}`; }
      if (!spawn()) { for (const r of grid) r.fill(0); score -= 5; msg = 50; msgText = "Voll! –5"; spawn(); }
      return score;
    };
    return {
      update(keys, presses, score) {
        for (const p of presses) {
          if (p === "left" && fits(cur.m, cur.x - 1, cur.y)) cur.x--;
          if (p === "right" && fits(cur.m, cur.x + 1, cur.y)) cur.x++;
          if (p === "up") { const m = rot(cur.m); for (const k of [0, -1, 1, -2, 2]) if (fits(m, cur.x + k, cur.y)) { cur.m = m; cur.x += k; break; } }
          if (p === "fire") { while (fits(cur.m, cur.x, cur.y + 1)) cur.y++; score = lock(score); fall = 0; }
        }
        // gehaltene Seitwärts-Taste wiederholt
        if (keys.has("left") || keys.has("right")) {
          if (++hold > 12 && hold % 4 === 0) {
            const dx = keys.has("left") ? -1 : 1;
            if (fits(cur.m, cur.x + dx, cur.y)) cur.x += dx;
          }
        } else hold = 0;
        const speed = keys.has("down") ? 3 : 30;
        if (++fall >= speed) {
          fall = 0;
          if (fits(cur.m, cur.x, cur.y + 1)) cur.y++;
          else score = lock(score);
        }
        if (msg > 0) msg--;
        return score;
      },
      draw(g) {
        bg(g);
        g.fillStyle = "#0b1f38"; g.fillRect(OX, 0, GW * CS, GH * CS);
        g.strokeStyle = COL.grid;
        for (let x = 0; x <= GW; x++) { g.beginPath(); g.moveTo(OX + x * CS, 0); g.lineTo(OX + x * CS, GH * CS); g.stroke(); }
        const cell = (x, y, c) => rr(g, OX + x * CS + 1, y * CS + 1, CS - 2, CS - 2, 4, c);
        grid.forEach((r, y) => r.forEach((v, x) => v && cell(x, y, PIECE_COLORS[v - 1])));
        // Schatten
        let gy = cur.y; while (fits(cur.m, cur.x, gy + 1)) gy++;
        cur.m.forEach((r, j) => r.forEach((v, i) => v && gy + j >= 0 && cell(cur.x + i, gy + j, "rgba(255,255,255,.12)")));
        cur.m.forEach((r, j) => r.forEach((v, i) => v && cur.y + j >= 0 && cell(cur.x + i, cur.y + j, PIECE_COLORS[cur.t])));
        // Vorschau
        g.fillStyle = COL.text; g.font = "600 13px Fredoka, sans-serif"; g.textAlign = "center";
        g.fillText("Nächster", 250, 24);
        PIECES[nxt].forEach((r, j) => r.forEach((v, i) => v && rr(g, 222 + i * 16, 36 + j * 16, 14, 14, 3, PIECE_COLORS[nxt])));
        if (msg > 0) { g.fillStyle = msgText.includes("+") ? COL.me : COL.cpu; g.font = "700 18px Fredoka, sans-serif"; g.fillText(msgText, 100, H / 2); }
      },
    };
  },
};
