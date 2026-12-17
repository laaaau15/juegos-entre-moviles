/* ============================================================
   La oca — juego tradicional de la oca (63 casillas) de 2 a 4.
   El tablero va en serpiente de abajo arriba para que quepa
   entero en la pantalla. Se tiran dos dados.
   ============================================================ */
(function () {
  "use strict";
  const COLS = 7, FILAS = 9, META = 63;
  const OCAS = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
  const ESPECIAL = {
    1: ["🚩", "Salida"], 6: ["🌉", "Puente"], 12: ["🌉", "Puente"], 19: ["🛏️", "Posada"], 26: ["🎲", "Dados"], 31: ["🕳️", "Pozo"],
    42: ["🌀", "Laberinto"], 52: ["⛓️", "Cárcel"], 53: ["🎲", "Dados"], 58: ["💀", "Calavera"], 63: ["🏁", "Meta"],
  };
  OCAS.forEach((n) => (ESPECIAL[n] = ["🪿", "Oca"]));

  App.util.css("oca", `
.oc{display:grid;grid-template-columns:repeat(${COLS},1fr);gap:3px;margin:0 auto;background:rgba(255,255,255,.35);padding:4px;border-radius:16px}
.oc-c{position:relative;aspect-ratio:1;border-radius:9px;background:#fff7e6;display:flex;align-items:center;justify-content:center;font-size:clamp(.9rem,5vw,1.5rem);min-width:0}
.oc-c.esp{background:#fff}
.oc-c.oca{background:#e8fbe9}
.oc-c.meta{background:#ffe08a}
.oc-c small{position:absolute;left:3px;top:1px;font-size:.55rem;font-weight:800;color:#8b7aa3}
.oc-f{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:1px;align-items:flex-end;justify-content:center;padding:2px;align-content:flex-end}
.oc-f i{width:42%;max-width:15px;aspect-ratio:1;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 0 rgba(42,27,61,.35);transition:transform .2s}
.oc-f i.yo{outline:2px solid #2a1b3d}
.oc-pie{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:8px;width:100%}
.oc-dados{display:flex;gap:10px;font-size:2.2rem;min-height:2.4rem}
.oc-msg{font-weight:800;text-align:center;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);min-height:2.4em;line-height:1.2;font-size:.95rem}
`);

  const celda = (n) => { const r = Math.floor((n - 1) / COLS), c = (n - 1) % COLS; return { r, c: r % 2 === 0 ? c : COLS - 1 - c }; };
  const CARA = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  App.registrar({
    id: "oca",
    solo: true,
    jugadores: [2, 4],
    nombre: "La oca",
    icono: "🪿",
    color: "linear-gradient(140deg,#3ccf6b,#1fb5d9)",
    desc: "Tira los dados y llega primero a la meta.",
    reglas: [
      "Todos empiezan en la casilla 1. Por turnos, tiras <b>dos dados</b> y avanzas esa suma. Gana quien llegue <b>justo</b> a la casilla 63 (si te pasas, retrocedes lo que te sobra).",
      "<b>🪿 Oca</b>: saltas a la siguiente oca y <b>vuelves a tirar</b> («de oca a oca y tiro porque me toca»).",
      "<b>🌉 Puente</b> (6 y 12): saltas al otro puente y vuelves a tirar. <b>🎲 Dados</b> (26 y 53): saltas al otro dado y vuelves a tirar.",
      "<b>🛏️ Posada</b> (19): pierdes 1 turno. <b>🕳️ Pozo</b> (31) y <b>⛓️ Cárcel</b> (52): pierdes 2 turnos.",
      "<b>🌀 Laberinto</b> (42): retrocedes a la 30. <b>💀 Calavera</b> (58): ¡vuelves a la casilla 1!",
      "Solo tienes que pulsar «Tirar los dados» cuando sea tu turno: el juego mueve tu ficha.",
    ],
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichaJugador: true,
        retardo: 1100,
        textoTurno: () => "Te toca tirar",
        puntos: null,
        bot: () => ({ d: [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] }),
        inicial: () => ({ turno: 0, np: ctx.jugadores.length, pos: Array(ctx.jugadores.length).fill(1), pierde: Array(ctx.jugadores.length).fill(0), ult: null, ganador: -1 }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.ganador >= 0) return;
          if (!Array.isArray(mov.d) || mov.d.length !== 2) return;
          const d = mov.d.map((x) => Math.min(6, Math.max(1, x | 0)));
          const desde = e.pos[quien];
          let pos = desde + d[0] + d[1];
          const ev = [];
          if (pos > META) { pos = META - (pos - META); ev.push("se pasa y rebota"); }
          let otra = false;
          if (pos === META) { ev.push("¡llega a la meta!"); e.ganador = quien; }
          else if (OCAS.includes(pos)) { const sig = OCAS.find((o) => o > pos); pos = sig || META; ev.push("de oca a oca"); otra = true; if (pos === META) e.ganador = quien; }
          else if (pos === 6 || pos === 12) { pos = pos === 6 ? 12 : 6; ev.push("de puente a puente"); otra = true; }
          else if (pos === 26 || pos === 53) { pos = pos === 26 ? 53 : 26; ev.push("de dado a dado"); otra = true; }
          else if (pos === 19) { e.pierde[quien] = 1; ev.push("cae en la posada: pierde 1 turno"); }
          else if (pos === 31) { e.pierde[quien] = 2; ev.push("cae en el pozo: pierde 2 turnos"); }
          else if (pos === 52) { e.pierde[quien] = 2; ev.push("a la cárcel: pierde 2 turnos"); }
          else if (pos === 42) { pos = 30; ev.push("se pierde en el laberinto y vuelve a la 30"); }
          else if (pos === 58) { pos = 1; ev.push("¡la calavera! vuelve a la casilla 1"); }
          e.pos[quien] = pos;
          e.ult = { q: quien, d, desde, a: pos, ev, otra };
          if (e.ganador >= 0) return;
          if (otra) { ev.push("y tira otra vez"); return; }
          let t = (quien + 1) % e.np, guard = 0;
          while (e.pierde[t] > 0 && guard++ < 20) { e.pierde[t]--; t = (t + 1) % e.np; }
          e.turno = t;
        },
        fin(e) { return e.ganador >= 0 ? { ganador: e.ganador, texto: "Ha llegado a la casilla 63." } : null; },
        pintar(el, e, api) {
          const lado = Math.min(App.ladoTablero(el, FILAS / COLS + 0.38), 520);
          const fichas = {};
          e.pos.forEach((p, s) => (fichas[p] = fichas[p] || []).push(s));
          let h = "";
          for (let f = FILAS - 1; f >= 0; f--) for (let c = 0; c < COLS; c++) {
            const n = [...Array(META).keys()].map((x) => x + 1).find((m) => { const q = celda(m); return q.r === f && q.c === c; });
            const es = ESPECIAL[n];
            h += `<div class="oc-c ${es ? "esp" : ""} ${OCAS.includes(n) ? "oca" : ""} ${n === META ? "meta" : ""}"><small>${n}</small>${es ? es[0] : ""}<div class="oc-f">${(fichas[n] || []).map((s) => `<i class="${s === api.yo ? "yo" : ""}" style="background:${api.jugador(s).color}"></i>`).join("")}</div></div>`;
          }
          const u = e.ult;
          const msg = u ? `${api.esc(api.nombre(u.q))}: ${u.d[0] + u.d[1]} → casilla ${u.a}${u.ev.length ? " · " + u.ev.join(", ") : ""}` : "";
          el.innerHTML = `<div class="oc" style="width:${lado}px">${h}</div>
            <div class="oc-pie"><div class="oc-dados">${u ? `${CARA[u.d[0]]} ${CARA[u.d[1]]}` : ""}</div><div class="oc-msg">${msg}</div>
            ${api.miTurno ? `<button class="btn grande tomate" id="oc-tira">🎲 Tirar los dados</button>` : ""}</div>`;
          const b = el.querySelector("#oc-tira");
          if (b) b.onclick = () => { api.sonido.toc(); api.vibrar(25); api.jugar({ d: [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] }); };
        },
      });
    },
  });
})();
