/* ============================================================
   4 en raya — 7 columnas × 6 filas. Toca una columna para soltar
   la ficha. Gana quien junte 4 en línea (también en diagonal).
   ============================================================ */
(function () {
  "use strict";
  const C = 7, F = 6;
  App.util.css("cuatro", `
.c4{position:relative;background:linear-gradient(160deg,#4d7cff,#2f55cc);border-radius:22px;padding:8px;box-shadow:0 6px 0 #1f3c99,0 14px 26px rgba(42,27,61,.25);display:grid;grid-template-columns:repeat(${C},1fr);gap:6px}
.c4-col{display:grid;grid-template-rows:repeat(${F},1fr);gap:6px;border:0;background:none;padding:0;cursor:pointer;border-radius:12px}
.c4-col:active{background:rgba(255,255,255,.12)}
.c4.bloq .c4-col{cursor:default}
.c4-h{aspect-ratio:1;border-radius:50%;background:#1d2f73;box-shadow:inset 0 4px 0 rgba(0,0,0,.25);position:relative}
.c4-h.j0,.c4-h.j1{box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)}
.c4-h.j0{background:radial-gradient(circle at 35% 30%,#ff8a9d,#ff4f6d 60%)}
.c4-h.j1{background:radial-gradient(circle at 35% 30%,#ffe08a,#ffc93c 60%)}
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

  App.registrar({
    id: "cuatro",
    nombre: "4 en raya",
    icono: "🔴",
    color: "linear-gradient(140deg,#4d7cff,#7a4fdb)",
    desc: "Suelta fichas y junta cuatro en línea.",
    reglas: ["Por turnos, toca una columna y tu ficha cae hasta abajo del todo.", "Gana quien junte primero <b>4 fichas suyas seguidas</b>: en horizontal, en vertical o en diagonal.", "Truco: además de hacer tu línea, fíjate en la del otro y tápala a tiempo.", "Si se llena el tablero sin 4 en línea, es empate."],
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichas: ['<span style="width:22px;height:22px;border-radius:50%;background:#ff4f6d;display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>',
                 '<span style="width:22px;height:22px;border-radius:50%;background:#ffc93c;display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>'],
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
