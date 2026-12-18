/* ============================================================
   Reversi — 8×8. Pon una ficha que encierre fichas del otro en
   línea recta y se dan la vuelta. Si no puedes jugar, pasas.
   Gana quien tenga más fichas al final.
   ============================================================ */
(function () {
  "use strict";
  const N = 8;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  App.util.css("reversi", `
.rv{background:var(--tapete);border-radius:20px;padding:7px;box-shadow:0 6px 0 var(--tapete-o),0 14px 26px rgba(42,29,21,.25);display:grid;grid-template-columns:repeat(${N},1fr);gap:3px}
.rv-c{aspect-ratio:1;border:0;padding:0;border-radius:7px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;cursor:pointer;perspective:300px}
.rv.bloq .rv-c{cursor:default}
.rv-f{width:82%;height:82%;border-radius:50%;transition:transform .35s}
.rv-f.j0{background:radial-gradient(circle at 35% 30%,#5a4a70,#2a1d15 65%);box-shadow:0 0 0 2px rgba(255,255,255,.6),0 3px 0 rgba(0,0,0,.3)}
.rv-f.j1{background:radial-gradient(circle at 35% 30%,#fff,#e9e1f1 65%);box-shadow:0 3px 0 rgba(0,0,0,.2)}
.rv-f.gira{animation:gira .4s}
@keyframes gira{50%{transform:rotateY(90deg)}}
.rv-f.pone{animation:sale .3s cubic-bezier(.2,1.4,.5,1)}
.rv-ok::after{content:"";width:34%;height:34%;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #2a1d15;animation:late 1.4s infinite}
`);

  const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  function volteos(g, x, y, j) {
    if (g[y][x] != null) return [];
    const r = [];
    for (const [dx, dy] of DIRS) {
      const l = [];
      let a = x + dx, b = y + dy;
      while (dentro(a, b) && g[b][a] === 1 - j) { l.push([a, b]); a += dx; b += dy; }
      if (l.length && dentro(a, b) && g[b][a] === j) r.push(...l);
    }
    return r;
  }
  function jugadas(g, j) {
    const r = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (volteos(g, x, y, j).length) r.push([x, y]);
    return r;
  }
  const cuenta = (g) => [0, 1].map((j) => g.flat().filter((v) => v === j).length);

  const PESO = [[100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5]];
  const peso = (x, y) => PESO[Math.min(y, 7 - y)][Math.min(x, 7 - x)];
  function botReversi(g, q) {
    return App.ia.mejor(jugadas(g, q), ([x, y]) => {
      const h = g.map((f) => f.slice());
      volteos(g, x, y, q).forEach(([a, b]) => (h[b][a] = q));
      h[y][x] = q;
      let s = 0;
      for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { if (h[b][a] === q) s += peso(a, b); else if (h[b][a] != null) s -= peso(a, b); }
      return s + 4 * (jugadas(h, q).length - jugadas(h, 1 - q).length) + Math.random() * 3;
    });
  }

  App.registrar({
    id: "reversi",
    solo: true,
    nombre: "Reversi",
    icono: "⚫",
    color: "linear-gradient(140deg,#0f9c7a,#2a1d15)",
    desc: "Encierra las fichas del otro y dales la vuelta.",
    reglas: ["Empiezan 4 fichas en el centro. Las negras empiezan.", "Pon tu ficha de forma que <b>encierres en línea recta</b> (horizontal, vertical o diagonal) fichas del otro entre la nueva y otra tuya.", "Todas las fichas encerradas <b>se dan la vuelta</b> y pasan a ser tuyas.", "Solo puedes poner donde encierres algo: esas casillas brillan. Si no puedes, pasa el turno solo.", "Cuando nadie puede jugar, gana quien tenga <b>más fichas</b>."],
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichas: ['<span style="width:22px;height:22px;border-radius:50%;background:#2a1d15;display:inline-block"></span>',
                 '<span style="width:22px;height:22px;border-radius:50%;background:#fff;display:inline-block;box-shadow:inset 0 0 0 2px #ddd"></span>'],
        bot: (e, q) => { const m = botReversi(e.g, q); return m ? { x: m[0], y: m[1] } : null; },
        textoTurno: () => "Te toca: pon donde brilla",
        puntos: (e) => cuenta(e.g),
        inicial: () => {
          const g = Array.from({ length: N }, () => Array(N).fill(null));
          g[3][3] = 1; g[4][4] = 1; g[3][4] = 0; g[4][3] = 0;
          return { turno: 0, g, ult: null, giradas: [], paso: null };
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          const v = volteos(e.g, mov.x, mov.y, quien);
          if (!v.length) return;
          e.g[mov.y][mov.x] = quien;
          v.forEach(([a, b]) => (e.g[b][a] = quien));
          e.ult = [mov.x, mov.y]; e.giradas = v; e.paso = null;
          // le toca al otro, salvo que no pueda jugar
          if (jugadas(e.g, 1 - quien).length) e.turno = 1 - quien;
          else if (jugadas(e.g, quien).length) { e.turno = quien; e.paso = 1 - quien; }
          else e.turno = 1 - quien;
        },
        fin(e) {
          if (jugadas(e.g, 0).length || jugadas(e.g, 1).length) return null;
          const [a, b] = cuenta(e.g);
          return { ganador: a === b ? -1 : a > b ? 0 : 1, texto: `${a} fichas contra ${b}.` };
        },
        pintar(el, e, api) {
          const ok = api.miTurno ? new Set(jugadas(e.g, api.yo).map(([x, y]) => x + "," + y)) : new Set();
          const gir = new Set(e.giradas.map(([x, y]) => x + "," + y));
          const lado = App.ladoTablero(el);
          el.innerHTML = `<div class="rv ${api.miTurno ? "" : "bloq"}" style="width:${lado}px">${e.g.map((fila, y) => fila.map((v, x) => {
            const kk = x + "," + y, ult = e.ult && e.ult[0] === x && e.ult[1] === y;
            return `<button class="rv-c ${ok.has(kk) ? "rv-ok" : ""}" data-x="${x}" data-y="${y}" aria-label="Casilla">${v != null ? `<span class="rv-f j${v} ${ult ? "pone" : gir.has(kk) ? "gira" : ""}"></span>` : ""}</button>`;
          }).join("")).join("")}</div>`;
          if (api.miTurno && e.paso != null && e.turno === api.yo && e.paso !== api.yo) api.aviso(`${api.nombre(e.paso)} no puede jugar: vuelves a tirar`, 2200);
          el.querySelectorAll(".rv-c").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const x = +b.dataset.x, y = +b.dataset.y;
            if (!ok.has(x + "," + y)) return api.aviso("Ahí no se puede: busca las casillas que brillan");
            api.sonido.toc(); api.vibrar(15);
            api.jugar({ x, y });
          }));
        },
      });
    },
  });
})();
