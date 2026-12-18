/* ============================================================
   Cartas de colores — vacía tu mano antes que nadie. Se juega
   una carta del mismo color o el mismo número/símbolo.
   Diseño propio. De 2 a 4 jugadores o solo contra la máquina.
   ============================================================ */
(function () {
  "use strict";
  const COL = ["#e0314b", "#2f6fe0", "#1fae6b", "#f2b705"];
  const OSC = ["#9c1730", "#1b4aa8", "#0f7a47", "#b98700"];
  const NOMC = ["rojo", "azul", "verde", "amarillo"];
  // valores: 0-9 números, 10 salta, 11 cambia sentido, 12 roba 2, 13 comodín, 14 comodín roba 4
  const GLI = ["●", "▲", "■", "★"];
  const SIM = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "⛔", "⇄", "+2", "✦", "+4"];
  App.util.css("colorines", `
.cc-k{position:relative}
.cc-k .gl{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-size:.8rem;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.35);line-height:1}
.cc{display:flex;flex-direction:column;gap:8px;width:100%;align-items:stretch}
.cc-riv{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.cc-r{background:rgba(255,255,255,.55);border-radius:14px;padding:4px 8px;display:flex;align-items:center;gap:6px;font-weight:800;font-size:.8rem;min-width:0}
.cc-r.act{background:#fff;box-shadow:0 3px 0 rgba(42,29,21,.15)}
.cc-r .abanico{display:flex}
.cc-r .abanico i{width:12px;height:18px;border-radius:3px;background:linear-gradient(145deg,#7a5cc9,#4a2f8a);border:1.5px solid #fff;margin-left:-6px;box-shadow:0 1px 0 rgba(42,29,21,.3)}
.cc-r .abanico i:first-child{margin-left:0}
.cc-mesa{display:flex;align-items:center;justify-content:center;gap:18px;padding:6px 0;position:relative}
.cc-k{width:64px;height:92px;border-radius:12px;position:relative;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 4px 0 rgba(42,29,21,.28);color:#fff;font-weight:800;font-family:inherit;padding:0;cursor:default;user-select:none}
.cc-k .o{width:70%;height:64%;border-radius:50%;background:rgba(255,255,255,.93);display:flex;align-items:center;justify-content:center;transform:rotate(-18deg);font-size:1.5rem;box-shadow:inset 0 -3px 0 rgba(0,0,0,.1)}
.cc-k .o b{transform:rotate(18deg);display:block;line-height:1}
.cc-k .e{position:absolute;font-size:.72rem;line-height:1}
.cc-k .e.a{top:3px;left:5px}.cc-k .e.b{bottom:3px;right:5px;transform:rotate(180deg)}
.cc-k.m{width:50px;height:72px;border-radius:10px}.cc-k.m .o{font-size:1.15rem}.cc-k.m .e{font-size:.6rem}
.cc-k.com{background:conic-gradient(#e0314b 0 25%,#2f6fe0 0 50%,#1fae6b 0 75%,#f2b705 0)}
.cc-k.dorso{background:linear-gradient(145deg,#7a5cc9,#4a2f8a)}
.cc-k.dorso .o{background:#ffc93c;color:var(--tinta);font-size:.85rem}
.cc-k.btn-r{cursor:pointer}
.cc-k.btn-r.pulsa{box-shadow:0 0 0 4px #ffc93c,0 4px 0 rgba(42,29,21,.28)}
.cc-col{position:absolute;right:calc(50% - 130px);top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 0 rgba(42,29,21,.3)}
.cc-info{text-align:center;font-weight:800;color:var(--tinta);text-shadow:none;font-size:.95rem;min-height:1.2em}
.cc-mano{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;justify-items:center;background:rgba(255,255,255,.35);border-radius:16px;padding:8px 4px}
.cc-mano .cc-k{width:100%;max-width:56px;height:auto;aspect-ratio:52/74;cursor:pointer}
.cc-mano .cc-k .o{font-size:1.25rem}
.cc-mano .cc-k.no{filter:saturate(.6) brightness(.9)}
.cc-mano .cc-k.si{box-shadow:0 0 0 4px #e8a400,0 4px 0 rgba(42,29,21,.28);transform:translateY(-6px)}
.cc-elige{display:flex;gap:10px;justify-content:center}
.cc-elige button{width:54px;height:54px;border-radius:50%;border:3px solid #fff;box-shadow:inset 0 -5px 0 rgba(0,0,0,.2),0 3px 0 rgba(42,29,21,.28);cursor:pointer}
`);

  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function baraja() {
    const d = [];
    for (let c = 0; c < 4; c++) { d.push({ c, v: 0 }); for (let v = 1; v <= 12; v++) { d.push({ c, v }); d.push({ c, v }); } }
    for (let k = 0; k < 4; k++) { d.push({ c: 4, v: 13 }); d.push({ c: 4, v: 14 }); }
    return d;
  }
  function mezclar(e, arr) {
    const r = rng(e.seed); e.seed = Math.floor(r() * 4e9);
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  function roba(e, s, k) {
    for (let i = 0; i < k; i++) {
      if (!e.mazo.length) { const top = e.mesa.pop(); e.mazo = mezclar(e, e.mesa); e.mesa = [top]; }
      if (!e.mazo.length) return;
      e.manos[s].push(e.mazo.pop());
    }
  }
  const sig = (e, s, k) => { let x = s; for (let i = 0; i < k; i++) x = (x + e.dir + e.np) % e.np; return x; };
  function vale(e, k) {
    const top = e.mesa[e.mesa.length - 1];
    return k.c === 4 || k.c === e.col || (top.c !== 4 && k.v === top.v);
  }

  function botColorines(e, quien) {
    const mano = e.manos[quien];
    const jug = mano.map((k, i) => ({ k, i })).filter((x) => vale(e, x.k));
    if (!jug.length) return { t: "r" };
    const norm = jug.filter((x) => x.k.c !== 4);
    const elegida = norm.length ? App.ia.azar(norm.filter((x) => x.k.v >= 10).length && Math.random() < 0.6 ? norm.filter((x) => x.k.v >= 10) : norm) : App.ia.azar(jug);
    const cuentas = [0, 0, 0, 0]; mano.forEach((k, i) => { if (i !== elegida.i && k.c < 4) cuentas[k.c]++; });
    const col = cuentas.indexOf(Math.max(...cuentas));
    return { t: "j", i: elegida.i, col: elegida.k.c === 4 ? col : undefined };
  }

  App.registrar({
    id: "colorines",
    solo: true,
    jugadores: [2, 4],
    nombre: "Cartas de colores",
    icono: "🎴",
    color: "linear-gradient(140deg,#2f6fe0,#1fae6b)",
    desc: "Vacía tu mano jugando colores y números.",
    reglas: [
      "Cada jugador empieza con <b>7 cartas</b>. Gana quien se queda <b>sin cartas</b> primero.",
      "En tu turno juega una carta que sea del <b>mismo color</b> o tenga el <b>mismo número o símbolo</b> que la de la mesa.",
      "Si no puedes (o no quieres), toca el <b>mazo</b>: robas una carta y pasa el turno.",
      "⛔ <b>Salta</b>: el siguiente jugador pierde su turno. ⇄ <b>Cambia el sentido</b> de la partida.",
      "+2 : el siguiente roba 2 cartas y pierde el turno.",
      "✦ <b>Comodín</b>: lo puedes jugar siempre y eliges el color. +4 : además el siguiente roba 4 y pierde el turno.",
    ],
    opciones: [{ id: "m", nombre: "Cartas al empezar", valores: [[7, "7 cartas"], [5, "5 cartas (rápida)"]] }],
    preparar(op) { return { m: +op.m || 7, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      let pendiente = null; // índice de comodín esperando color
      return App.turnos(ctx, {
        fichas: ["🎴", "🎴", "🎴", "🎴"],
        bot: (e, q) => botColorines(e, q),
        textoTurno: () => "Te toca: juega o roba",
        retardo: 1000,
        inicial() {
          const np = ctx.jugadores.length;
          const e = { turno: 0, np, dir: 1, seed: ctx.config.seed, mazo: [], mesa: [], manos: Array.from({ length: np }, () => []), col: 0, ult: "" };
          e.mazo = mezclar(e, baraja());
          for (let s = 0; s < np; s++) roba(e, s, ctx.config.m || 7);
          let k; do { k = e.mazo.pop(); if (k.c === 4 || k.v >= 10) e.mazo.unshift(k); } while (k.c === 4 || k.v >= 10);
          e.mesa.push(k); e.col = k.c; return e;
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          if (mov.t === "r") { roba(e, quien, 1); e.ult = "robó una carta"; e.q = quien; e.turno = sig(e, quien, 1); return; }
          if (mov.t !== "j") return;
          const k = e.manos[quien][mov.i];
          if (!k || !vale(e, k)) return;
          if (k.c === 4 && !(mov.col >= 0 && mov.col <= 3)) return;
          e.manos[quien].splice(mov.i, 1); e.mesa.push(k); e.col = k.c === 4 ? mov.col : k.c; e.q = quien;
          e.ult = `jugó ${SIM[k.v]}${k.c === 4 ? " y pidió " + NOMC[mov.col] : ""}`;
          if (e.manos[quien].length === 0) { e.turno = quien; return; }
          let sal = 1;
          if (k.v === 10) sal = 2;
          else if (k.v === 11) { if (e.np === 2) sal = 2; else { e.dir = -e.dir; } }
          else if (k.v === 12) { roba(e, sig(e, quien, 1), 2); sal = 2; }
          else if (k.v === 14) { roba(e, sig(e, quien, 1), 4); sal = 2; }
          e.turno = sig(e, quien, sal);
        },
        fin(e) {
          const g = e.manos.findIndex((m) => m.length === 0);
          return g >= 0 ? { ganador: g, ganadores: [g], texto: "Se ha quedado sin cartas." } : null;
        },
        pintar(el, e, api) {
          const top = e.mesa[e.mesa.length - 1];
          const carta = (k, cls, extra) => `<button class="cc-k ${k.c === 4 ? "com" : ""} ${cls || ""}" ${k.c < 4 ? `style="background:linear-gradient(145deg,${COL[k.c]},${OSC[k.c]})"` : ""} ${extra || ""} aria-label="${k.c < 4 ? NOMC[k.c] + " " : "comodín "}${SIM[k.v]}"><span class="e a">${SIM[k.v]}</span><span class="o" style="color:${k.c < 4 ? COL[k.c] : "#2a1d15"}"><b>${SIM[k.v]}</b></span><span class="e b">${SIM[k.v]}</span>${k.c < 4 ? `<span class="gl" aria-hidden="true">${GLI[k.c]}</span>` : ""}</button>`;
          const rivales = Array.from({ length: e.np }, (_, s) => s).filter((s) => s !== api.yo);
          const mi = e.manos[api.yo];
          if (!api.miTurno || (pendiente != null && !mi[pendiente])) pendiente = null;
          el.innerHTML = `<div class="cc">
            <div class="cc-riv">${rivales.map((s) => `<div class="cc-r ${e.turno === s ? "act" : ""}"><span>${api.esc(api.nombre(s))}</span><span class="abanico">${Array.from({ length: Math.min(8, e.manos[s].length) }, () => "<i></i>").join("")}</span><b>${e.manos[s].length}</b></div>`).join("")}</div>
            <div class="cc-mesa">
              <button class="cc-k dorso btn-r ${api.miTurno && pendiente == null ? "pulsa" : ""}" id="cc-roba" aria-label="Robar"><span class="o"><b>${e.mazo.length}</b></span></button>
              ${carta(top, "")}
              <span class="cc-col" style="background:${COL[e.col]}" title="Color: ${NOMC[e.col]}"></span>
            </div>
            <div class="cc-info">${pendiente != null ? "Elige el color" : e.ult ? `${api.esc(api.nombre(e.q))} ${e.ult}` : "&nbsp;"}</div>
            ${pendiente != null ? `<div class="cc-elige">${COL.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="${NOMC[i]}"></button>`).join("")}</div>` : `<div class="cc-mano">${mi.map((k, i) => carta(k, api.miTurno ? (vale(e, k) ? "si" : "no") : "", `data-i="${i}"`)).join("")}</div>`}
          </div>`;
          const roba = el.querySelector("#cc-roba");
          roba.onclick = () => { if (!api.miTurno) return api.aviso("Espera tu turno"); pendiente = null; api.sonido.toc(); api.jugar({ t: "r" }); };
          el.querySelectorAll(".cc-mano .cc-k").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const i = +b.dataset.i, k = mi[i];
            if (!vale(e, k)) return api.aviso("Esa carta no se puede jugar");
            if (k.c === 4) { pendiente = i; api.sonido.toc(); api.refrescar(); return; }
            api.sonido.bien(); api.vibrar(15); api.jugar({ t: "j", i });
          }));
          el.querySelectorAll(".cc-elige button").forEach((b) => (b.onclick = () => { const i = pendiente; pendiente = null; api.sonido.bien(); api.jugar({ t: "j", i, col: +b.dataset.c }); }));
        },
      });
    },
  });
})();
