/* ============================================================
   Chapas — fútbol de chapas por turnos.
   Campo vertical (600×800 unidades), 5 chapas por bando y un balón.
   Tiro de tirachinas: arrastra hacia atrás una chapa tuya y suelta.
   Física 2D con paso fijo (1/120 s), igual en los dos móviles: el que
   tira manda además las posiciones finales, así que siempre coinciden.
   Gana el primero que marque 3 goles. Tras un gol, saca el que lo ha encajado.
   Equipo 0 (terracota) ataca la portería de arriba; equipo 1 (azul tinta), la de abajo.
   Cada móvil ve a su equipo abajo (el campo se gira para el asiento 1).
   ============================================================ */
(function () {
  "use strict";
  const W = 600, H = 800, F = 34, TW = W + 2 * F, TH = H + 2 * F;
  const R = 30, RB = 17, GL = 240, GR = 360, PR = 8;
  const DT = 1 / 120, K = 2.0, CD = 40, PARO = 7;
  const VMIN = 240, VMAX = 1700, DRAG = 150, ZONA_MUERTA = 14;
  const META = 3;
  const COL = [
    { base: "#b5532f", luz: "#dd8059", canto: "#7a3419" },
    { base: "#2f4f7f", luz: "#5a7fb4", canto: "#1b3052" },
  ];
  const NIVELES = {
    facil: { nombre: "Fácil", err: 0.22, pot: 0.3, top: 6, n: 40 },
    normal: { nombre: "Normal", err: 0.08, pot: 0.1, top: 3, n: 140 },
    dificil: { nombre: "Difícil", err: 0.015, pot: 0.04, top: 1, n: 400 },
  };
  let nivel = "normal";
  try { const g = localStorage.getItem("jm_chapas_nivel"); if (NIVELES[g]) nivel = g; } catch (e) { /* sin almacenamiento */ }

  App.util.css("chapas", `
.ch-zona{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%}
.ch-lienzo{position:relative;touch-action:none;-webkit-user-select:none;user-select:none}
.ch-lienzo canvas{display:block;touch-action:none;border-radius:20px}
.ch-gol{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);background:var(--marfil);color:var(--tinta);font-family:Fraunces,serif;font-weight:800;font-size:2rem;padding:8px 22px;border-radius:18px;border:3px solid #c99a2e;box-shadow:0 5px 0 #b89f82;animation:chGol 1.9s ease forwards;pointer-events:none;white-space:nowrap}
@keyframes chGol{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}25%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}
.ch-niv{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;font-size:.82rem;font-weight:700;color:var(--tinta)}
.ch-niv .chip{padding:5px 11px;font-size:.82rem;background:var(--marfil);box-shadow:0 2px 0 #b89f82;border:2px solid transparent}
.ch-niv .chip[aria-pressed=true]{background:#e8c27a;color:var(--tinta);border-color:var(--tinta)}
.ch-nota{margin:0;font-size:.8rem;color:var(--tinta);text-align:center;font-weight:600}
`);

  /* ---------- posiciones ---------- */
  function saque() {
    const a = [[300, 690], [150, 585], [450, 585], [215, 470], [385, 470]];
    return a.concat(a.map(([x, y]) => [x, H - y]), [[300, 400]]);
  }

  /* ---------- física ---------- */
  function simular(pos, k, vx, vy, grabar) {
    const B = pos.map((p, i) => ({ x: p[0], y: p[1], vx: 0, vy: 0, r: i < 10 ? R : RB, m: i < 10 ? 1 : 0.35 }));
    B[k].vx = vx; B[k].vy = vy;
    const frames = grabar ? [] : null;
    const posts = [[GL, 0], [GR, 0], [GL, H], [GR, H]];
    let gol = -1, tras = 0;
    for (let paso = 0; paso < 1100; paso++) {
      let mueve = false;
      for (const b of B) {
        if (!b.vx && !b.vy) continue;
        b.x += b.vx * DT; b.y += b.vy * DT;
        const f = Math.exp(-K * DT);
        b.vx *= f; b.vy *= f;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp < PARO) { b.vx = 0; b.vy = 0; } else { const ns = Math.max(0, sp - CD * DT) / sp; b.vx *= ns; b.vy *= ns; mueve = true; }
      }
      // paredes
      for (let i = 0; i < 11; i++) {
        const b = B[i];
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.8; }
        else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
        if (i < 10) {
          if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.8; }
          else if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.8; }
        } else if (gol < 0) {
          const boca = b.x > GL && b.x < GR;
          if (!boca) {
            if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.8; }
            else if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * 0.8; }
          }
        } else {
          // dentro de la red
          if (b.x < GL + b.r) { b.x = GL + b.r; b.vx = Math.abs(b.vx) * 0.3; }
          if (b.x > GR - b.r) { b.x = GR - b.r; b.vx = -Math.abs(b.vx) * 0.3; }
          if (b.y < -F + b.r) { b.y = -F + b.r; b.vy = Math.abs(b.vy) * 0.3; }
          if (b.y > H + F - b.r) { b.y = H + F - b.r; b.vy = -Math.abs(b.vy) * 0.3; }
          b.vx *= 0.9; b.vy *= 0.9;
        }
      }
      // choques entre cuerpos
      for (let i = 0; i < 11; i++) for (let j = i + 1; j < 11; j++) {
        const a = B[i], c = B[j];
        const dx = c.x - a.x, dy = c.y - a.y, rr = a.r + c.r;
        if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
        const ia = 1 / a.m, ic = 1 / c.m, pen = rr - d;
        a.x -= nx * pen * ia / (ia + ic); a.y -= ny * pen * ia / (ia + ic);
        c.x += nx * pen * ic / (ia + ic); c.y += ny * pen * ic / (ia + ic);
        const vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (vn < 0) {
          const j2 = -(1 + 0.92) * vn / (ia + ic);
          a.vx -= j2 * ia * nx; a.vy -= j2 * ia * ny;
          c.vx += j2 * ic * nx; c.vy += j2 * ic * ny;
        }
      }
      // postes (solo el balón)
      const bl = B[10];
      if (gol < 0) for (const [px, py] of posts) {
        const dx = bl.x - px, dy = bl.y - py, rr = bl.r + PR, d2 = dx * dx + dy * dy;
        if (d2 < rr * rr && d2 > 0) {
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
          bl.x = px + nx * rr; bl.y = py + ny * rr;
          const vn = bl.vx * nx + bl.vy * ny;
          if (vn < 0) { bl.vx -= 1.85 * vn * nx; bl.vy -= 1.85 * vn * ny; }
        }
      }
      if (gol < 0) {
        if (bl.y < 0 && bl.x > GL && bl.x < GR) gol = 0;
        else if (bl.y > H && bl.x > GL && bl.x < GR) gol = 1;
      }
      if (grabar && paso % 2 === 0) { const fr = new Float32Array(22); for (let i = 0; i < 11; i++) { fr[2 * i] = B[i].x; fr[2 * i + 1] = B[i].y; } frames.push(fr); }
      if (gol >= 0) { if (++tras > 40) break; } else if (!mueve) break;
    }
    const r2 = (v) => Math.round(v * 100) / 100;
    const fin = B.map((b) => [r2(b.x), r2(b.y)]);
    if (gol >= 0) { /* tras un gol se saca de nuevo */ }
    if (frames) { const fr = new Float32Array(22); fin.forEach((p, i) => { fr[2 * i] = p[0]; fr[2 * i + 1] = p[1]; }); frames.push(fr); }
    return { pos: fin, gol, frames };
  }

  /* ---------- la máquina ---------- */
  function jugadaMaquina(e, q) {
    const niv = NIVELES[nivel] || NIVELES.normal;
    const pos = e.pos, bola = pos[10];
    const meta = q === 0 ? [W / 2, 0] : [W / 2, H], propia = q === 0 ? [W / 2, H] : [W / 2, 0];
    let ux = meta[0] - bola[0], uy = meta[1] - bola[1];
    const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
    const contacto = [bola[0] - ux * (R + RB - 3), bola[1] - uy * (R + RB - 3)];
    const cand = [];
    for (let k = q * 5; k < q * 5 + 5; k++) {
      const [cx, cy] = pos[k];
      const aC = Math.atan2(contacto[1] - cy, contacto[0] - cx), aB = Math.atan2(bola[1] - cy, bola[0] - cx);
      for (const o of [0, 0.04, -0.04, 0.1, -0.1]) for (const p of [0.5, 0.75, 1]) cand.push([k, aC + o, p]);
      for (const o of [0, 0.2, -0.2, 0.4, -0.4]) for (const p of [0.45, 0.8]) cand.push([k, aB + o, p]);
    }
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
    const evalua = (c) => {
      const v = VMIN + c[2] * (VMAX - VMIN);
      const r = simular(pos, c[0], Math.cos(c[1]) * v, Math.sin(c[1]) * v, false);
      let s;
      if (r.gol === q) s = 1e5; else if (r.gol === 1 - q) s = -1e5;
      else {
        const b = r.pos[10];
        s = -Math.hypot(b[0] - meta[0], b[1] - meta[1]) + 0.3 * Math.hypot(b[0] - propia[0], b[1] - propia[1]);
        let mn = 1e9; for (let k = q * 5; k < q * 5 + 5; k++) mn = Math.min(mn, Math.hypot(r.pos[k][0] - b[0], r.pos[k][1] - b[1]));
        s -= 0.15 * mn;
      }
      return s + Math.random() * 3;
    };
    const lista = cand.slice(0, niv.n).map((c) => [c, evalua(c)]).sort((a, b) => b[1] - a[1]);
    const [k, ang0, p0] = lista[Math.floor(Math.random() * Math.min(niv.top, lista.length))][0];
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
    const ang = ang0 + gauss() * niv.err;
    const pot = Math.min(1, Math.max(0.15, p0 * (1 + gauss() * niv.pot)));
    const v = VMIN + pot * (VMAX - VMIN);
    return { k, vx: Math.round(Math.cos(ang) * v * 10) / 10, vy: Math.round(Math.sin(ang) * v * 10) / 10 };
  }

  /* ---------- dibujo ---------- */
  function fondo(c, ancho, dpr) {
    const cv = document.createElement("canvas");
    cv.width = Math.round(ancho * dpr); cv.height = Math.round(ancho * TH / TW * dpr);
    const g = cv.getContext("2d");
    const k = cv.width / TW;
    g.setTransform(k, 0, 0, k, 0, 0);
    // marco de nogal
    const gr = g.createLinearGradient(0, 0, TW, TH);
    gr.addColorStop(0, "#82502d"); gr.addColorStop(0.5, "#6a3f22"); gr.addColorStop(1, "#59341c");
    g.fillStyle = gr; rr(g, 0, 0, TW, TH, 22); g.fill();
    g.save(); rr(g, 0, 0, TW, TH, 22); g.clip();
    g.strokeStyle = "rgba(30,15,5,.18)"; g.lineWidth = 1.2;
    for (let i = 0; i < 46; i++) { const y = i * 19 + (i % 3) * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(TW * 0.3, y + 8 * Math.sin(i), TW * 0.6, y - 9 * Math.cos(i), TW, y + 4 * Math.sin(i * 2)); g.stroke(); }
    g.restore();
    g.strokeStyle = "rgba(255,225,180,.35)"; g.lineWidth = 2; rr(g, 2, 2, TW - 4, TH - 4, 20); g.stroke();
    // cantoneras de latón
    g.fillStyle = "#c9a24a"; g.strokeStyle = "#7a5d1c"; g.lineWidth = 1.5;
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [TW, 0, -1, 1], [0, TH, 1, -1], [TW, TH, -1, -1]]) {
      g.save(); g.translate(x, y); g.scale(sx, sy);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 0); g.lineTo(62, 14); g.lineTo(14, 14); g.lineTo(14, 62); g.lineTo(0, 62); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = "#8a6a22"; g.beginPath(); g.arc(7, 7, 2.6, 0, 7); g.fill(); g.fillStyle = "#c9a24a";
      g.restore();
    }
    // porterías (red) en el marco
    for (const arriba of [true, false]) {
      const y0 = arriba ? 2 : F + H, x0 = F + GL;
      g.fillStyle = "#1f1a14"; g.fillRect(x0, y0, GR - GL, F - 2);
      g.strokeStyle = "rgba(250,246,240,.55)"; g.lineWidth = 1;
      for (let x = x0; x <= x0 + GR - GL; x += 9) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + F - 2); g.stroke(); }
      for (let y = y0; y <= y0 + F - 2; y += 9) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + GR - GL, y); g.stroke(); }
    }
    // tapete
    g.fillStyle = "#2E6F40"; rr(g, F, F, W, H, 14); g.fill();
    g.save(); rr(g, F, F, W, H, 14); g.clip();
    for (let i = 0; i < 10; i += 2) { g.fillStyle = "rgba(255,255,255,.045)"; g.fillRect(F, F + i * 80, W, 80); }
    g.restore();
    g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 3; rr(g, F, F, W, H, 14); g.stroke();
    // líneas pintadas en marfil
    g.strokeStyle = "#f5efe0"; g.lineWidth = 3.2; g.lineCap = "round";
    const L = (x, y) => F + 0 * x + x, T = (y) => F + y;
    g.strokeRect(L(16), T(16), W - 32, H - 32);
    g.beginPath(); g.moveTo(L(16), T(H / 2)); g.lineTo(L(W - 16), T(H / 2)); g.stroke();
    g.beginPath(); g.arc(L(W / 2), T(H / 2), 72, 0, 7); g.stroke();
    g.fillStyle = "#f5efe0"; g.beginPath(); g.arc(L(W / 2), T(H / 2), 5, 0, 7); g.fill();
    for (const arriba of [true, false]) {
      const s = arriba ? 1 : -1, y0 = arriba ? T(16) : T(H - 16);
      g.strokeRect(L(130), arriba ? y0 : y0 - 130, 340, 130);
      g.strokeRect(L(220), arriba ? y0 : y0 - 56, 160, 56);
      g.beginPath(); g.arc(L(W / 2), y0 + s * 96, 4, 0, 7); g.fill();
      g.beginPath(); g.arc(L(W / 2), y0 + s * 130, 62, arriba ? 0.62 : Math.PI + 0.62, arriba ? Math.PI - 0.62 : 2 * Math.PI - 0.62); g.stroke();
      for (const sx of [0, 1]) { // córners
        const cx = sx ? L(W - 16) : L(16);
        g.beginPath(); g.arc(cx, y0, 22, arriba ? (sx ? Math.PI / 2 : 0) : (sx ? Math.PI : -Math.PI / 2), arriba ? (sx ? Math.PI : Math.PI / 2) : (sx ? 1.5 * Math.PI : 0)); g.stroke();
      }
    }
    // postes de madera y larguero
    for (const arriba of [true, false]) for (const x of [GL, GR]) {
      const cy = F + (arriba ? 0 : H);
      g.fillStyle = "#c79a62"; g.strokeStyle = "#5a341c"; g.lineWidth = 2;
      rr(g, F + x - 8, cy + (arriba ? -22 : -4), 16, 26, 6); g.fill(); g.stroke();
      g.fillStyle = "#e9cf9d"; g.beginPath(); g.arc(F + x, cy, PR, 0, 7); g.fill(); g.stroke();
    }
    return cv;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function chapa(g, x, y, eq, num, halo) {
    const c = COL[eq];
    if (halo) { g.strokeStyle = "rgba(240,205,100,.85)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R + 6, 0, 7); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,.30)"; g.beginPath(); g.ellipse(x + 3, y + 7, R, R * 0.95, 0, 0, 7); g.fill();
    g.fillStyle = c.canto; g.beginPath(); g.arc(x, y + 3.5, R, 0, 7); g.fill();
    const gr = g.createRadialGradient(x - 9, y - 11, 3, x, y, R);
    gr.addColorStop(0, c.luz); gr.addColorStop(1, c.base);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = "#faf6f0"; g.lineWidth = 3.4; g.beginPath(); g.arc(x, y, R * 0.72, 0, 7); g.stroke();
    g.strokeStyle = "rgba(250,246,240,.55)"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, R * 0.9, 0, 7); g.stroke();
    g.fillStyle = "#faf6f0"; g.font = "800 22px 'Plus Jakarta Sans',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(String(num), x, y + 1);
  }
  function balon(g, x, y) {
    g.fillStyle = "rgba(0,0,0,.30)"; g.beginPath(); g.ellipse(x + 2.5, y + 5, RB, RB * 0.9, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(x - 5, y - 6, 2, x, y, RB);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#d9d2c3");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, RB, 0, 7); g.fill();
    g.strokeStyle = "#3a2a1e"; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = "#3a2a1e";
    const pent = (cx, cy, r, a0) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = a0 + i * 2 * Math.PI / 5; g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); g.fill(); };
    pent(x, y, 6.2, -Math.PI / 2);
    g.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      g.beginPath(); g.moveTo(x + 6.2 * Math.cos(a), y + 6.2 * Math.sin(a)); g.lineTo(x + 11.5 * Math.cos(a), y + 11.5 * Math.sin(a)); g.stroke();
      pent(x + 15 * Math.cos(a + 0.63), y + 15 * Math.sin(a + 0.63), 3.4, a + 0.63 + Math.PI / 2);
    }
  }

  App.chapasFisica = { simular, jugadaMaquina, saque, NIVELES, fijaNivel: (n) => { nivel = n; } }; // expuesto para las pruebas

  /* ---------- juego ---------- */
  App.registrar({
    id: "chapas",
    solo: true,
    nombre: "Chapas",
    icono: "",
    color: "linear-gradient(140deg,#2e6f40,#b5532f)",
    desc: "Fútbol de chapas: tira, rebota y marca.",
    reglas: [
      "Cada bando tiene <b>5 chapas</b> y hay un balón cosido en el centro. Vuestro campo se ve con vuestras chapas <b>abajo</b>.",
      "Es un <b>tiro por turno</b>: arrastra hacia atrás una chapa tuya, como un tirachinas. Cuanto más estires, más fuerte sale; la flecha dorada marca la dirección.",
      "Al soltar, todo rueda, choca y rebota en las paredes y en los postes hasta que se para.",
      "Mete el balón en la portería de arriba. Tras un gol, <b>saca el que lo ha encajado</b> y las chapas vuelven a su sitio.",
      "<b>Gana el primero en llegar a 3 goles.</b> Contra la máquina puedes elegir nivel: fácil, normal o difícil.",
    ],
    iniciar(ctx) {
      let A = null, cur = null, raf = 0, grito = 0, cache = null, vivo = true;
      let sel = null, punt = null;
      const ptos = (e) => e.marc;
      const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

      const cfg = {
        fichas: COL.map((c) => `<span style="width:22px;height:22px;border-radius:50%;background:${c.base};display:inline-block;box-shadow:inset 0 0 0 3px ${c.base},inset 0 0 0 5px #faf6f0,0 2px 0 ${c.canto}"></span>`),
        puntos: ptos,
        get retardo() { return A && !A.hecha ? Math.max(700, (A.frames.length - Math.floor((performance.now() - A.t0) / 16.7)) * 16.7 + 600) : 900; },
        bot: (e, q) => jugadaMaquina(e, q),
        textoTurno: () => "Tu turno · Arrastra y suelta",
        inicial: () => ({ turno: 0, pos: saque(), marc: [0, 0], gol: null }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien || mov.k == null || Math.floor(mov.k / 5) !== quien) return;
          let res;
          if (cache && cache.mov === mov) res = cache.res; else res = simular(e.pos, mov.k, mov.vx, mov.vy, true);
          cache = null;
          let pos = res.pos, gol = res.gol;
          if (mov.r) { pos = mov.r.pos; gol = mov.r.gol; }
          A = { frames: res.frames, t0: performance.now(), hecha: false, gol, k: mov.k };
          grito = 0;
          if (gol >= 0) { e.marc[gol]++; e.pos = saque(); e.turno = 1 - gol; e.gol = gol; }
          else { e.pos = pos; e.turno = 1 - quien; e.gol = null; }
          A.fin = e.pos;
        },
        fin(e) {
          const g = e.marc.findIndex((m) => m >= META);
          return g >= 0 ? { ganador: g, texto: `Final: ${e.marc[0]} - ${e.marc[1]}` } : null;
        },
        pintar(el, e, api) {
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const solo = !!ctx.solo;
          const lado = App.ladoTablero(el, TH / TW + (solo ? 0.17 : 0.09));
          const ancho = Math.floor(lado), alto = Math.floor(lado * TH / TW);
          el.innerHTML = `<div class="ch-zona">
            <div class="ch-lienzo" style="width:${ancho}px;height:${alto}px"><canvas width="${Math.round(ancho * dpr)}" height="${Math.round(alto * dpr)}" style="width:${ancho}px;height:${alto}px" role="img" aria-label="Campo de chapas. Marcador ${e.marc[0]} a ${e.marc[1]}."></canvas></div>
            <p class="ch-nota">Desliza para apuntar, suelta para golpear</p>
            ${solo ? `<div class="ch-niv" role="group" aria-label="Nivel de la máquina"><span>Máquina:</span>${Object.keys(NIVELES).map((k) => `<button class="chip" data-n="${k}" aria-pressed="${k === nivel}">${NIVELES[k].nombre}</button>`).join("")}</div>` : ""}
          </div>`;
          const cv = el.querySelector("canvas"), lienzo = el.querySelector(".ch-lienzo");
          const base = fondo(cv.getContext("2d"), ancho, dpr);
          const giro = api.yo === 1;
          cur = { cv, base, e, api, dpr, ancho, giro, lienzo };
          el.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => {
            nivel = b.dataset.n; try { localStorage.setItem("jm_chapas_nivel", nivel); } catch (er) { /* nada */ }
            el.querySelectorAll("[data-n]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          }));
          const toW = (ev) => {
            const r = cv.getBoundingClientRect(), k = TW / r.width;
            let x = (ev.clientX - r.left) * k - F, y = (ev.clientY - r.top) * k - F;
            if (giro) { x = W - x; y = H - y; }
            return [x, y];
          };
          const libre = () => api.miTurno && (!A || A.hecha);
          cv.onpointerdown = (ev) => {
            if (!libre()) { if (api.miTurno) api.aviso("Espera a que se paren las chapas"); return; }
            const [x, y] = toW(ev);
            let mejor = -1, md = R + 16;
            for (let k = api.yo * 5; k < api.yo * 5 + 5; k++) { const d = Math.hypot(e.pos[k][0] - x, e.pos[k][1] - y); if (d < md) { md = d; mejor = k; } }
            if (mejor < 0) return;
            sel = mejor; punt = [x, y];
            try { cv.setPointerCapture(ev.pointerId); } catch (er) { /* nada */ }
            ev.preventDefault(); api.vibrar(8); pinta();
          };
          cv.onpointermove = (ev) => { if (sel == null) return; punt = toW(ev); ev.preventDefault(); pinta(); };
          const suelta = (ev, cancela) => {
            if (sel == null) return;
            const k = sel; sel = null;
            const [cx, cy] = e.pos[k];
            const dx = cx - punt[0], dy = cy - punt[1], d = Math.hypot(dx, dy);
            punt = null;
            if (cancela || d < ZONA_MUERTA) { pinta(); return; }
            const v = VMIN + Math.min(1, d / DRAG) * (VMAX - VMIN);
            const mov = { k, vx: Math.round(dx / d * v * 10) / 10, vy: Math.round(dy / d * v * 10) / 10 };
            const res = simular(e.pos, k, mov.vx, mov.vy, true);
            mov.r = { pos: res.pos, gol: res.gol };
            cache = { mov, res };
            api.sonido.toc(); api.vibrar(20);
            api.jugar(mov);
          };
          cv.onpointerup = (ev) => suelta(ev, false);
          cv.onpointercancel = (ev) => suelta(ev, true);
          pinta();
          if (A && !A.hecha && !raf) raf = requestAnimationFrame(tick);
        },
      };

      function pos() {
        if (A && !A.hecha) {
          const i = Math.min(A.frames.length - 1, Math.max(0, Math.floor((performance.now() - A.t0) / 16.7)));
          const f = A.frames[i], p = [];
          for (let j = 0; j < 11; j++) p.push([f[2 * j], f[2 * j + 1]]);
          return p;
        }
        return cur.e.pos;
      }
      function pinta() {
        if (!cur || !vivo) return;
        const { cv, base, e, api, dpr, ancho, giro } = cur;
        const g = cv.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, cv.width, cv.height);
        g.drawImage(base, 0, 0);
        const k = cv.width / TW;
        g.setTransform(k, 0, 0, k, 0, 0);
        const P = pos();
        const S = (p) => (giro ? [W - p[0] + F, H - p[1] + F] : [p[0] + F, p[1] + F]);
        const anim = A && !A.hecha;
        const puedo = api.miTurno && !anim;
        // orden por profundidad
        const orden = [...Array(11).keys()].sort((a, b) => S(P[a])[1] - S(P[b])[1]);
        for (const i of orden) {
          const [x, y] = S(P[i]);
          if (i === 10) balon(g, x, y);
          else chapa(g, x, y, i < 5 ? 0 : 1, (i % 5) + 1, puedo && Math.floor(i / 5) === api.yo && sel == null);
        }
        if (sel != null && punt) {
          const [cx, cy] = S(P[sel]);
          const dx = P[sel][0] - punt[0], dy = P[sel][1] - punt[1];
          const d = Math.hypot(dx, dy), pot = Math.min(1, d / DRAG);
          // dirección en pantalla
          const sx = giro ? -dx : dx, sy = giro ? -dy : dy, sl = Math.hypot(sx, sy) || 1, ux = sx / sl, uy = sy / sl;
          // halo y anillo de tensión
          g.fillStyle = "rgba(240,200,80,.35)"; g.beginPath(); g.arc(cx, cy, R + 8, 0, 7); g.fill();
          g.strokeStyle = "#e0a82e"; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy, R + 7 + pot * 16, 0, 7); g.stroke();
          g.strokeStyle = "rgba(255,240,200,.85)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 7 + pot * 16, -Math.PI / 2, -Math.PI / 2 + pot * 2 * Math.PI); g.stroke();
          // goma del tirachinas
          const px = cx - ux * Math.min(d, DRAG * 1.4), py = cy - uy * Math.min(d, DRAG * 1.4);
          g.strokeStyle = "rgba(250,246,240,.7)"; g.lineWidth = 3; g.setLineDash([]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
          g.fillStyle = "rgba(250,246,240,.9)"; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill();
          // flecha discontinua dorada
          if (d >= ZONA_MUERTA) {
            const len = 50 + pot * 210, x2 = cx + ux * (R + len), y2 = cy + uy * (R + len);
            g.strokeStyle = "#e8b93e"; g.lineWidth = 5; g.lineCap = "round"; g.setLineDash([13, 10]);
            g.beginPath(); g.moveTo(cx + ux * (R + 4), cy + uy * (R + 4)); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]);
            g.fillStyle = "#e8b93e"; g.beginPath();
            g.moveTo(x2 + ux * 16, y2 + uy * 16); g.lineTo(x2 - uy * 11, y2 + ux * 11); g.lineTo(x2 + uy * 11, y2 - ux * 11); g.closePath(); g.fill();
          }
        }
      }
      function tick() {
        raf = 0;
        if (!vivo || !cur) return;
        pinta();
        if (A && !A.hecha) {
          if ((performance.now() - A.t0) / 16.7 >= A.frames.length - 1) {
            A.hecha = true; pinta();
            if (A.gol >= 0) {
              if (A.gol === cur.api.yo) ctx.sonido.gana(); else ctx.sonido.pierde();
              const nm = cur.api.nombre(A.gol);
              const b = document.createElement("div"); b.className = "ch-gol"; b.setAttribute("role", "status");
              b.textContent = A.gol === cur.api.yo ? "¡Gol tuyo!" : `¡Gol de ${nm}!`;
              cur.lienzo.appendChild(b); setTimeout(() => b.remove(), 2000);
            }
            if (cur.api.miTurno) { ctx.sonido.turno(); }
            return;
          }
          raf = requestAnimationFrame(tick);
        }
      }
      const off = App.turnos(ctx, cfg);
      return () => { vivo = false; stop(); off && off(); };
    },
  });
})();
