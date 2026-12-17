/* ============================================================
   La vuelta al mundo — un juego de la oca de 42 casillas, de 2 a 4.
   Tablero grande en serpiente, con monumentos de cada país,
   aviones, trenes, taxis, hoteles, atascos, aduanas…
   Las fichas son vehículos que se mueven casilla a casilla.
   ============================================================ */
(function () {
  "use strict";
  const COLS = 6, FILAS = 7, META = 42;
  const AVIONES = [3, 8, 12, 17, 21, 26, 30, 35, 39];
  const TRENES = [5, 11];
  const TAXIS = [19, 33];
  const ESP = {
    1: ["🚩", "Salida"], 14: ["🏨", "Hotel"], 24: ["🚧", "Atasco"], 29: ["🛃", "Aduana"], 37: ["🧭", "Perdido"], 40: ["⛈️", "Tormenta"], 42: ["🏁", "Meta"],
  };
  AVIONES.forEach((n) => (ESP[n] = ["✈️", "Avión"]));
  TRENES.forEach((n) => (ESP[n] = ["🚆", "Tren"]));
  TAXIS.forEach((n) => (ESP[n] = ["🚕", "Taxi"]));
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
.oc-c i{position:absolute;left:0;right:0;bottom:1px;text-align:center;font-style:normal;font-size:.56rem;font-weight:800;color:#4a3a63}
.oc-c.av{--cb:#34a8ff}.oc-c.tr{--cb:#ff8a3c}.oc-c.tx{--cb:#f5c000}.oc-c.mal{--cb:#ef476f}.oc-c.meta{--cb:#ffc93c;background:#fff2b0!important}
.oc-c.dest{animation:ocdest 1s ease-in-out infinite;z-index:2}
.oc-c.orig{outline:3px dashed rgba(42,27,61,.55);outline-offset:-3px}
@keyframes ocdest{50%{box-shadow:0 0 0 4px #ffc93c,0 0 14px 4px #ffc93c}}
.oc-p{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%;border:3px solid #fff;
  background-image:radial-gradient(circle at 32% 26%,rgba(255,255,255,.75),rgba(255,255,255,0) 48%),radial-gradient(circle at 50% 120%,rgba(0,0,0,.35),rgba(0,0,0,0) 60%);
  box-shadow:inset 0 -5px 7px rgba(0,0,0,.28),inset 0 3px 5px rgba(255,255,255,.55),0 5px 0 rgba(42,27,61,.4),0 10px 14px rgba(0,0,0,.3);transition:left .22s ease,top .22s ease;z-index:5;pointer-events:none}
.oc-p.yo{border-color:#2a1b3d}
.oc-p.turno::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:3px solid #ffc93c;animation:ocp 1s ease-in-out infinite}
.oc-p span{line-height:1;filter:drop-shadow(0 1px 0 rgba(0,0,0,.3))}
.oc-p.salta span{animation:ocsalto .22s ease}
@keyframes ocp{50%{transform:scale(1.18);opacity:.5}}
@keyframes ocsalto{50%{transform:translateY(-14px) scale(1.25)}}
.oc-pie{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:8px;width:100%}
.oc-dados{display:flex;gap:10px;font-size:2.6rem;line-height:1;min-height:2.7rem;color:#fff;text-shadow:0 3px 0 rgba(42,27,61,.35)}
.oc-msg{font-weight:800;text-align:center;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);min-height:2.3em;line-height:1.2;font-size:.95rem}
`);

  const celda = (n) => { const r = Math.floor((n - 1) / COLS), c = (n - 1) % COLS; return { r, c: r % 2 === 0 ? c : COLS - 1 - c }; };
  const clase = (n) => (AVIONES.includes(n) ? "av" : TRENES.includes(n) || TAXIS.includes(n) ? (TRENES.includes(n) ? "tr" : "tx") : [14, 24, 29, 37, 40].includes(n) ? "mal" : n === META ? "meta" : "");

  App.registrar({
    id: "oca",
    solo: true,
    jugadores: [2, 4],
    nombre: "Vuelta al mundo",
    icono: "🌍",
    color: "linear-gradient(140deg,#3ccf6b,#1fb5d9)",
    desc: "Un juego de la oca por el mundo: ¡llega primero!",
    reglas: [
      "Cada uno lleva un vehículo (🚗 🛵 🚲 🚁) y todos salen de la casilla 1. Por turnos, tiras <b>dos dados</b> y tu vehículo avanza esa suma. Gana quien llegue <b>justo</b> a la meta 🏁 (casilla 42); si te pasas, retrocedes lo que te sobra.",
      "<b>✈️ Avión</b>: vuelas hasta el siguiente avión y <b>vuelves a tirar</b>.",
      "<b>🚆 Tren</b> (5 y 11): te llevan de uno al otro y <b>vuelves a tirar</b>. <b>🚕 Taxi</b> (19 y 33): igual, saltas al otro taxi y vuelves a tirar.",
      "<b>🏨 Hotel</b> (14): pierdes 1 turno. <b>🚧 Atasco</b> (24) y <b>🛃 Aduana</b> (29): pierdes 2 turnos.",
      "<b>🧭 Perdido</b> (37): retrocedes hasta la 28. <b>⛈️ Tormenta</b> (40): ¡vuelves a la salida!",
      "Pulsa «Tirar los dados» en tu turno: la casilla donde acabas parpadea y la de donde saliste se marca con rayas.",
    ],
    iniciar(ctx) {
      let vis = null, timer = null, ultNt = -1;
      const geo = (el) => {
        const ancho = Math.min(el.clientWidth || 360, 400) - 12;
        const arriba = el.getBoundingClientRect().top + window.scrollY;
        const libre = window.innerHeight - arriba - 235;
        const cw = Math.min(ancho / COLS, 66);
        const ch = Math.max(34, Math.min(cw * 1.05, libre / FILAS));
        return { cw: Math.floor(cw), ch: Math.floor(ch) };
      };
      const sitio = (n, seat, g, contar) => {
        const { r, c } = celda(n);
        const OFF = [[-.2, -.18], [.2, -.18], [-.2, .2], [.2, .2]];
        const ps = Math.floor(Math.min(g.cw, g.ch) * (contar > 1 ? 0.52 : 0.68));
        const [ox, oy] = contar > 1 ? OFF[seat] : [0, 0.02];
        return { ps, left: (c + 0.5 + ox) * g.cw - ps / 2 + 3 + 1.5, top: (FILAS - 1 - r + 0.5 + oy) * g.ch - ps / 2 + 3 + 1.5 };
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
        bot: () => ({ d: [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] }),
        inicial: () => ({ turno: 0, np: ctx.jugadores.length, nt: 0, pos: Array(ctx.jugadores.length).fill(1), pierde: Array(ctx.jugadores.length).fill(0), ult: null, ganador: -1 }),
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
          else if (AVIONES.includes(pos)) { const sig = AVIONES.find((o) => o > pos); pos = sig || META; ev.push("vuela al siguiente avión"); otra = true; if (pos === META) e.ganador = quien; }
          else if (TRENES.includes(pos)) { pos = pos === TRENES[0] ? TRENES[1] : TRENES[0]; ev.push("toma el tren"); otra = true; }
          else if (TAXIS.includes(pos)) { pos = pos === TAXIS[0] ? TAXIS[1] : TAXIS[0]; ev.push("toma un taxi"); otra = true; }
          else if (pos === 14) { e.pierde[quien] = 1; ev.push("duerme en el hotel: pierde 1 turno"); }
          else if (pos === 24) { e.pierde[quien] = 2; ev.push("atasco: pierde 2 turnos"); }
          else if (pos === 29) { e.pierde[quien] = 2; ev.push("aduana: pierde 2 turnos"); }
          else if (pos === 37) { pos = 28; ev.push("se pierde y vuelve a la 28"); }
          else if (pos === 40) { pos = 1; ev.push("¡tormenta! vuelve a la salida"); }
          e.pos[quien] = pos;
          e.nt++;
          e.ult = { q: quien, d, desde, a: pos, ev, otra, nt: e.nt };
          if (e.ganador >= 0) return;
          if (otra) { ev.push("y tira otra vez"); return; }
          let t = (quien + 1) % e.np, guard = 0;
          while (e.pierde[t] > 0 && guard++ < 20) { e.pierde[t]--; t = (t + 1) % e.np; }
          e.turno = t;
        },
        fin(e) { return e.ganador >= 0 ? { ganador: e.ganador, texto: "¡Ha llegado a la meta!" } : null; },
        pintar(el, e, api) {
          if (!vis) vis = e.pos.slice();
          const g = geo(el), W = g.cw * COLS + 6 + 3, H = g.ch * FILAS + 6 + 3;
          const u = e.ult;
          let h = "";
          for (let f = FILAS - 1; f >= 0; f--) for (let c = 0; c < COLS; c++) {
            const n = (f * COLS) + (f % 2 === 0 ? c : COLS - 1 - c) + 1;
            const es = ESP[n];
            h += `<div class="oc-c ${es ? "esp" : ""} ${clase(n)} ${u && u.a === n && u.nt !== ultNt ? "" : ""} ${u && u.a === n ? "dest" : ""} ${u && u.desde === n && u.desde !== u.a ? "orig" : ""}" style="background:${BANDAS[f]};--fs:${Math.floor(g.ch * 0.52)}px"><small>${n}</small><span class="m">${es ? es[0] : MONU[n % MONU.length]}</span>${es && g.ch >= 44 ? `<i>${es[1]}</i>` : ""}</div>`;
          }
          const peones = e.pos.map((_, s) => `<div class="oc-p ${s === api.yo ? "yo" : ""} ${e.turno === s && e.ganador < 0 ? "turno" : ""}" id="oc-p${s}" style="background-color:${api.jugador(s).color}"><span>${VEH[s]}</span></div>`).join("");
          const msg = u ? `${VEH[u.q]} ${api.esc(api.nombre(u.q))}: ${u.d[0] + u.d[1]} → casilla ${u.a}${u.ev.length ? " · " + u.ev.join(", ") : ""}` : "¡Que ruede el dado!";
          el.innerHTML = `<div class="oc" style="width:${W}px"><div class="oc-g" style="grid-template-columns:repeat(${COLS},${g.cw - 3}px);grid-template-rows:repeat(${FILAS},${g.ch - 3}px)">${h}</div>${peones}</div>
            <div class="oc-pie"><div class="oc-dados">${u ? `${CARA[u.d[0]]} ${CARA[u.d[1]]}` : ""}</div><div class="oc-msg">${msg}</div>
            ${api.miTurno ? `<button class="btn grande tomate" id="oc-tira">🎲 Tirar los dados</button>` : ""}</div>`;
          // el tablero deja sitio a los peones (posición absoluta dentro de .oc)
          colocaPeones(el, g, api);
          // mueve los vehículos casilla a casilla hasta donde toca
          clearTimeout(timer);
          const hasta = e.pos;
          const camino = [];
          if (u && vis[u.q] === u.desde && u.nt !== ultNt) {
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
          if (b) b.onclick = () => { api.sonido.toc(); api.vibrar(25); api.jugar({ d: [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] }); };
        },
      });
    },
  });
})();
