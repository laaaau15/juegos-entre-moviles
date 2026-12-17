/* ============================================================
   Ajedrez — reglas completas: enroque, comer al paso, coronar
   (eliges la pieza), jaque, jaque mate y tablas por ahogado o por
   no quedar piezas para dar mate. Blancas = el que empieza.
   ============================================================ */
(function () {
  "use strict";
  const N = 8;
  const GLIFO = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" };
  const NOMBRE = { Q: "Dama", R: "Torre", B: "Alfil", N: "Caballo" };
  App.util.css("ajedrez", `
.aj{background:#2a1b3d;border-radius:18px;padding:6px;box-shadow:0 6px 0 #160d22,0 14px 26px rgba(42,27,61,.3);display:grid;grid-template-columns:repeat(${N},1fr)}
.aj-c{aspect-ratio:1;border:0;padding:0;display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;font-family:"DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols 2",serif}
.aj-c.cl{background:#ffe9cf}
.aj-c.os{background:#e08a5c}
.aj-c:nth-child(1){border-top-left-radius:12px}.aj-c:nth-child(8){border-top-right-radius:12px}.aj-c:nth-child(57){border-bottom-left-radius:12px}.aj-c:nth-child(64){border-bottom-right-radius:12px}
.aj-p{font-size:calc(var(--lado) / 8 * .78);line-height:1;transition:transform .12s}
.aj-p.w{color:#fff;text-shadow:0 0 1px #2a1b3d,0 0 1px #2a1b3d,1px 1px 0 #2a1b3d,-1px -1px 0 #2a1b3d,1px -1px 0 #2a1b3d,-1px 1px 0 #2a1b3d,0 3px 0 rgba(42,27,61,.35)}
.aj-p.b{color:#2a1b3d;text-shadow:0 0 1px #fff,0 3px 0 rgba(42,27,61,.25)}
.aj-c.sel .aj-p{transform:scale(1.15) translateY(-3px)}
.aj-c.sel{box-shadow:inset 0 0 0 3px var(--mostaza)}
.aj-c.ult{box-shadow:inset 0 0 0 100px rgba(255,201,60,.35)}
.aj-c.jaque{box-shadow:inset 0 0 0 100px rgba(255,79,109,.55)}
.aj-c.dest::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(42,27,61,.28)}
.aj-c.dest.come::after{width:86%;height:86%;background:none;border:4px solid rgba(42,27,61,.3)}
.aj-coord{position:absolute;left:3px;top:1px;font-size:.55rem;font-weight:800;opacity:.45;font-family:inherit}
`);

  const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const color = (p) => p && p[0];
  const otro = (c) => (c === "w" ? "b" : "w");

  function atacada(g, x, y, por) {
    // ¿la casilla (x,y) está atacada por el color «por»?
    const d = por === "w" ? 1 : -1; // los peones blancos atacan hacia arriba (y menor)
    for (const dx of [-1, 1]) { const a = x + dx, b = y + d; if (dentro(a, b) && g[b][a] === por + "P") return true; }
    for (const [dx, dy] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) { const a = x + dx, b = y + dy; if (dentro(a, b) && g[b][a] === por + "N") return true; }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (dentro(a, b) && g[b][a] === por + "K") return true; }
    const rayos = [[[1, 0], [-1, 0], [0, 1], [0, -1]], [[1, 1], [1, -1], [-1, 1], [-1, -1]]];
    for (let t = 0; t < 2; t++) for (const [dx, dy] of rayos[t]) {
      let a = x + dx, b = y + dy;
      while (dentro(a, b)) {
        const p = g[b][a];
        if (p) { if (color(p) === por && (p[1] === "Q" || p[1] === (t ? "B" : "R"))) return true; break; }
        a += dx; b += dy;
      }
    }
    return false;
  }
  function rey(g, c) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === c + "K") return [x, y]; return null; }
  const enJaque = (g, c) => { const r = rey(g, c); return r && atacada(g, r[0], r[1], otro(c)); };

  function pseudo(e, c) {
    const g = e.g, r = [];
    const add = (x, y, a, b, extra) => r.push({ f: [x, y], t: [a, b], ...extra });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = g[y][x]; if (color(p) !== c) continue;
      const t = p[1];
      if (t === "P") {
        const d = c === "w" ? -1 : 1, ini = c === "w" ? 6 : 1, fin = c === "w" ? 0 : 7;
        if (dentro(x, y + d) && !g[y + d][x]) {
          add(x, y, x, y + d, y + d === fin ? { co: 1 } : {});
          if (y === ini && !g[y + 2 * d][x]) add(x, y, x, y + 2 * d, { dos: 1 });
        }
        for (const dx of [-1, 1]) {
          const a = x + dx, b = y + d; if (!dentro(a, b)) continue;
          if (g[b][a] && color(g[b][a]) !== c) add(x, y, a, b, b === fin ? { co: 1 } : {});
          if (e.ep && e.ep[0] === a && e.ep[1] === b) add(x, y, a, b, { ep: 1 });
        }
      } else if (t === "N" || t === "K") {
        const ds = t === "N" ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [dx, dy] of ds) { const a = x + dx, b = y + dy; if (dentro(a, b) && color(g[b][a]) !== c) add(x, y, a, b); }
        if (t === "K") {
          const fila = c === "w" ? 7 : 0;
          if (y === fila && x === 4 && !atacada(g, 4, fila, otro(c))) {
            if (e.enr[c + "K"] && !g[fila][5] && !g[fila][6] && g[fila][7] === c + "R" && !atacada(g, 5, fila, otro(c)) && !atacada(g, 6, fila, otro(c))) add(x, y, 6, fila, { enr: "K" });
            if (e.enr[c + "Q"] && !g[fila][3] && !g[fila][2] && !g[fila][1] && g[fila][0] === c + "R" && !atacada(g, 3, fila, otro(c)) && !atacada(g, 2, fila, otro(c))) add(x, y, 2, fila, { enr: "Q" });
          }
        }
      } else {
        const ds = t === "R" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === "B" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [dx, dy] of ds) {
          let a = x + dx, b = y + dy;
          while (dentro(a, b)) { if (color(g[b][a]) === c) break; add(x, y, a, b); if (g[b][a]) break; a += dx; b += dy; }
        }
      }
    }
    return r;
  }
  function mover(e, m, corona) {
    const g = e.g, [x, y] = m.f, [a, b] = m.t, p = g[y][x], c = color(p);
    const comida = g[b][a] || (m.ep ? g[y][a] : null);
    g[b][a] = m.co ? c + (corona || "Q") : p;
    g[y][x] = null;
    if (m.ep) g[y][a] = null;
    if (m.enr === "K") { g[b][5] = g[b][7]; g[b][7] = null; }
    if (m.enr === "Q") { g[b][3] = g[b][0]; g[b][0] = null; }
    if (p[1] === "K") { e.enr[c + "K"] = false; e.enr[c + "Q"] = false; }
    const quita = (xx, yy) => { if (xx === 0 && yy === 7) e.enr.wQ = false; if (xx === 7 && yy === 7) e.enr.wK = false; if (xx === 0 && yy === 0) e.enr.bQ = false; if (xx === 7 && yy === 0) e.enr.bK = false; };
    quita(x, y); quita(a, b);
    e.ep = m.dos ? [x, (y + b) / 2] : null;
    return comida;
  }
  const copia = (e) => ({ g: e.g.map((f) => f.slice()), enr: { ...e.enr }, ep: e.ep });
  function legales(e, c) {
    return pseudo(e, c).filter((m) => { const s = copia(e); mover(s, m); return !enJaque(s.g, c); });
  }
  function sinMaterial(g) {
    const ps = g.flat().filter(Boolean).filter((p) => p[1] !== "K");
    return ps.length === 0 || (ps.length === 1 && (ps[0][1] === "B" || ps[0][1] === "N"));
  }

  const VAL = { P: 1, N: 3.1, B: 3.2, R: 5, Q: 9, K: 0 };
  function botAjedrez(e0, q) {
    const c0 = q === 0 ? "w" : "b";
    const val = (g) => {
      let s = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const p = g[y][x]; if (!p) continue;
        let v = VAL[p[1]];
        const cen = 1 - (Math.abs(x - 3.5) + Math.abs(y - 3.5)) / 7;
        if (p[1] === "P") v += 0.06 * (p[0] === "w" ? 6 - y : y - 1) + 0.05 * cen;
        else if (p[1] === "N" || p[1] === "B") v += 0.25 * cen;
        s += p[0] === c0 ? v : -v;
      }
      return s;
    };
    const piezas = e0.g.flat().filter(Boolean).length;
    const prof = piezas <= 10 ? 3 : 2;
    function mm(e, c, d, a, b) {
      const ls = legales(e, c);
      if (!ls.length) return enJaque(e.g, c) ? (c === c0 ? -1000 - d : 1000 + d) : 0;
      if (d === 0) return val(e.g);
      ls.sort((m1, m2) => (e.g[m2.t[1]][m2.t[0]] ? 1 : 0) - (e.g[m1.t[1]][m1.t[0]] ? 1 : 0));
      let m = c === c0 ? -Infinity : Infinity;
      for (const mv of ls) {
        const s = copia(e); mover(s, mv, "Q");
        const v = mm(s, otro(c), d - 1, a, b);
        if (c === c0) { m = Math.max(m, v); a = Math.max(a, m); } else { m = Math.min(m, v); b = Math.min(b, m); }
        if (a >= b) break;
      }
      return m;
    }
    const ls = legales(e0, c0);
    if (!ls.length) return null;
    const m = App.ia.mejor(ls, (mv) => { const s = copia(e0); mover(s, mv, "Q"); return mm(s, otro(c0), prof - 1, -Infinity, Infinity) + Math.random() * 0.08; });
    return { f: m.f, t: m.t, co: m.co ? "Q" : undefined };
  }

  App.registrar({
    id: "ajedrez",
    solo: true,
    nombre: "Ajedrez",
    icono: "♟️",
    color: "linear-gradient(140deg,#e08a5c,#2a1b3d)",
    desc: "El clásico, con todas sus reglas.",
    reglas: [
      "Blancas contra negras; empiezan las blancas. Tus piezas salen siempre abajo.",
      "<b>Peón ♟</b>: avanza 1 (o 2 en su primer movimiento) y come en diagonal. Si llega al final, se convierte en la pieza que elijas.",
      "<b>Caballo ♞</b>: salta en forma de L. <b>Alfil ♝</b>: en diagonal. <b>Torre ♜</b>: en línea recta. <b>Dama ♛</b>: como torre y alfil a la vez. <b>Rey ♚</b>: una casilla en cualquier dirección.",
      "Si el rey está amenazado es <b>jaque</b> (su casilla se pone roja) y hay que salvarlo. Si no hay forma, es <b>jaque mate</b> y se pierde.",
      "Toca una pieza y verás los puntos adonde puede ir. El enroque se hace moviendo el rey dos casillas hacia la torre.",
      "Si quien juega no tiene movimientos pero no está en jaque, es <b>tablas</b> (empate).",
    ],
    iniciar(ctx) {
      let sel = null;
      return App.turnos(ctx, {
        fichas: ['<span style="font-size:1.4rem;color:#fff;text-shadow:0 0 2px #2a1b3d,0 0 2px #2a1b3d">♚</span>', '<span style="font-size:1.4rem;color:#2a1b3d">♚</span>'],
        bot: (e, q) => botAjedrez(e, q),
        textoTurno: (e) => (enJaque(e.g, e.turno === 0 ? "w" : "b") ? "¡Estás en jaque!" : "Te toca mover"),
        inicial: () => {
          const fila = "RNBQKBNR".split("");
          const g = Array.from({ length: N }, () => Array(N).fill(null));
          fila.forEach((t, x) => { g[0][x] = "b" + t; g[7][x] = "w" + t; g[1][x] = "bP"; g[6][x] = "wP"; });
          return { turno: 0, g, enr: { wK: true, wQ: true, bK: true, bQ: true }, ep: null, ult: null };
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          const c = quien === 0 ? "w" : "b";
          const m = legales(e, c).find((l) => l.f[0] === mov.f[0] && l.f[1] === mov.f[1] && l.t[0] === mov.t[0] && l.t[1] === mov.t[1]);
          if (!m) return;
          e.comio = !!mover(e, m, mov.co);
          e.ult = [m.f, m.t];
          e.turno = 1 - quien;
        },
        fin(e) {
          const c = e.turno === 0 ? "w" : "b";
          if (sinMaterial(e.g)) return { ganador: -1, texto: "Tablas: no quedan piezas para dar mate." };
          if (legales(e, c).length) return null;
          if (enJaque(e.g, c)) return { ganador: 1 - e.turno, texto: "¡Jaque mate!" };
          return { ganador: -1, texto: "Tablas por rey ahogado." };
        },
        pintar(el, e, api) {
          const c = api.yo === 0 ? "w" : "b";
          const leg = api.miTurno ? legales(e, c) : [];
          if (sel && !leg.some((m) => m.f[0] === sel[0] && m.f[1] === sel[1])) sel = null;
          const dest = new Map();
          if (sel) leg.filter((m) => m.f[0] === sel[0] && m.f[1] === sel[1]).forEach((m) => dest.set(m.t.join(","), m));
          const turnoC = e.turno === 0 ? "w" : "b";
          const jq = enJaque(e.g, turnoC) ? rey(e.g, turnoC).join(",") : null;
          const ult = new Set(e.ult ? e.ult.map((p) => p.join(",")) : []);
          const giro = api.yo === 1;
          const lado = App.ladoTablero(el);
          let h = "";
          for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
            const y = giro ? N - 1 - i : i, x = giro ? N - 1 - k : k, kk = x + "," + y, p = e.g[y][x];
            h += `<button class="aj-c ${(x + y) % 2 ? "os" : "cl"} ${sel && sel[0] === x && sel[1] === y ? "sel" : ""} ${dest.has(kk) ? "dest" + (p ? " come" : "") : ""} ${ult.has(kk) ? "ult" : ""} ${jq === kk ? "jaque" : ""}" data-x="${x}" data-y="${y}" aria-label="Casilla">${
              p ? `<span class="aj-p ${p[0]}">${GLIFO[p[1]]}\uFE0E</span>` : ""}</button>`;
          }
          el.innerHTML = `<div class="aj" style="width:${lado}px;--lado:${lado}px">${h}</div>`;
          el.querySelectorAll(".aj-c").forEach((b) => (b.onclick = async () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const x = +b.dataset.x, y = +b.dataset.y, kk = x + "," + y;
            if (dest.has(kk)) {
              const m = dest.get(kk);
              let co;
              if (m.co) {
                co = await ctx.dialogo("<h3>¿En qué se convierte tu peón?</h3>", ["Q", "R", "B", "N"].map((t) => ({ txt: GLIFO[t] + " " + NOMBRE[t], valor: t, clase: t === "Q" ? "tomate" : "" })));
              }
              sel = null;
              const hay = e.g[y][x] || m.ep;
              api.jugar({ f: m.f, t: m.t, co });
              if (hay) { api.sonido.bien(); api.vibrar(30); } else { api.sonido.toc(); api.vibrar(12); }
              return;
            }
            if (color(e.g[y][x]) === c) {
              if (!leg.some((m) => m.f[0] === x && m.f[1] === y)) { api.aviso(enJaque(e.g, c) ? "Esa pieza no salva al rey del jaque" : "Esa pieza no puede moverse"); return; }
              sel = [x, y]; api.sonido.toc(); api.refrescar(); return;
            }
            if (sel) { sel = null; api.refrescar(); }
          }));
        },
      });
    },
  });
})();
