/* ============================================================
   Damas (reglas españolas)
   - Los peones avanzan en diagonal una casilla y solo comen hacia
     delante. Al llegar al final se coronan y son damas.
   - Las damas vuelan: se mueven y comen a cualquier distancia.
   - Comer es obligatorio y hay que comer el máximo de fichas.
   - Pierde quien se queda sin jugadas.
   ============================================================ */
(function () {
  "use strict";
  const N = 8;
  App.util.css("damas", `
.dm{background:linear-gradient(160deg,#d6a566,#b98443);border-radius:18px;padding:7px;box-shadow:inset 0 0 0 2px #8f6428,0 6px 0 #7a5420,0 12px 22px rgba(42,29,21,.3);display:grid;grid-template-columns:repeat(${N},1fr)}
.dm-c{aspect-ratio:1;border:0;padding:0;display:flex;align-items:center;justify-content:center;position:relative}
.dm-c.cl{background:#fbefe0}
.dm-c.os{background:#a9622f;cursor:pointer}
.dm-c:first-child{border-top-left-radius:11px}
.dm-f{width:80%;height:80%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.05rem;transition:transform .15s}
.dm-f.j0{background:radial-gradient(circle at 35% 30%,#e3614a,#b4321f 62%);box-shadow:0 3px 0 #b02a45,inset 0 0 0 4px rgba(255,255,255,.25)}
.dm-f.j1{background:radial-gradient(circle at 35% 30%,#fff,#efe6f5 60%);box-shadow:0 3px 0 #b9a9c9,inset 0 0 0 4px rgba(0,0,0,.06)}
.dm-f.sel{transform:scale(1.12) translateY(-3px);outline:3px solid var(--mostaza);outline-offset:2px}
.dm-f.puede{animation:elige2 1.2s ease-in-out infinite}
@keyframes elige2{50%{box-shadow:0 3px 0 rgba(0,0,0,.25),0 0 0 4px rgba(255,201,60,.8)}}
.dm-c.dest::after{content:"";width:34%;height:34%;border-radius:50%;background:var(--mostaza);box-shadow:0 0 0 4px rgba(255,201,60,.35)}
.dm-c.ult{box-shadow:inset 0 0 0 3px rgba(255,201,60,.9)}
.dm-c.comida::before{content:"✕";position:absolute;color:#b02a45;font-weight:800;font-size:1.2rem;opacity:.6}
`);

  const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const adelante = (j) => (j === 0 ? -1 : 1);

  function capturas(g, x0, y0, p) {
    const res = [];
    const comidas = new Set();
    function rec(x, y, path, caps) {
      let siguio = false;
      for (const [dx, dy] of DIAG) {
        if (!p.d && dy !== adelante(p.j)) continue; // los peones solo comen hacia delante
        if (!p.d) {
          const ax = x + dx, ay = y + dy, bx = x + 2 * dx, by = y + 2 * dy;
          if (!dentro(bx, by)) continue;
          const v = g[ay][ax];
          if (v && v.j !== p.j && !comidas.has(ax + "," + ay) && (!g[by][bx] || (bx === x0 && by === y0))) {
            comidas.add(ax + "," + ay);
            rec(bx, by, path.concat([[bx, by]]), caps.concat([[ax, ay]]));
            comidas.delete(ax + "," + ay);
            siguio = true;
          }
        } else {
          let ax = x + dx, ay = y + dy;
          while (dentro(ax, ay) && (!g[ay][ax] || (ax === x0 && ay === y0))) { ax += dx; ay += dy; }
          if (!dentro(ax, ay)) continue;
          const v = g[ay][ax];
          if (!v || v.j === p.j || comidas.has(ax + "," + ay)) continue;
          let bx = ax + dx, by = ay + dy;
          while (dentro(bx, by) && (!g[by][bx] || (bx === x0 && by === y0))) {
            comidas.add(ax + "," + ay);
            rec(bx, by, path.concat([[bx, by]]), caps.concat([[ax, ay]]));
            comidas.delete(ax + "," + ay);
            siguio = true;
            bx += dx; by += dy;
          }
        }
      }
      if (!siguio && caps.length) res.push({ path, caps });
    }
    rec(x0, y0, [[x0, y0]], []);
    return res;
  }
  function legales(g, j) {
    let todas = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = g[y][x]; if (p && p.j === j) todas.push(...capturas(g, x, y, p)); }
    if (todas.length) {
      const max = Math.max(...todas.map((m) => m.caps.length));
      return todas.filter((m) => m.caps.length === max);
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = g[y][x]; if (!p || p.j !== j) continue;
      for (const [dx, dy] of DIAG) {
        if (!p.d) { if (dy !== adelante(j)) continue; const a = x + dx, b = y + dy; if (dentro(a, b) && !g[b][a]) todas.push({ path: [[x, y], [a, b]], caps: [] }); }
        else { let a = x + dx, b = y + dy; while (dentro(a, b) && !g[b][a]) { todas.push({ path: [[x, y], [a, b]], caps: [] }); a += dx; b += dy; } }
      }
    }
    return todas;
  }
  const quedan = (g) => [0, 1].map((j) => g.flat().filter((p) => p && p.j === j).length);

  function simula(g, m, j) {
    const h = g.map((f) => f.map((p) => (p ? { ...p } : null)));
    const [x0, y0] = m.path[0], [x1, y1] = m.path[m.path.length - 1];
    const p = h[y0][x0];
    h[y0][x0] = null;
    m.caps.forEach(([a, b]) => (h[b][a] = null));
    if (!p.d && ((j === 0 && y1 === 0) || (j === 1 && y1 === N - 1))) p.d = true;
    h[y1][x1] = p;
    return h;
  }
  function botDamas(g0, q) {
    const val = (g) => {
      let s = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const p = g[y][x]; if (!p) continue;
        const v = p.d ? 3.2 : 1 + 0.06 * (p.j === 0 ? N - 1 - y : y);
        s += p.j === q ? v : -v;
      }
      return s;
    };
    function mm(g, j, d, a, b) {
      const ls = legales(g, j);
      if (!ls.length) return j === q ? -1000 - d : 1000 + d;
      if (d === 0) return val(g);
      let m = j === q ? -Infinity : Infinity;
      for (const mv of ls) {
        const v = mm(simula(g, mv, j), 1 - j, d - 1, a, b);
        if (j === q) { m = Math.max(m, v); a = Math.max(a, m); } else { m = Math.min(m, v); b = Math.min(b, m); }
        if (a >= b) break;
      }
      return m;
    }
    const ls = legales(g0, q);
    if (!ls.length) return null;
    const m = App.ia.mejor(ls, (mv) => mm(simula(g0, mv, q), 1 - q, 3, -Infinity, Infinity) + Math.random() * 0.2);
    return { path: m.path, caps: m.caps };
  }

  App.registrar({
    id: "damas",
    solo: true,
    nombre: "Damas",
    icono: "👑",
    color: "linear-gradient(140deg,#c9865a,#7a4fdb)",
    desc: "Reglas españolas: comer es obligatorio.",
    reglas: ["Cada uno tiene 12 fichas en las casillas oscuras. Se juega solo por las oscuras, en diagonal.", "Las fichas normales avanzan <b>una casilla en diagonal hacia delante</b>.", "Para <b>comer</b>, salta por encima de una ficha del otro que tengas al lado en diagonal (hacia delante) si detrás hay hueco. Si después puedes seguir saltando, sigues en la misma jugada.", "<b>Comer es obligatorio</b>, y si hay varias formas, hay que elegir la que coma más fichas. Las fichas que pueden comer parpadean.", "Si una ficha llega a la última fila, se corona y es <b>dama 👑</b>: se mueve y come en diagonal a cualquier distancia, hacia delante y hacia atrás.", "Toca tu ficha y luego la casilla amarilla adonde quieres ir. Gana quien deje al otro sin fichas o sin poder moverse."],
    iniciar(ctx) {
      let sel = null;
      return App.turnos(ctx, {
        fichas: ['<span style="width:22px;height:22px;border-radius:50%;background:#b4321f;display:inline-block"></span>',
                 '<span style="width:22px;height:22px;border-radius:50%;background:#fff;display:inline-block;box-shadow:inset 0 0 0 2px #ddd"></span>'],
        bot: (e, q) => botDamas(e.g, q),
        textoTurno: (e) => (legales(e.g, e.turno)[0] || { caps: [] }).caps.length ? "Te toca: ¡tienes que comer!" : "Te toca: mueve una ficha",
        puntos: (e) => quedan(e.g),
        inicial: () => {
          const g = Array.from({ length: N }, () => Array(N).fill(null));
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2 === 1) {
            if (y < 3) g[y][x] = { j: 1, d: false };
            if (y > 4) g[y][x] = { j: 0, d: false };
          }
          return { turno: 0, g, ult: null, comidas: [] };
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          const [x0, y0] = mov.path[0], [x1, y1] = mov.path[mov.path.length - 1];
          const p = e.g[y0][x0];
          if (!p || p.j !== quien) return;
          e.g[y0][x0] = null;
          mov.caps.forEach(([a, b]) => (e.g[b][a] = null));
          if (!p.d && ((quien === 0 && y1 === 0) || (quien === 1 && y1 === N - 1))) p.d = true;
          e.g[y1][x1] = p;
          e.ult = mov.path; e.comidas = mov.caps;
          e.turno = 1 - quien;
        },
        fin(e) {
          if (legales(e.g, e.turno).length) return null;
          return { ganador: 1 - e.turno, texto: quedan(e.g)[e.turno] ? "Se ha quedado sin jugadas." : "Se ha quedado sin fichas." };
        },
        pintar(el, e, api) {
          const leg = api.miTurno ? legales(e.g, api.yo) : [];
          const puede = new Set(leg.map((m) => m.path[0].join(",")));
          if (sel && !puede.has(sel)) sel = null;
          const destinos = new Map();
          leg.filter((m) => m.path[0].join(",") === sel).forEach((m) => destinos.set(m.path[m.path.length - 1].join(","), m));
          const ult = new Set((e.ult || []).map((c) => c.join(",")));
          const com = new Set((e.comidas || []).map((c) => c.join(",")));
          const giro = api.yo === 1; // cada uno ve sus fichas abajo
          const lado = App.ladoTablero(el);
          let h = "";
          for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
            const y = giro ? N - 1 - i : i, x = giro ? N - 1 - k : k, kk = x + "," + y, p = e.g[y][x];
            const os = (x + y) % 2 === 1;
            h += `<button class="dm-c ${os ? "os" : "cl"} ${destinos.has(kk) ? "dest" : ""} ${ult.has(kk) ? "ult" : ""} ${com.has(kk) && !p ? "comida" : ""}" data-k="${kk}" ${os ? "" : 'tabindex="-1"'} aria-label="Casilla">${p ? `<span class="dm-f j${p.j} ${sel === kk ? "sel" : ""} ${!sel && puede.has(kk) && leg[0].caps.length ? "puede" : ""}">${p.d ? "👑" : ""}</span>` : ""}</button>`;
          }
          el.innerHTML = `<div class="dm" style="width:${lado}px">${h}</div>`;
          el.querySelectorAll(".dm-c.os").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const kk = b.dataset.k;
            if (destinos.has(kk)) {
              const m = destinos.get(kk); sel = null;
              if (m.caps.length) { api.sonido.bien(); api.vibrar(40); } else { api.sonido.toc(); api.vibrar(12); }
              api.jugar({ path: m.path, caps: m.caps });
              return;
            }
            if (puede.has(kk)) { sel = kk; api.sonido.toc(); api.refrescar(); return; }
            const [x, y] = kk.split(",").map(Number);
            if (e.g[y][x] && e.g[y][x].j === api.yo && leg.length && leg[0].caps.length) api.aviso(`Tienes que comer${leg[0].caps.length > 1 ? " el máximo de fichas" : ""}`);
          }));
        },
      });
    },
  });
})();
