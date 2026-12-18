/* ============================================================
   Puntos y cajas — por turnos se traza una raya entre dos puntos.
   Quien cierra una caja se la queda y vuelve a jugar.
   Gana quien tenga más cajas al final.
   ============================================================ */
(function () {
  "use strict";
  const COL = ["#ff4f6d", "#4d7cff", "#1fb58f", "#ffb300"];
  App.util.css("cajas", `
.cj{background:var(--marfil);border-radius:22px;box-shadow:0 6px 0 rgba(42,29,21,.15),0 14px 26px rgba(42,29,21,.2);padding:6px;touch-action:manipulation}
.cj svg{display:block;width:100%;height:auto}
.cj .hit{fill:transparent;cursor:pointer}
.cj .hit:hover+.ln.libre{stroke:#e4d9ee}
.cj .ln{stroke-linecap:round;stroke-width:9}
.cj .ln.libre{stroke:#f1eaf6;stroke-dasharray:2 16}
.cj .ln.ult{animation:late .9s 2}
.cj .pt{fill:#2a1d15}
.cj .caja{animation:sale .3s cubic-bezier(.2,1.4,.5,1);transform-box:fill-box;transform-origin:center}
.cj text{font-weight:800;font-family:inherit;fill:#fff;text-anchor:middle;dominant-baseline:central}
`);

  function botCajas(e, n) {
    const lados = (r, c) => [e.h[r][c], e.h[r + 1][c], e.v[r][c], e.v[r][c + 1]].filter((x) => x != null).length;
    const libres = [];
    for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) if (e.h[r][c] == null) libres.push({ t: "h", r, c });
    for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) if (e.v[r][c] == null) libres.push({ t: "v", r, c });
    const ady = (m) => (m.t === "h" ? [[m.r - 1, m.c], [m.r, m.c]] : [[m.r, m.c - 1], [m.r, m.c]]).filter(([r, c]) => r >= 0 && c >= 0 && r < n && c < n);
    const cierran = libres.filter((m) => ady(m).some(([r, c]) => lados(r, c) === 3));
    if (cierran.length) return App.ia.azar(cierran);
    return App.ia.mejor(libres, (m) => -ady(m).filter(([r, c]) => lados(r, c) === 2).length * 10 + Math.random());
  }

  App.registrar({
    id: "cajas",
    solo: true,
    jugadores: [2, 4],
    nombre: "Puntos y cajas",
    icono: "🔲",
    color: "linear-gradient(140deg,#1fd1a5,#4d7cff)",
    desc: "Traza rayas, cierra cajas y quédatelas.",
    reglas: ["Por turnos, toca entre dos puntos vecinos para trazar una raya.", "Si con tu raya cierras los 4 lados de una caja, la caja es tuya (se pinta de tu color) y <b>vuelves a jugar</b>.", "Cuidado con poner el tercer lado de una caja: el otro la cerrará.", "Cuando no quedan rayas, gana quien tenga <b>más cajas</b>."],
    opciones: [{ id: "n", nombre: "Tamaño", valores: [[4, "4×4 (rápida)"], [5, "5×5"], [6, "6×6 (larga)"]] }],
    preparar(op) { return { n: +op.n || 5 }; },
    iniciar(ctx) {
      const n = ctx.config.n || 5;
      const ini = (s) => (String(s || "?").trim()[0] || "?").toUpperCase();
      return App.turnos(ctx, {
        fichas: COL.slice(0, 2).map((c) => `<span style="width:20px;height:20px;border-radius:6px;background:${c};display:inline-block"></span>`),
        bot: (e) => botCajas(e, n),
        textoTurno: () => "Te toca: traza una raya",
        puntos: (e) => Array.from({ length: ctx.jugadores.length }, (_, j) => j).map((j) => e.cajas.filter((c) => c === j).length),
        inicial: () => ({
          turno: 0,
          h: Array.from({ length: n + 1 }, () => Array(n).fill(null)), // rayas horizontales [fila][col]
          v: Array.from({ length: n }, () => Array(n + 1).fill(null)), // rayas verticales [fila][col]
          cajas: Array(n * n).fill(null),
          ult: null,
        }),
        aplicar(e, mov, quien) {
          const m = mov.t === "h" ? e.h : e.v;
          if (e.turno !== quien || m[mov.r][mov.c] != null) return;
          m[mov.r][mov.c] = quien;
          e.ult = mov;
          let cerro = 0;
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            const i = r * n + c;
            if (e.cajas[i] == null && e.h[r][c] != null && e.h[r + 1][c] != null && e.v[r][c] != null && e.v[r][c + 1] != null) { e.cajas[i] = quien; cerro++; }
          }
          e.cerro = cerro;
          if (!cerro) e.turno = (quien + 1) % ctx.jugadores.length;
        },
        fin(e) {
          if (e.cajas.some((c) => c == null)) return null;
          const np = ctx.jugadores.length;
          const cs = Array.from({ length: np }, (_, j) => e.cajas.filter((c) => c === j).length);
          const mx = Math.max(...cs), tops = cs.map((c, j) => (c === mx ? j : -1)).filter((j) => j >= 0);
          const texto = cs.join(" - ") + " cajas.";
          if (np === 2) return { ganador: tops.length === 2 ? -1 : tops[0], texto: `${cs[0]} cajas contra ${cs[1]}.` };
          return { ganador: tops[0], ganadores: tops, empate: tops.length > 1, texto };
        },
        pintar(el, e, api) {
          const P = 100, M = 22, W = n * P + 2 * M;
          const x = (c) => M + c * P, y = (r) => M + r * P;
          const nom = Array.from({ length: api.n }, (_, i) => api.nombre(i));
          const ult = (t, r, c) => e.ult && e.ult.t === t && e.ult.r === r && e.ult.c === c;
          let s = "";
          e.cajas.forEach((j, i) => {
            if (j == null) return;
            const r = Math.floor(i / n), c = i % n;
            s += `<g class="caja"><rect x="${x(c) + 8}" y="${y(r) + 8}" width="${P - 16}" height="${P - 16}" rx="14" fill="${COL[j]}"/><text x="${x(c) + P / 2}" y="${y(r) + P / 2}" font-size="40">${api.esc(ini(nom[j] === "Tú" ? ctx.yo.nombre : nom[j]))}</text></g>`;
          });
          for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) {
            const j = e.h[r][c];
            s += `<rect class="hit" data-t="h" data-r="${r}" data-c="${c}" x="${x(c) + 10}" y="${y(r) - 24}" width="${P - 20}" height="48"/>`;
            s += `<line class="ln ${j == null ? "libre" : ""} ${ult("h", r, c) ? "ult" : ""}" x1="${x(c) + 12}" y1="${y(r)}" x2="${x(c + 1) - 12}" y2="${y(r)}" ${j != null ? `stroke="${COL[j]}"` : ""} pointer-events="none"/>`;
          }
          for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) {
            const j = e.v[r][c];
            s += `<rect class="hit" data-t="v" data-r="${r}" data-c="${c}" x="${x(c) - 24}" y="${y(r) + 10}" width="48" height="${P - 20}"/>`;
            s += `<line class="ln ${j == null ? "libre" : ""} ${ult("v", r, c) ? "ult" : ""}" x1="${x(c)}" y1="${y(r) + 12}" x2="${x(c)}" y2="${y(r + 1) - 12}" ${j != null ? `stroke="${COL[j]}"` : ""} pointer-events="none"/>`;
          }
          for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) s += `<circle class="pt" cx="${x(c)}" cy="${y(r)}" r="9"/>`;
          const lado = App.ladoTablero(el);
          el.innerHTML = `<div class="cj" style="width:${lado}px"><svg viewBox="0 0 ${W} ${W}">${s}</svg></div>`;
          el.querySelectorAll(".hit").forEach((h) => (h.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const mov = { t: h.dataset.t, r: +h.dataset.r, c: +h.dataset.c };
            if ((mov.t === "h" ? e.h : e.v)[mov.r][mov.c] != null) return;
            api.vibrar(12);
            api.jugar(mov);
            if (e.cerro) { api.sonido.bien(); api.aviso(e.cerro > 1 ? `¡${e.cerro} cajas! Repites` : "¡Caja! Repites", 1200); }
            else api.sonido.toc();
          }));
        },
      });
    },
  });
})();
