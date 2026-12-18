/* ============================================================
   4 en raya — 7 columnas × 6 filas. Toca una columna para soltar
   la ficha. Gana quien junte 4 en línea (también en diagonal).
   ============================================================ */
(function () {
  "use strict";
  const C = 7, F = 6;
  App.util.css("cuatro", `
.c4{position:relative;background:linear-gradient(160deg,#d6a566,#b98443);border-radius:22px;padding:8px;box-shadow:inset 0 0 0 2px #8f6428,inset 0 3px 0 rgba(255,255,255,.35),0 6px 0 #7a5420,0 12px 22px rgba(42,29,21,.3);display:grid;grid-template-columns:repeat(${C},1fr);gap:6px}
.c4-col{display:grid;grid-template-rows:repeat(${F},1fr);gap:6px;border:0;background:none;padding:0;cursor:pointer;border-radius:12px}
.c4-col:active{background:rgba(255,255,255,.12)}
.c4.bloq .c4-col{cursor:default}
.c4-h{aspect-ratio:1;border-radius:50%;background:#4a3322;box-shadow:inset 0 4px 0 rgba(0,0,0,.35);position:relative}
.c4-h.j0,.c4-h.j1{box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}
.c4-h.j0{background:radial-gradient(circle at 35% 30%,#e3614a,#b4321f 62%)}
.c4-h.j1{background:radial-gradient(circle at 35% 30%,#fbe7a8,#e0b24a 62%)}
.c4-h.ult{animation:cae .45s cubic-bezier(.4,1.6,.6,1)}
@keyframes cae{from{transform:translateY(calc(var(--d) * -112%))}}
.c4-h.gana::after{content:"";position:absolute;inset:22%;border-radius:50%;border:3px solid #fff;animation:late .8s infinite}
`);

  function ganadora(g) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let x = 0; x < C; x++) for (let y = 0; y < F; y++) {
      const v = g[x][y]; if (v == null) continue;
      for (const [dx, dy] of dirs) {
        const l = [[x, y]];
        for (let k = 1; k < 4; k++) { const a = x + dx * k, b = y + dy * k; if (a < 0 || b < 0 || a >= C || b >= F || g[a][b] !== v) break; l.push([a, b]); }
        if (l.length === 4) return { v, l };
      }
    }
    return null;
  }

  function ia4(g0, yo, prof) {
    const g = g0.map((c) => c.slice());
    const ventanas = [];
    for (let x = 0; x < C; x++) for (let y = 0; y < F; y++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      const l = []; for (let k = 0; k < 4; k++) { const a = x + dx * k, b = y + dy * k; if (a < 0 || b < 0 || a >= C || b >= F) break; l.push([a, b]); }
      if (l.length === 4) ventanas.push(l);
    }
    const val = () => {
      let s = 0;
      for (const l of ventanas) {
        let m = 0, t = 0;
        for (const [a, b] of l) { const v = g[a][b]; if (v === yo) m++; else if (v != null) t++; }
        if (m && t) continue;
        const n = m || t, pt = n === 1 ? 1 : n === 2 ? 6 : n === 3 ? 40 : 0;
        s += m ? pt : -pt * 1.2;
      }
      for (let y = 0; y < F; y++) { if (g[3][y] === yo) s += 3; else if (g[3][y] != null) s -= 3; }
      return s;
    };
    const orden = [3, 2, 4, 1, 5, 0, 6].filter((c) => c < C);
    function mm(j, d, a, b) {
      const w = ganadora(g);
      if (w) return w.v === yo ? 100000 + d : -100000 - d;
      const ls = orden.filter((c) => g[c][0] == null);
      if (!ls.length) return 0;
      if (d === 0) return val();
      let m = j === yo ? -Infinity : Infinity;
      for (const c of ls) {
        const y = g[c].lastIndexOf(null); g[c][y] = j;
        const v = mm(1 - j, d - 1, a, b);
        g[c][y] = null;
        if (j === yo) { m = Math.max(m, v); a = Math.max(a, m); } else { m = Math.min(m, v); b = Math.min(b, m); }
        if (a >= b) break;
      }
      return m;
    }
    const ls = orden.filter((c) => g[c][0] == null);
    return App.ia.mejor(ls, (c) => {
      const y = g[c].lastIndexOf(null); g[c][y] = yo;
      const v = mm(1 - yo, prof - 1, -Infinity, Infinity) + Math.random() * 0.5;
      g[c][y] = null; return v;
    });
  }

  App.registrar({
    id: "cuatro",
    solo: true,
    nombre: "4 en raya",
    icono: "",
    color: "linear-gradient(140deg,#4d7cff,#7a4fdb)",
    desc: "Suelta fichas y junta cuatro en línea.",
    reglas: ["Por turnos, toca una columna y tu ficha cae hasta abajo del todo.", "Gana quien junte primero <b>4 fichas suyas seguidas</b>: en horizontal, en vertical o en diagonal.", "Truco: además de hacer tu línea, fíjate en la del otro y tápala a tiempo.", "Si se llena el tablero sin 4 en línea, es empate."],
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichas: ['<span style="width:22px;height:22px;border-radius:50%;background:#b4321f;display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>',
                 '<span style="width:22px;height:22px;border-radius:50%;background:#e0b24a;display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>'],
        bot: (e, q) => ({ c: ia4(e.g, q, 4) }),
        textoTurno: () => "Te toca: toca una columna",
        inicial: () => ({ turno: 0, g: Array.from({ length: C }, () => Array(F).fill(null)), ult: null }),
        aplicar(e, mov, quien) {
          const col = e.g[mov.c];
          const y = col.lastIndexOf(null);
          if (y < 0 || e.turno !== quien) return;
          col[y] = quien;
          e.ult = [mov.c, y];
          e.turno = 1 - quien;
        },
        fin(e) {
          const w = ganadora(e.g);
          if (w) return { ganador: w.v, texto: "¡Cuatro en línea!" };
          if (e.g.every((c) => c[0] != null)) return { ganador: -1, texto: "El tablero se ha llenado." };
          return null;
        },
        pintar(el, e, api) {
          const w = ganadora(e.g);
          const enRaya = new Set(w ? w.l.map(([a, b]) => a + "," + b) : []);
          const lado = App.ladoTablero(el, F / C);
          el.innerHTML = `<div class="c4 ${api.miTurno ? "" : "bloq"}" style="width:${lado}px">${e.g.map((col, x) => `<button class="c4-col" data-c="${x}" aria-label="Columna ${x + 1}">${col.map((v, y) => {
            const ult = e.ult && e.ult[0] === x && e.ult[1] === y;
            return `<span class="c4-h ${v != null ? "j" + v : ""} ${ult ? "ult" : ""} ${enRaya.has(x + "," + y) ? "gana" : ""}" style="--d:${y + 1}"></span>`;
          }).join("")}</button>`).join("")}</div>`;
          el.querySelectorAll(".c4-col").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const c = +b.dataset.c;
            if (e.g[c][0] != null) return api.aviso("Esa columna está llena");
            api.sonido.toc(); api.vibrar(15);
            api.jugar({ c });
          }));
        },
      });
    },
  });
})();
