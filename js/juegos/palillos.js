/* ============================================================
   Palillos (tipo Nim, versión «quien se lleva el último pierde»).
   Por turnos se quitan palillos de UNA sola fila.
   ============================================================ */
(function () {
  "use strict";
  const FILAS = { 3: [3, 5, 7], 4: [3, 5, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 5, 7, 9, 11], 7: [1, 3, 5, 7, 9, 11, 13] };
  App.util.css("palillos", `
.pl{display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;padding:4px 0}
.pl-fila{display:flex;gap:var(--g,8px);justify-content:center;align-items:flex-end;min-height:var(--h,86px);padding:6px 12px 10px;border-radius:14px;position:relative}
.pl-fila::after{content:"";position:absolute;left:4px;right:4px;bottom:2px;height:8px;border-radius:5px;background:linear-gradient(180deg,var(--miel),var(--miel-o));box-shadow:0 3px 4px rgba(0,0,0,.3);z-index:0}
.pl-p{width:var(--w,24px);height:var(--h,86px);border:0;padding:0;border-radius:6px 6px 4px 4px;cursor:pointer;position:relative;z-index:1;flex:none;
  background:linear-gradient(90deg,rgba(255,255,255,.45) 0 14%,transparent 30%,transparent 70%,rgba(0,0,0,.25) 100%),repeating-linear-gradient(180deg,transparent 0 18px,rgba(120,70,10,.35) 18px 20px),linear-gradient(90deg,#e6a64a,#ffd47a 45%,#d98c2a);
  box-shadow:0 5px 5px rgba(0,0,0,.35);transition:transform .15s,opacity .25s,filter .15s}
.pl-p::before{content:"";position:absolute;left:-1px;right:-1px;top:-7px;height:calc(var(--w,24px) + 4px);border-radius:50% 50% 40% 40%;background:radial-gradient(circle at 35% 30%,#ff9aa8,#e0314b 55%,#8a1229);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 2px 3px rgba(0,0,0,.3)}
.pl-p.sel{transform:translateY(-12px) scale(1.06);filter:brightness(1.12) drop-shadow(0 0 5px #fff);z-index:2}
.pl-p.fuera{opacity:.18;pointer-events:none;transform:scale(.9)}
.pl.bloq .pl-p{cursor:default}
.pl-acc{width:100%;max-width:420px;margin-top:6px}
`);

  /** Máquina: estrategia del Nim «el que coge el último pierde» (a veces se despista) */
  function botPalillos(f) {
    const todas = [];
    f.forEach((n, r) => { for (let k = 1; k <= n; k++) todas.push({ r, k }); });
    if (Math.random() < 0.18) return App.ia.azar(todas);
    const grandes = f.filter((x) => x > 1).length, unos = f.filter((x) => x === 1).length;
    const buenas = todas.filter((m) => {
      const g = f.slice(); g[m.r] -= m.k;
      const gr = g.filter((x) => x > 1).length, un = g.filter((x) => x === 1).length;
      if (gr === 0) return un % 2 === 1;
      return g.reduce((a, b) => a ^ b, 0) === 0;
    });
    return buenas.length ? App.ia.azar(buenas) : App.ia.azar(todas);
  }

  App.registrar({
    id: "palillos",
    solo: true,
    jugadores: [2, 4],
    nombre: "Palillos",
    icono: "🥢",
    color: "linear-gradient(140deg,#ffc93c,#ff8a5c)",
    desc: "Quita palillos… ¡y no cojas el último!",
    reglas: [
      "Hay varias filas de palillos. Se juega por turnos.",
      "En tu turno eliges <b>una sola fila</b> y quitas los palillos que quieras de ella (uno, varios o todos).",
      "Toca un palillo: se marcan ese y todos los de su derecha. Luego pulsa <b>Quitar</b>.",
      "<b>Quien se lleve el último palillo pierde.</b>",
      "Truco: intenta dejar al otro una situación en la que haga lo que haga tenga que llevarse el último.",
    ],
    opciones: [{ id: "f", nombre: "Palillos", valores: [[5, "5 filas · 25 palillos"], [4, "4 filas · 24 palillos"], [3, "3 filas · 15 (rápida)"], [6, "6 filas · 36 (larga)"], [7, "7 filas · 49 (enorme)"]] }],
    preparar(op) { return { f: +op.f || 5 }; },
    iniciar(ctx) {
      const base = FILAS[ctx.config.f] || FILAS[5];
      let sel = null; // {r, i}: se marcan los palillos de la fila r desde el i hasta el final
      return App.turnos(ctx, {
        fichas: ["🥢", "🥢"],
        bot: (e) => botPalillos(e.f),
        textoTurno: () => "Te toca: elige palillos",
        inicial: () => ({ turno: 0, np: ctx.jugadores.length, f: base.slice(), ult: null }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          const r = mov.r, k = mov.k;
          if (!(r >= 0 && r < e.f.length) || !(k >= 1 && k <= e.f[r])) return;
          e.f[r] -= k; e.ult = { r, k, q: quien };
          e.turno = (quien + 1) % e.np;
        },
        fin(e) {
          if (e.f.some((x) => x > 0)) return null;
          const perdedor = (e.turno + e.np - 1) % e.np;
          return { ganador: e.np === 2 ? e.turno : -2, ganadores: Array.from({ length: e.np }, (_, i) => i).filter((i) => i !== perdedor), texto: e.np === 2 ? "El otro se ha llevado el último palillo." : "Pierde quien se ha llevado el último palillo." };
        },
        pintar(el, e, api) {
          if (sel && (!api.miTurno || e.f[sel.r] <= sel.i)) sel = null;
          const cuantos = sel ? e.f[sel.r] - sel.i : 0;
          const mx = Math.max(...e.f, 1), disp = Math.min(el.clientWidth || 360, 460) - 40, w = Math.max(14, Math.min(30, Math.floor((disp - (mx - 1) * 6) / mx))), alto = Math.max(46, Math.min(90, Math.floor(((window.innerHeight - 410) / e.f.length) - 22)));
          el.innerHTML = `<div class="pl ${api.miTurno ? "" : "bloq"}" style="--w:${w}px;--h:${alto}px;--g:${Math.max(4, Math.min(9, Math.round(w / 3)))}px">${e.f.map((n, r) => `<div class="pl-fila">${Array.from({ length: n }, (_, i) =>
            `<button class="pl-p ${sel && sel.r === r && i >= sel.i ? "sel" : ""}" data-r="${r}" data-i="${i}" aria-label="Palillo"></button>`).join("")}</div>`).join("")}
            ${e.ult && !sel ? `<p class="lema" style="margin:4px 0 0">${api.esc(api.nombre(e.ult.q))} quitó ${e.ult.k} de la fila ${e.ult.r + 1}</p>` : ""}
            <div class="pl-acc">${api.miTurno ? `<button class="btn grande tomate" id="pl-quita" ${cuantos ? "" : "disabled"}>${cuantos ? `Quitar ${cuantos} palillo${cuantos > 1 ? "s" : ""}` : "Toca un palillo"}</button>` : ""}</div></div>`;
          el.querySelectorAll(".pl-p").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            sel = { r: +b.dataset.r, i: +b.dataset.i };
            api.sonido.toc(); api.refrescar();
          }));
          const q = el.querySelector("#pl-quita");
          if (q) q.onclick = () => { const mov = { r: sel.r, k: cuantos }; sel = null; api.sonido.bien(); api.vibrar(20); api.jugar(mov); };
        },
      });
    },
  });
})();
