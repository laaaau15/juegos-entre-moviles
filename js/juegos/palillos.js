/* ============================================================
   Palillos (tipo Nim, versión «quien se lleva el último pierde»).
   Por turnos se quitan palillos de UNA sola fila.
   ============================================================ */
(function () {
  "use strict";
  const FILAS = { 3: [1, 3, 5], 4: [1, 3, 5, 7], 5: [1, 3, 5, 7, 9] };
  App.util.css("palillos", `
.pl{display:flex;flex-direction:column;gap:12px;align-items:center;width:100%;padding:8px 0}
.pl-fila{display:flex;gap:9px;justify-content:center;align-items:flex-end;min-height:clamp(46px,10vh,84px)}
.pl-p{width:26px;height:clamp(46px,10vh,84px);border:0;padding:0;border-radius:13px 13px 8px 8px;cursor:pointer;position:relative;
  background:linear-gradient(90deg,#e0903a,#ffcf6b 45%,#e0903a);box-shadow:0 4px 0 rgba(42,27,61,.28);transition:transform .15s,opacity .2s}
.pl-p::before{content:"";position:absolute;left:0;right:0;top:0;height:16px;border-radius:13px 13px 3px 3px;background:linear-gradient(90deg,#d6293f,#ff6b81 45%,#d6293f)}
.pl-p.sel{transform:translateY(-10px) scale(1.06);outline:3px solid #fff;outline-offset:1px;filter:brightness(1.12)}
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
    opciones: [{ id: "f", nombre: "Filas", valores: [[4, "4 filas (clásica)"], [3, "3 filas (rápida)"], [5, "5 filas (larga)"]] }],
    preparar(op) { return { f: +op.f || 4 }; },
    iniciar(ctx) {
      const base = FILAS[ctx.config.f] || FILAS[4];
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
          el.innerHTML = `<div class="pl ${api.miTurno ? "" : "bloq"}">${e.f.map((n, r) => `<div class="pl-fila">${Array.from({ length: n }, (_, i) =>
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
