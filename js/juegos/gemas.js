/* ============================================================
   Mercader de gemas — junta gemas, compra talleres que te dan
   descuentos permanentes y atrae a clientes VIP. Gana quien
   llegue a 15 puntos (se termina la ronda). De 2 a 4 jugadores.
   Cartas y clientes generados con diseño propio.
   ============================================================ */
(function () {
  "use strict";
  const COL = ["#e0314b", "#2f6fe0", "#1fae6b", "#f2b705", "#9b5cff"];
  const OSC = ["#9c1730", "#1b4aa8", "#0f7a47", "#b98700", "#6a35c9"];
  const NOM = ["Rubí", "Zafiro", "Esmeralda", "Topacio", "Amatista"];
  const META = 15, MAXG = 10;

  App.util.css("gemas", `
.mg{display:flex;flex-direction:column;gap:5px;width:100%}
.mg-vip{display:flex;gap:5px;justify-content:center;min-height:34px}
.mg-v{background:rgba(255,255,255,.9);border-radius:10px;padding:2px 6px;display:flex;gap:3px;align-items:center;font-weight:800;font-size:.72rem;box-shadow:0 2px 0 rgba(42,27,61,.2)}
.mg-v .r{width:15px;height:15px;border-radius:4px;color:#fff;font-size:.62rem;display:flex;align-items:center;justify-content:center}
.mg-fila{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.mg-c{border:0;padding:0;border-radius:12px;background:#fff;box-shadow:0 3px 0 rgba(42,27,61,.22);overflow:hidden;display:flex;flex-direction:column;cursor:pointer;font:inherit;color:#2a1b3d;position:relative;text-align:left}
.mg-c .h{display:flex;justify-content:space-between;align-items:center;padding:2px 6px;color:#fff;font-weight:800;font-size:.95rem}
.mg-c .h i{width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:inset 0 -2px 0 rgba(0,0,0,.2)}
.mg-c .k{display:flex;flex-wrap:wrap;gap:2px;padding:3px;align-content:flex-end;flex:1}
.mg-c .k b{min-width:17px;height:17px;border-radius:50%;color:#fff;font-size:.68rem;display:flex;align-items:center;justify-content:center;border:1.5px solid rgba(255,255,255,.9)}
.mg-c.vacio{background:rgba(255,255,255,.25);box-shadow:none;pointer-events:none}
.mg-c.puedo{box-shadow:0 0 0 3px #ffc93c,0 3px 0 rgba(42,27,61,.22)}
.mg-c.nopuedo{opacity:.82}
.mg-banco{display:flex;gap:5px;justify-content:space-between}
.mg-g{flex:1;border:0;border-radius:14px;padding:3px 0 4px;font:inherit;display:flex;flex-direction:column;align-items:center;gap:1px;background:rgba(255,255,255,.55);cursor:pointer;min-width:0}
.mg-g .t{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:1rem;border:2.5px solid #fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.2),0 2px 0 rgba(42,27,61,.25)}
.mg-g small{font-size:.62rem;font-weight:800;color:#2a1b3d}
.mg-g.sel{background:#fff;box-shadow:0 0 0 3px #ff4f6d}
.mg-yo{background:rgba(255,255,255,.7);border-radius:16px;padding:5px 7px;display:flex;flex-direction:column;gap:3px}
.mg-yo .fila2{display:flex;gap:6px;align-items:center;justify-content:space-between}
.mg-yo .pt{font-weight:800;font-size:.8rem;white-space:nowrap}
.mg-bag{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.mg-bag span{color:var(--carbon);display:inline-flex;align-items:center;gap:2px;font-weight:800;font-size:.72rem}
.mg-bag span i{width:15px;height:15px;border-radius:50%;display:inline-block;border:1.5px solid #fff;box-shadow:0 1px 0 rgba(42,27,61,.3)}
.mg-bag span u{width:15px;height:15px;border-radius:4px;display:inline-block;text-decoration:none;color:#fff;font-size:.62rem;text-align:center;line-height:15px}
.mg-res{display:flex;gap:4px}
.mg-res .mg-c{flex:1;max-width:25%}
.mg-riv{font-size:.7rem;font-weight:700;color:var(--tinta);text-shadow:none;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.mg-acc{display:flex;gap:8px}
.mg-info{font-weight:800;color:var(--tinta);text-shadow:none;text-align:center;font-size:.85rem;min-height:1.1em}
`);

  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function mazo(nivel, cuantos, r) {
    const out = [];
    for (let i = 0; i < cuantos; i++) {
      const b = i % 5, total = nivel === 1 ? 3 + Math.floor(r() * 3) : nivel === 2 ? 5 + Math.floor(r() * 4) : 8 + Math.floor(r() * 4);
      const otros = [0, 1, 2, 3, 4].filter((c) => c !== b).sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2));
      const c = [0, 0, 0, 0, 0];
      for (let k = 0; k < total; k++) c[otros[k % otros.length]]++;
      const pt = nivel === 1 ? (total >= 5 && r() < 0.35 ? 1 : 0) : nivel === 2 ? Math.min(3, 1 + Math.floor((total - 5) / 1.5)) : Math.min(5, 3 + Math.floor((total - 8) / 1.5));
      out.push({ id: nivel * 100 + i, l: nivel - 1, b, pt, c });
    }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const total = (P) => P.gem.reduce((a, b) => a + b, 0) + P.com;
  function pago(P, carta) {
    const pay = [0, 0, 0, 0, 0]; let falta = 0;
    for (let c = 0; c < 5; c++) { const need = Math.max(0, carta.c[c] - P.bonos[c]), uso = Math.min(need, P.gem[c]); pay[c] = uso; falta += need - uso; }
    return falta <= P.com ? { pay, com: falta } : null;
  }
  const carta = (e, mov) => (mov.t === "c" ? (e.mesa[mov.l] || [])[mov.i] : (e.pj[e.turno].res || [])[mov.i]);

  App.registrar({
    id: "gemas",
    solo: true,
    jugadores: [2, 4],
    nombre: "Mercader de gemas",
    icono: "💎",
    color: "linear-gradient(140deg,#9b5cff,#1fae6b)",
    desc: "Junta gemas, monta talleres y atrae clientes VIP.",
    reglas: [
      "Eres un mercader de gemas. Gana quien llegue primero a <b>15 puntos</b> (cuando alguien llega, se termina la ronda para que todos jueguen los mismos turnos).",
      "Hay 5 tipos de gema (rubí, zafiro, esmeralda, topacio y amatista) y una <b>perla ⭐ comodín</b>. Puedes tener como mucho <b>10 gemas</b> en la mano.",
      "En tu turno haces <b>una</b> de estas tres cosas:",
      "① <b>Coger gemas</b>: 3 de colores distintos (1 de cada), o 2 del mismo color si quedan al menos 4 de ese color. Toca las gemas del banco y pulsa «Coger».",
      "② <b>Reservar un taller</b> (máx. 3): te lo guardas y recibes una perla ⭐. Los reservados los compras cuando quieras.",
      "③ <b>Comprar un taller</b> (de la mesa o reservado) pagando las gemas que indica. Los talleres que ya tienes <b>te hacen descuento permanente</b>: cada taller de un color cuenta como una gema de ese color gratis. La perla ⭐ vale por cualquier color.",
      "Cada taller da puntos (el número de arriba a la izquierda). Los <b>clientes VIP</b> de arriba (3 puntos) vienen solos a verte cuando tienes los talleres que piden.",
      "Toca un taller para ver si puedes comprarlo (se marca en amarillo los que sí).",
    ],
    opciones: [],
    preparar() { return { seed: Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      const NP = ctx.jugadores.length;
      let sel = [];
      return App.turnos(ctx, {
        fichaJugador: true,
        retardo: 1100,
        textoTurno: () => "Te toca: coge gemas, reserva o compra",
        puntos: (e) => e.pj.map((p) => p.pts),
        bot: (e, q) => botGemas(e, q),
        inicial: () => {
          const r = rng(ctx.config.seed), m = [mazo(1, 40, r), mazo(2, 30, r), mazo(3, 20, r)];
          const mesa = m.map((d) => d.splice(0, 4));
          const nobles = [];
          for (let i = 0; i < NP + 1; i++) {
            const cs = [0, 1, 2, 3, 4].sort(() => r() - 0.5);
            const req = [0, 0, 0, 0, 0];
            if (r() < 0.5) cs.slice(0, 3).forEach((c) => (req[c] = 3)); else cs.slice(0, 2).forEach((c) => (req[c] = 4));
            nobles.push(req);
          }
          const n = NP === 2 ? 4 : NP === 3 ? 5 : 7;
          return { turno: 0, np: NP, banco: Array(5).fill(n), com: 5, mesa, mazos: m, nobles, pj: Array.from({ length: NP }, () => ({ gem: [0, 0, 0, 0, 0], com: 0, bonos: [0, 0, 0, 0, 0], res: [], pts: 0, n: 0 })), ultima: false, final: false, ult: null };
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.final) return;
          const P = e.pj[quien];
          const reponer = (l, i) => { e.mesa[l][i] = e.mazos[l].length ? e.mazos[l].shift() : null; };
          if (mov.t === "g") {
            const cs = (mov.c || []).map((x) => x | 0);
            if (!cs.length || cs.length > 3 || cs.some((c) => c < 0 || c > 4)) return;
            if (cs.length === 2 && cs[0] === cs[1]) { if (e.banco[cs[0]] < 4) return; }
            else if (new Set(cs).size !== cs.length || cs.some((c) => e.banco[c] < 1)) return;
            else if (cs.length < 3 && [0, 1, 2, 3, 4].filter((c) => e.banco[c] > 0 && !cs.includes(c)).length) return;
            if (total(P) + cs.length > MAXG) return;
            cs.forEach((c) => { P.gem[c]++; e.banco[c]--; });
            e.ult = { q: quien, t: "g", c: cs };
          } else if (mov.t === "r") {
            const c = (e.mesa[mov.l] || [])[mov.i];
            if (!c || P.res.length >= 3) return;
            P.res.push(c); reponer(mov.l, mov.i);
            if (e.com > 0 && total(P) < MAXG) { P.com++; e.com--; }
            e.ult = { q: quien, t: "r", l: mov.l };
          } else if (mov.t === "c" || mov.t === "cr") {
            const c = carta(e, mov);
            if (!c) return;
            const pg = pago(P, c);
            if (!pg) return;
            for (let k = 0; k < 5; k++) { P.gem[k] -= pg.pay[k]; e.banco[k] += pg.pay[k]; }
            P.com -= pg.com; e.com += pg.com;
            P.bonos[c.b]++; P.pts += c.pt; P.n++;
            if (mov.t === "c") reponer(mov.l, mov.i); else P.res.splice(mov.i, 1);
            e.ult = { q: quien, t: "c", b: c.b, pt: c.pt };
          } else return;
          const k = e.nobles.findIndex((rq) => rq.every((n, c) => P.bonos[c] >= n));
          if (k >= 0) { e.nobles.splice(k, 1); P.pts += 3; e.ult.vip = true; }
          if (P.pts >= META) e.ultima = true;
          e.turno = (quien + 1) % e.np;
          if (e.ultima && e.turno === 0) e.final = true;
        },
        fin(e) {
          if (!e.final) return null;
          const mx = Math.max(...e.pj.map((p) => p.pts)), c1 = e.pj.map((p, i) => (p.pts === mx ? i : -1)).filter((i) => i >= 0);
          const mn = Math.min(...c1.map((i) => e.pj[i].n)), gan = c1.filter((i) => e.pj[i].n === mn);
          const texto = e.pj.map((p) => p.pts).join(" - ") + " puntos";
          return gan.length === 1 ? { ganador: gan[0], ganadores: [gan[0]], texto } : { ganador: gan[0], ganadores: gan, empate: true, texto };
        },
        pintar(el, e, api) {
          const yo = api.yo, P = e.pj[yo], miTurno = api.miTurno;
          if (!miTurno) sel = [];
          const W = Math.min(el.clientWidth || 360, 460), cw = Math.floor((W - 15) / 4);
          const costes = (c) => c.c.map((n, k) => (n ? `<b style="background:${COL[k]}">${n}</b>` : "")).join("");
          const tarjeta = (c, l, i, tipo) => {
            if (!c) return `<div class="mg-c vacio" style="height:${Math.floor(cw * 0.9)}px"></div>`;
            const pg = pago(P, c), ok = miTurno && pg;
            return `<button class="mg-c ${ok ? "puedo" : miTurno ? "nopuedo" : ""}" data-t="${tipo}" data-l="${l}" data-i="${i}" style="height:${Math.floor(cw * 0.9)}px" aria-label="Taller">
              <div class="h" style="background:${COL[c.b]}"><span>${c.pt || ""}</span><i></i></div><div class="k">${costes(c)}</div></button>`;
          };
          const vip = e.nobles.map((rq) => `<div class="mg-v">👑3 ${rq.map((n, k) => (n ? `<span class="r" style="background:${COL[k]}">${n}</span>` : "")).join("")}</div>`).join("");
          const filas = [2, 1, 0].map((l) => `<div class="mg-fila">${e.mesa[l].map((c, i) => tarjeta(c, l, i, "c")).join("")}</div>`).join("");
          const banco = `<div class="mg-banco">${[0, 1, 2, 3, 4].map((k) => `<button class="mg-g ${sel.filter((x) => x === k).length ? "sel" : ""}" data-g="${k}" aria-label="${NOM[k]}"><span class="t" style="background:${COL[k]}">${sel.filter((x) => x === k).length ? "+" + sel.filter((x) => x === k).length : e.banco[k]}</span><small>${e.banco[k]}</small></button>`).join("")}
            <div class="mg-g" style="cursor:default"><span class="t" style="background:linear-gradient(140deg,#ffe08a,#ff9f1c)">⭐</span><small>${e.com}</small></div></div>`;
          const bolsa = (p) => `<div class="mg-bag">${p.gem.map((n, k) => (n ? `<span><i style="background:${COL[k]}"></i>${n}</span>` : "")).join("")}${p.com ? `<span><i style="background:#ffc93c"></i>${p.com}⭐</span>` : ""}${p.bonos.map((n, k) => (n ? `<span><u style="background:${COL[k]}">${n}</u></span>` : "")).join("")}${!total(p) && !p.bonos.some((x) => x) ? '<span style="opacity:1;color:#4a3b30">sin nada aún</span>' : ""}</div>`;
          const rivales = e.pj.map((p, s) => (s === yo ? "" : `<div class="mg-riv"><b>${api.esc(api.nombre(s))}</b>${bolsa(p)}${p.res.length ? `<span>📌${p.res.length}</span>` : ""}</div>`)).join("");
          const valido = validar(e, sel);
          const mio = `<div class="mg-yo"><div class="fila2">${bolsa(P)}<span class="pt">⭐${P.pts} pts</span></div>
            ${P.res.length ? `<div class="mg-res">${P.res.map((c, i) => tarjeta(c, 0, i, "cr")).join("")}</div>` : ""}</div>`;
          el.innerHTML = `<div class="mg"><div class="mg-vip">${vip}</div>${filas}${banco}
            <div class="mg-info">${sel.length ? (valido === true ? `Coger: ${sel.map((k) => NOM[k]).join(", ")}` : valido) : e.ultima ? "¡Última ronda! Alguien ha llegado a 15" : ""}</div>
            ${sel.length && miTurno ? `<div class="mg-acc"><button class="btn crece" id="mg-no">Cancelar</button><button class="btn tomate crece" id="mg-si" ${valido === true ? "" : "disabled"}>Coger gemas</button></div>` : ""}
            ${mio}${rivales}</div>`;
          el.querySelectorAll(".mg-g[data-g]").forEach((b) => (b.onclick = () => {
            if (!miTurno) return api.aviso("Espera tu turno");
            const k = +b.dataset.g, n = sel.filter((x) => x === k).length;
            if (n === 0) { if (sel.length >= 3 || (sel.length === 2 && sel[0] === sel[1])) sel = [k]; else if (sel.length === 1 && sel[0] === k) sel.push(k); else sel.push(k); }
            else if (n === 1 && sel.length === 1 && e.banco[k] >= 4) sel.push(k);
            else sel = sel.filter((x) => x !== k);
            api.sonido.toc(); api.refrescar();
          }));
          el.querySelectorAll(".mg-c[data-t]").forEach((b) => (b.onclick = async () => {
            const t = b.dataset.t, l = +b.dataset.l, i = +b.dataset.i, c = t === "c" ? e.mesa[l][i] : P.res[i];
            if (!c) return;
            const pg = pago(P, c);
            const detalle = `<p style="margin:0">${COL.map((col, k) => (c.c[k] ? `<span style="display:inline-flex;align-items:center;gap:2px;margin-right:6px"><i style="width:16px;height:16px;border-radius:50%;background:${col};display:inline-block"></i>${c.c[k]}</span>` : "")).join("")}</p>`;
            const info = `<h3>Taller de ${NOM[c.b]}${c.pt ? ` · ${c.pt} punto${c.pt > 1 ? "s" : ""}` : ""}</h3>${detalle}<p class="peq" style="margin:0">Te da un descuento permanente de ${NOM[c.b]}.</p>
              <p class="peq" style="margin:0">${!miTurno ? "Espera a tu turno para jugar." : pg ? `Puedes comprarlo: pagas ${pg.pay.map((n, k) => (n ? `${n} ${NOM[k]}` : "")).filter(Boolean).concat(pg.com ? [`${pg.com} ⭐`] : []).join(", ") || "nada (¡gratis!)"}.` : "Aún no te llegan las gemas para comprarlo."}</p>`;
            const botones = [{ txt: "Cerrar", valor: 0 }];
            if (miTurno && t === "c" && P.res.length < 3) botones.push({ txt: "📌 Reservar", valor: 2, clase: "mostaza" });
            if (miTurno && pg) botones.push({ txt: "Comprar", valor: 1, clase: "tomate" });
            const v = await ctx.dialogo(info, botones);
            if (v === 1) { api.sonido.bien(); api.vibrar(30); api.jugar(t === "c" ? { t: "c", l, i } : { t: "cr", i }); }
            else if (v === 2) { api.sonido.toc(); api.jugar({ t: "r", l, i }); }
          }));
          const si = el.querySelector("#mg-si"), no = el.querySelector("#mg-no");
          if (si) si.onclick = () => { const c = sel.slice(); sel = []; api.sonido.bien(); api.vibrar(20); api.jugar({ t: "g", c }); };
          if (no) no.onclick = () => { sel = []; api.refrescar(); };
        },
      });

      function validar(e, s) {
        if (!s.length) return "";
        const P = e.pj[e.turno];
        if (total(P) + s.length > MAXG) return "Máximo 10 gemas en la mano";
        if (s.length === 2 && s[0] === s[1]) return true;
        if (s.length === 3) return true;
        const quedan = [0, 1, 2, 3, 4].filter((c) => e.banco[c] > 0 && !s.includes(c)).length;
        if (!quedan) return true;
        return s.length === 1 ? "Elige hasta 3 colores distintos (o toca otra vez para 2 iguales)" : "Elige un color más (3 distintos)";
      }
    },
  });

  /** Máquina: compra lo mejor que pueda; si no, junta gemas para el taller más cercano */
  function botGemas(e, q) {
    const P = e.pj[q];
    const opciones = [];
    e.mesa.forEach((fila, l) => fila.forEach((c, i) => { if (c) opciones.push({ c, mov: { t: "c", l, i } }); }));
    P.res.forEach((c, i) => opciones.push({ c, mov: { t: "cr", i } }));
    const compra = opciones.filter((o) => pago(P, o.c));
    if (compra.length) return App.ia.mejor(compra, (o) => o.c.pt * 3 + 1 + (P.bonos[o.c.b] < 2 ? 1 : 0) + Math.random()).mov;
    // objetivo: el taller al que le faltan menos gemas
    const falta = (c) => { let f = 0; for (let k = 0; k < 5; k++) f += Math.max(0, c.c[k] - P.bonos[k] - P.gem[k]); return f; };
    const obj = opciones.length ? App.ia.mejor(opciones, (o) => -falta(o.c) + o.c.pt * 0.6 + Math.random() * 0.3) : null;
    const necesita = [0, 1, 2, 3, 4].filter((k) => obj && e.banco[k] > 0 && obj.c.c[k] - P.bonos[k] - P.gem[k] > 0);
    const hueco = MAXG - total(P);
    if (hueco > 0) {
      const lista = necesita.concat([0, 1, 2, 3, 4].filter((k) => e.banco[k] > 0 && !necesita.includes(k)).sort(() => Math.random() - 0.5));
      const dist = lista.slice(0, Math.min(3, hueco));
      const libres = [0, 1, 2, 3, 4].filter((k) => e.banco[k] > 0);
      if (dist.length === Math.min(3, libres.length) && dist.length) return { t: "g", c: dist };
      if (necesita.length === 1 && e.banco[necesita[0]] >= 4 && hueco >= 2) return { t: "g", c: [necesita[0], necesita[0]] };
    }
    // sin hueco: reservar o comprar algo; si nada, intenta devolver turno reservando
    const reservable = e.mesa.flatMap((f, l) => f.map((c, i) => (c ? { l, i, c } : null)).filter(Boolean));
    if (P.res.length < 3 && reservable.length) { const r = App.ia.mejor(reservable, (x) => x.c.pt + Math.random()); return { t: "r", l: r.l, i: r.i }; }
    return null;
  }
})();
