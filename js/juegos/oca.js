/* ============================================================
   La vuelta al mundo — un juego de la oca de 72 casillas, de 2 a 4.
   Tablero grande en serpiente, con monumentos de cada país,
   aviones, trenes, taxis, hoteles, atascos, aduanas…
   Las fichas son vehículos que se mueven casilla a casilla.
   ============================================================ */
(function () {
  "use strict";
  const COLS = 8, FILAS = 9, META = 72;
  const AVIONES = [4, 13, 22, 31, 40, 49, 58, 66];
  const TRENES = [6, 18];
  const TAXIS = [27, 45];
  const PREGS = [9, 20, 29, 38, 47, 56, 63];   // ❓ casillas de pregunta
  const SORPS = [11, 17, 24, 32, 37, 44, 51, 59, 67];
  const TOBOGANES = { 33: 21, 57: 41, 68: 50 };   // resbalones: bajas de golpe
  const MALAS = [15, 25, 35, 43, 52, 64, 33, 57, 68];  // 🎁 casillas sorpresa
  const BANCO = window.OCA_PREGUNTAS || [];
  const CARTAS = [
    ["🚀", "¡Cohete! Avanza 4 casillas"], ["🍌", "Piel de plátano: retrocede 3"], ["🔄", "Cambia de sitio con el que va primero (o el último si vas primero)"],
    ["🥶", "Congela al siguiente jugador: pierde 1 turno"], ["🌪️", "¡Torbellino! Todos los demás retroceden 2"], ["🎯", "Doble turno: vuelve a tirar"],
    ["💸", "Peaje: retrocede 2"], ["🎁", "Regalo: avanza 2 casillas"],
  ];
  const ESP = {
    1: ["🚩", "Salida"], 15: ["🏨", "Hotel"], 25: ["🚧", "Atasco"], 35: ["🛃", "Aduana"], 43: ["🕳️", "Pozo"], 52: ["🧭", "Perdido"], 64: ["⛈️", "Tormenta"], 72: ["🏁", "Meta"],
  };
  AVIONES.forEach((n) => (ESP[n] = ["✈️", "Avión"]));
  TRENES.forEach((n) => (ESP[n] = ["🚆", "Tren"]));
  TAXIS.forEach((n) => (ESP[n] = ["🚕", "Taxi"]));
  PREGS.forEach((n) => (ESP[n] = ["❓", "Pregunta"]));
  SORPS.forEach((n) => (ESP[n] = ["🎁", "Sorpresa"]));
  Object.keys(TOBOGANES).forEach((n) => (ESP[n] = ["🛝", "Tobogán"]));
  const MONU = ["🗼", "🗽", "🏯", "🕌", "🏰", "🌋", "🗿", "🏝️", "🎡", "🏟️", "⛩️", "🌉", "🏛️", "🕍", "🗻", "🛕"];
  const BANDAS = ["#ffe9c7", "#ffdfe6", "#e3f3ff", "#e6f9e3", "#f1e6ff", "#fff3b8", "#ffd9c2"];
  const VEH = ["🚗", "🛵", "🚲", "🚁"];
  const CARA = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

  App.util.css("oca", `
.oc{position:relative;margin:0 auto;border-radius:18px;padding:4px;background:rgba(255,255,255,.4);box-shadow:0 6px 0 rgba(42,27,61,.18)}
.oc-g{display:grid;position:relative}
.oc-c{position:relative;border-radius:10px;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;overflow:hidden;margin:1.5px}
.oc-c .m{font-size:var(--fs);opacity:.55;filter:saturate(.8)}
.oc-c.esp .m{opacity:1;font-size:calc(var(--fs)*1.25);filter:none}
.oc-c.esp{box-shadow:inset 0 0 0 2.5px var(--cb,#fff)}
.oc-c small{position:absolute;left:4px;top:2px;font-size:.62rem;font-weight:800;color:#6c5a85;z-index:1}
.oc-c.q{--cb:#9b5cff;background:#efe3ff!important}.oc-c.reg{--cb:#2ec4a0;background:#d9f8ee!important}
.oc-c.av{--cb:#34a8ff}.oc-c.tr{--cb:#ff8a3c}.oc-c.tx{--cb:#f5c000}.oc-c.mal{--cb:#ef476f}.oc-c.meta{--cb:#ffc93c;background:#fff2b0!important}
.oc-c.dest{animation:ocdest 1s ease-in-out infinite;z-index:2}
.oc-c.orig{outline:3px dashed rgba(42,27,61,.55);outline-offset:-3px}
@keyframes ocdest{50%{box-shadow:0 0 0 4px #ffc93c,0 0 14px 4px #ffc93c}}
.oc-p{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%;border:3px solid #fff;
  background-image:radial-gradient(circle at 32% 26%,rgba(255,255,255,.75),rgba(255,255,255,0) 48%),radial-gradient(circle at 50% 120%,rgba(0,0,0,.35),rgba(0,0,0,0) 60%);
  box-shadow:inset 0 -5px 7px rgba(0,0,0,.28),inset 0 3px 5px rgba(255,255,255,.55),0 5px 0 rgba(42,27,61,.4),0 10px 14px rgba(0,0,0,.3);transition:left .22s ease,top .22s ease;z-index:5;pointer-events:none}
.oc-p.yo{border-color:#2a1b3d}
.oc-p.mueve::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:3px solid #ffc93c;animation:ocp 1s ease-in-out infinite}
.oc-p span{line-height:1;filter:drop-shadow(0 1px 0 rgba(0,0,0,.3))}
.oc-p.salta span{animation:ocsalto .22s ease}
@keyframes ocp{50%{transform:scale(1.18);opacity:.5}}
@keyframes ocsalto{50%{transform:translateY(-14px) scale(1.25)}}
.oc-preg{position:fixed;left:0;right:0;bottom:0;padding:0 12px calc(12px + var(--sa-b,0px));z-index:30;display:flex;justify-content:center;animation:ocq .3s cubic-bezier(.2,1.3,.5,1) var(--ret,.2s) both}
@keyframes ocq{from{transform:translateY(100%);visibility:hidden}to{transform:none;visibility:visible}}
.oc-preg .tarjeta{max-width:520px;width:100%;gap:8px;padding:12px 14px}
.oc-preg .q{font-size:1.05rem;line-height:1.25}
.oc-preg .btn{min-height:44px;text-align:left}
@media (max-height:700px){.oc-dados{font-size:1.8rem;min-height:1.9rem}.oc-msg{min-height:1.2em;font-size:.85rem}.oc-pie{margin-top:2px}}
.oc-pie{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:8px;width:100%}
.oc-dados{display:flex;gap:10px;font-size:2.6rem;line-height:1;min-height:2.7rem;color:var(--tinta);text-shadow:none}
.oc-msg{font-weight:800;text-align:center;color:var(--tinta);text-shadow:none;min-height:2.3em;line-height:1.2;font-size:.95rem}
`);

  const celda = (n) => { const r = Math.floor((n - 1) / COLS), c = (n - 1) % COLS; return { r, c: r % 2 === 0 ? c : COLS - 1 - c }; };
  const clase = (n) => (PREGS.includes(n) ? "q" : SORPS.includes(n) ? "reg" : AVIONES.includes(n) ? "av" : TRENES.includes(n) || TAXIS.includes(n) ? (TRENES.includes(n) ? "tr" : "tx") : MALAS.includes(n) ? "mal" : n === META ? "meta" : "");

  App.registrar({
    id: "oca",
    solo: true,
    jugadores: [2, 4],
    nombre: "Vuelta al mundo",
    icono: "🌍",
    color: "linear-gradient(140deg,#3ccf6b,#1fb5d9)",
    desc: "Un juego de la oca por el mundo: ¡llega primero!",
    reglas: [
      "Cada uno lleva un vehículo (🚗 🛵 🚲 🚁) y todos salen de la casilla 1. Por turnos, tiras <b>un dado</b> y tu vehículo avanza ese número. Gana quien llegue <b>justo</b> a la meta 🏁 (casilla 72); si te pasas, retrocedes lo que te sobra.",
      "<b>✈️ Avión</b>: vuelas hasta el siguiente avión y <b>vuelves a tirar</b>.",
      "<b>🚆 Tren</b> (6 y 18): te llevan de uno al otro y <b>vuelves a tirar</b>. <b>🚕 Taxi</b> (27 y 45): igual, saltas al otro taxi y vuelves a tirar.",
      "<b>🏨 Hotel</b> (15): pierdes 1 turno. <b>🚧 Atasco</b> (25) y <b>🛃 Aduana</b> (35): pierdes 2 turnos. <b>🕳️ Pozo</b> (43): pierdes 3 turnos.",
      "<b>❓ Pregunta</b>: te sale una pregunta con 3 respuestas. <b>Si aciertas, avanzas 3 casillas</b>; si fallas, retrocedes 2.",
      "<b>🎁 Sorpresa</b>: sale una carta al azar: cohete, piel de plátano, cambio de sitio con el que va primero, congelar al siguiente, torbellino que hace retroceder a todos los demás, doble turno…",
      "<b>🛝 Tobogán</b> (33, 57 y 68): ¡te deslizas hacia atrás varias casillas! <b>🧭 Perdido</b> (52): retrocedes hasta la 38. <b>⛈️ Tormenta</b> (64): ¡vuelves a la salida!",
      "Pulsa «Tirar el dado» en tu turno: la casilla donde acabas parpadea y la de donde saliste se marca con rayas.",
    ],
    iniciar(ctx) {
      let vis = null, timer = null, ultNt = -1;
      const tirada = () => ({ d: [1 + Math.floor(Math.random() * 6)], c: Math.floor(Math.random() * CARTAS.length), qi: Math.floor(Math.random() * Math.max(1, BANCO.length)) });
      const geo = (el) => {
        const ancho = Math.min(el.clientWidth || 360, 400) - 12;
        const arriba = el.getBoundingClientRect().top + window.scrollY;
        const libre = window.innerHeight - arriba - 235;
        const cw = Math.min(ancho / COLS, 66);
        const ch = Math.max(26, Math.min(cw * 1.05, libre / FILAS));
        return { cw: Math.floor(cw), ch: Math.floor(ch) };
      };
      const sitio = (n, seat, g, contar) => {
        const { r, c } = celda(n);
        const OFF = [[-.2, -.18], [.2, -.18], [-.2, .2], [.2, .2]];
        const ps = Math.floor(Math.min(g.cw, g.ch) * (contar > 1 ? 0.52 : 0.68));
        const [ox, oy] = contar > 1 ? OFF[seat] : [0, 0.02];
        return { ps, left: (c + 0.5 + ox) * g.cw - ps / 2 + 4, top: (FILAS - 1 - r + 0.5 + oy) * g.ch - ps / 2 + 4 };
      };
      function colocaPeones(el, g, api) {
        const cuenta = {};
        vis.forEach((p) => (cuenta[p] = (cuenta[p] || 0) + 1));
        vis.forEach((p, s) => {
          const b = el.querySelector("#oc-p" + s); if (!b) return;
          const t = sitio(p, s, g, cuenta[p]);
          b.style.width = b.style.height = t.ps + "px"; b.style.left = t.left + "px"; b.style.top = t.top + "px";
          b.firstChild.style.fontSize = Math.floor(t.ps * 0.62) + "px";
        });
      }
      return App.turnos(ctx, {
        fichaJugador: true,
        retardo: 2600,
        textoTurno: () => "Te toca tirar",
        bot: (e) => {
          if (e.fase === "pregunta") { const ok = BANCO[e.preg.i][2]; return { r: Math.random() < 0.6 ? ok : Math.floor(Math.random() * 3) }; }
          return tirada();
        },
        inicial: () => ({ turno: 0, np: ctx.jugadores.length, nt: 0, fase: "tirar", preg: null, usadas: [], pos: Array(ctx.jugadores.length).fill(1), pierde: Array(ctx.jugadores.length).fill(0), ult: null, ganador: -1 }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.ganador >= 0) return;
          const siguiente = () => {
            let t = (quien + 1) % e.np, guard = 0;
            while (e.pierde[t] > 0 && guard++ < 20) { e.pierde[t]--; t = (t + 1) % e.np; }
            e.turno = t;
          };
          if (e.fase === "pregunta") {
            const ok = mov.r === BANCO[e.preg.i][2];
            const desde = e.pos[quien];
            const a = ok ? Math.min(META - 1, desde + 3) : Math.max(1, desde - 2);
            e.pos[quien] = a; e.nt++;
            e.ult = { q: quien, d: null, desde, a, ev: [ok ? "¡acierta! avanza 3" : "falla: retrocede 2"], otra: false, nt: e.nt, ok };
            e.fase = "tirar"; e.preg = null;
            siguiente();
            return;
          }
          if (e.fase !== "tirar") return;
          if (!Array.isArray(mov.d) || mov.d.length !== 1) return;
          const d = mov.d.map((x) => Math.min(6, Math.max(1, x | 0)));
          const desde = e.pos[quien];
          let pos = desde + d[0];
          const ev = [];
          if (pos > META) { pos = META - (pos - META); ev.push("se pasa y rebota"); }
          let otra = false;
          if (pos === META) { ev.push("¡llega a la meta!"); e.ganador = quien; }
          else if (AVIONES.includes(pos)) { const sig = AVIONES.find((o) => o > pos); pos = sig || META; ev.push("vuela al siguiente avión"); otra = true; if (pos === META) e.ganador = quien; }
          else if (TRENES.includes(pos)) { pos = pos === TRENES[0] ? TRENES[1] : TRENES[0]; ev.push("toma el tren"); otra = true; }
          else if (TAXIS.includes(pos)) { pos = pos === TAXIS[0] ? TAXIS[1] : TAXIS[0]; ev.push("toma un taxi"); otra = true; }
          else if (pos === 15) { e.pierde[quien] = 1; ev.push("duerme en el hotel: pierde 1 turno"); }
          else if (pos === 25) { e.pierde[quien] = 2; ev.push("atasco: pierde 2 turnos"); }
          else if (pos === 35) { e.pierde[quien] = 2; ev.push("aduana: pierde 2 turnos"); }
          else if (PREGS.includes(pos) && BANCO.length) {
            let i = Math.abs(mov.qi | 0) % BANCO.length, n = 0;
            while (e.usadas.includes(i) && n++ < BANCO.length) i = (i + 1) % BANCO.length;
            if (e.usadas.length >= BANCO.length - 1) e.usadas = [];
            e.usadas.push(i); e.preg = { i }; e.fase = "pregunta"; ev.push("¡pregunta!");
          }
          else if (SORPS.includes(pos)) {
            const k = Math.abs(mov.c | 0) % CARTAS.length;
            ev.push(CARTAS[k][0] + " " + CARTAS[k][1]);
            if (k === 0) pos = Math.min(META - 1, pos + 4);
            else if (k === 1) pos = Math.max(1, pos - 3);
            else if (k === 2) {
              const otros = e.pos.map((p, s) => s).filter((s) => s !== quien);
              const lider = otros.reduce((a, b) => (e.pos[b] > e.pos[a] ? b : a), otros[0]);
              const ultimo = otros.reduce((a, b) => (e.pos[b] < e.pos[a] ? b : a), otros[0]);
              const objetivo = pos >= e.pos[lider] ? ultimo : lider;
              const t = e.pos[objetivo]; e.pos[objetivo] = pos; pos = t;
            }
            else if (k === 3) e.pierde[(quien + 1) % e.np] += 1;
            else if (k === 4) e.pos.forEach((p, s) => { if (s !== quien) e.pos[s] = Math.max(1, p - 2); });
            else if (k === 5) otra = true;
            else if (k === 6) pos = Math.max(1, pos - 2);
            else if (k === 7) pos = Math.min(META - 1, pos + 2);
          }
          else if (pos === 43) { e.pierde[quien] = 3; ev.push("cae en el pozo: pierde 3 turnos"); }
          else if (TOBOGANES[pos]) { ev.push(`se desliza por el tobogán hasta la ${TOBOGANES[pos]}`); pos = TOBOGANES[pos]; }
          else if (pos === 52) { pos = 38; ev.push("se pierde y vuelve a la 38"); }
          else if (pos === 64) { pos = 1; ev.push("¡tormenta! vuelve a la salida"); }
          e.pos[quien] = pos;
          e.nt++;
          e.ult = { q: quien, d, desde, a: pos, ev, otra, nt: e.nt };
          if (e.ganador >= 0) return;
          if (e.fase === "pregunta") return;
          if (otra) { ev.push("y tira otra vez"); return; }
          siguiente();
        },
        fin(e) { return e.ganador >= 0 ? { ganador: e.ganador, texto: "¡Ha llegado a la meta!" } : null; },
        pintar(el, e, api) {
          if (!vis) vis = e.pos.slice();
          const g = geo(el), W = g.cw * COLS + 8, H = g.ch * FILAS + 8;
          const u = e.ult;
          let h = "";
          for (let f = FILAS - 1; f >= 0; f--) for (let c = 0; c < COLS; c++) {
            const n = (f * COLS) + (f % 2 === 0 ? c : COLS - 1 - c) + 1;
            const es = ESP[n];
            h += `<div class="oc-c ${es ? "esp" : ""} ${clase(n)} ${u && u.a === n && u.nt !== ultNt ? "" : ""} ${u && u.a === n ? "dest" : ""} ${u && u.desde === n && u.desde !== u.a ? "orig" : ""}" style="background:${BANDAS[f % BANDAS.length]};--fs:${Math.floor(g.ch * 0.52)}px"><small>${n}</small><span class="m">${es ? es[0] : MONU[n % MONU.length]}</span></div>`;
          }
          const peones = e.pos.map((_, s) => `<div class="oc-p ${s === api.yo ? "yo" : ""} ${e.turno === s && e.ganador < 0 ? "mueve" : ""}" id="oc-p${s}" style="background-color:${api.jugador(s).color}"><span>${VEH[s]}</span></div>`).join("");
          const msg = e.fase === "pregunta" ? `${VEH[e.turno]} ${api.esc(api.nombre(e.turno))} ${api.miTurno ? "contesta" : "está contestando"} una pregunta…`
            : u ? `${VEH[u.q]} ${api.esc(api.nombre(u.q))}: ${u.d ? u.d[0] + " → " : ""}casilla ${u.a}${u.ev.length ? " · " + u.ev.join(", ") : ""}` : "¡Que ruede el dado!";
          const pq = e.fase === "pregunta" && BANCO[e.preg.i];
          el.innerHTML = `<div class="oc" style="width:${W}px"><div class="oc-g" style="grid-template-columns:repeat(${COLS},${g.cw}px);grid-template-rows:repeat(${FILAS},${g.ch}px)">${h}</div>${peones}</div>
            <div class="oc-pie"><div class="oc-dados">${u ? (u.d ? CARA[u.d[0]] : u.ok ? "✅" : "❌") : ""}</div><div class="oc-msg">${msg}</div>
            ${api.miTurno && e.fase === "tirar" ? `<button class="btn grande tomate" id="oc-tira">🎲 Tirar el dado</button>` : ""}</div>
            ${pq ? `<div class="oc-preg" style="--ret:${u && u.d && u.nt !== ultNt ? (u.d[0] * 0.24 + 0.8).toFixed(2) : 0.2}s"><div class="tarjeta col"><b class="q">❓ ${api.esc(pq[0])}</b>${pq[1].map((o, i) => `<button class="btn ${api.miTurno ? "" : "plano"}" data-r="${i}" ${api.miTurno ? "" : "disabled"}>${api.esc(o)}</button>`).join("")}${api.miTurno ? "" : `<p class="peq" style="margin:0;text-align:center">${api.esc(api.nombre(e.turno))} está pensando…</p>`}</div></div>` : ""}`;
          el.querySelectorAll(".oc-preg [data-r]").forEach((b) => (b.onclick = () => { api.sonido.toc(); api.jugar({ r: +b.dataset.r }); }));
          // el tablero deja sitio a los peones (posición absoluta dentro de .oc)
          colocaPeones(el, g, api);
          // mueve los vehículos casilla a casilla hasta donde toca
          clearTimeout(timer);
          const hasta = e.pos;
          const camino = [];
          if (u && !u.d && vis[u.q] === u.desde && u.nt !== ultNt) {
            const dir = u.a > u.desde ? 1 : -1;
            for (let p = u.desde + dir; p !== u.a + dir; p += dir) camino.push(p);
          } else if (u && u.d && vis[u.q] === u.desde && u.nt !== ultNt) {
            const suma = u.d[0] + u.d[1];
            let p = u.desde;
            for (let i = 0; i < suma; i++) { p += 1; if (p > META) break; camino.push(p); }
            if (u.desde + suma > META) for (let q = META - 1; q >= META - (u.desde + suma - META); q--) camino.push(q);
            if (camino[camino.length - 1] !== u.a) camino.push(u.a);
          } else if (u && vis[u.q] !== hasta[u.q]) camino.push(u.a);
          ultNt = u ? u.nt : -1;
          e.pos.forEach((p, s) => { if (!u || s !== u.q) vis[s] = p; });
          if (!u || (vis[u.q] === hasta[u.q] && !camino.length)) { vis = hasta.slice(); colocaPeones(el, g, api); }
          else {
            let i = 0;
            const paso = () => {
              const raiz = document.getElementById("t-zona"); if (!raiz || i >= camino.length) { vis = hasta.slice(); if (raiz) colocaPeones(raiz, g, api); return; }
              vis[u.q] = camino[i++];
              colocaPeones(raiz, g, api);
              const b = raiz.querySelector("#oc-p" + u.q);
              if (b) { b.classList.remove("salta"); void b.offsetWidth; b.classList.add("salta"); }
              api.sonido.toc();
              timer = setTimeout(paso, i < camino.length && Math.abs(camino[i] - camino[i - 1]) > 1 ? 650 : 230);
            };
            // los peones empiezan en la casilla de la que salen
            vis[u.q] = u.desde; colocaPeones(el, g, api);
            timer = setTimeout(paso, 350);
          }
          const b = el.querySelector("#oc-tira");
          if (b) b.onclick = () => { api.sonido.toc(); api.vibrar(25); api.jugar(tirada()); };
        },
      });
    },
  });
})();
