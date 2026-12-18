/* ============================================================
   Escoba — baraja española, 2 jugadores o solo. Se juega una
   carta y te llevas las de la mesa que con ella sumen 15.
   Si dejas la mesa vacía, ¡escoba! Se juega a 15 puntos.
   ============================================================ */
(function () {
  "use strict";
  const PALOS = [{ n: "oros", s: "🪙", c: "#c98f00" }, { n: "copas", s: "🏆", c: "#d6293f" }, { n: "espadas", s: "⚔️", c: "#2f6fe0" }, { n: "bastos", s: "🪵", c: "#1f8f5b" }];
  const NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const VAL = (k) => k.i + 1;            // 1..7, Sota 8, Caballo 9, Rey 10
  const nomNum = (k) => { const n = NUMS[k.i]; return n === 10 ? "S" : n === 11 ? "C" : n === 12 ? "R" : String(n); };
  App.util.css("escoba", `
.es{display:flex;flex-direction:column;gap:8px;width:100%;align-items:stretch}
.es-top{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.es-chip{background:rgba(255,255,255,.7);border-radius:14px;padding:4px 10px;font-weight:800;font-size:.95rem;display:flex;gap:6px;align-items:center}
.es-mesa{background:linear-gradient(160deg,#2f9e6e,#1f7a55);border-radius:20px;padding:10px 8px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),0 5px 0 rgba(42,27,61,.25);min-height:176px;display:flex;flex-wrap:wrap;gap:7px;justify-content:center;align-content:center;position:relative}
.es-mesa .vacia{color:#fff;font-weight:800;text-align:center}
.es-k{width:52px;height:74px;border-radius:10px;background:linear-gradient(160deg,#fff,#f1eadb);border:2px solid #fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.08),0 3px 0 rgba(42,27,61,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:inherit;font-weight:800;padding:0;cursor:pointer;line-height:1.05;position:relative;transition:transform .15s,box-shadow .15s,opacity .15s}
.es-k .n{font-size:1.35rem}.es-k .s{font-size:1.15rem}
.es-k .v{position:absolute;bottom:2px;right:4px;font-size:.8rem;font-weight:800;color:#5a4a6c}
.es-k.sel{transform:translateY(-6px);box-shadow:0 0 0 4px #ffc93c,0 4px 0 rgba(42,27,61,.3)}
.es-k.apaga{filter:saturate(.5) brightness(.9)}
.es-k.nueva{animation:esPon .35s cubic-bezier(.2,1.4,.5,1)}
@keyframes esPon{from{transform:scale(.4) translateY(-18px);opacity:0}}
.es-mano{display:flex;gap:12px;justify-content:center;background:rgba(255,255,255,.35);border-radius:18px;padding:10px 6px}
.es-mano .es-k{width:70px;height:100px}
.es-mano .es-k .n{font-size:1.9rem}.es-mano .es-k .s{font-size:1.6rem}.es-mano .es-k .v{font-size:.9rem}
.es-suma{background:#fff;border-radius:14px;padding:6px 10px;text-align:center;font-weight:800;font-size:.92rem;box-shadow:0 3px 0 rgba(42,27,61,.15);min-height:36px}
.es-suma.ok{background:#d9ffe9}
.es-acc{display:flex;gap:8px}
.es-acc .btn{flex:1;min-height:44px;font-size:.95rem}
.es-info{text-align:center;font-weight:800;color:var(--tinta);text-shadow:none;font-size:.86rem;min-height:1.2em}
.es-res{background:#fff4d6;border-radius:16px;padding:8px 12px;font-size:.8rem;font-weight:700;width:100%;text-align:center}
.es-res table{margin:4px auto 0;border-collapse:collapse}
.es-res td{padding:1px 8px}
@media (max-height:700px){.es-mesa{min-height:118px;padding:6px}.es-mano{padding:6px 4px;gap:8px}.es-mano .es-k{width:56px;height:80px}.es-mano .es-k .n{font-size:1.5rem}.es-top{gap:4px}.es-top>*{font-size:.7rem}}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /** Todas las formas de llevarse cartas de la mesa con la carta k (listas de índices) */
  function combos(mesa, k) {
    const out = [], n = mesa.length, obj = 15 - VAL(k);
    if (obj <= 0) return out;
    for (let m = 1; m < 1 << n; m++) {
      let s = 0; const l = [];
      for (let j = 0; j < n; j++) if (m & (1 << j)) { s += VAL(mesa[j]); l.push(j); if (s > obj) break; }
      if (s === obj) out.push(l);
    }
    return out;
  }

  function nuevaRonda(e) {
    const r = rng(e.seed); e.seed = Math.floor(r() * 4e9);
    const d = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 10; i++) d.push({ s, i });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    e.mazo = d; e.mesa = d.splice(0, 4); e.manos = [d.splice(0, 3), d.splice(0, 3)];
    e.cap = [[], []]; e.esc = [0, 0]; e.ultCap = -1; e.jug = 0; e.ronda++;
    e.turno = e.sale; e.sale = 1 - e.sale;
  }

  function cuentaRonda(e) {
    const p = [0, 0], det = [];
    const cmp = (nombre, f) => { const a = f(e.cap[0]), b = f(e.cap[1]); const g = a > b ? 0 : b > a ? 1 : -1; if (g >= 0) p[g]++; det.push([nombre, a, b, g]); };
    det.push(["Escobas", e.esc[0], e.esc[1], -2]); p[0] += e.esc[0]; p[1] += e.esc[1];
    cmp("Más cartas", (c) => c.length);
    cmp("Más oros", (c) => c.filter((k) => k.s === 0).length);
    cmp("Más sietes", (c) => c.filter((k) => k.i === 6).length);
    cmp("7 de oros", (c) => (c.some((k) => k.s === 0 && k.i === 6) ? 1 : 0));
    e.tot[0] += p[0]; e.tot[1] += p[1];
    e.res = { ronda: e.ronda, p, det };
  }

  function botEscoba(e, q) {
    const mano = e.manos[q], mesa = e.mesa;
    let mejor = null, mv = -Infinity;
    const valCarta = (k) => 1 + (k.s === 0 ? 0.7 : 0) + (k.i === 6 ? 1.6 : 0) + (k.s === 0 && k.i === 6 ? 4 : 0);
    mano.forEach((k, i) => {
      combos(mesa, k).forEach((l) => {
        let v = valCarta(k) + l.reduce((a, j) => a + valCarta(mesa[j]), 0);
        if (l.length === mesa.length) v += 12;
        if (v > mv) { mv = v; mejor = { i, t: l }; }
      });
    });
    if (mejor) return mejor;
    // nada que llevarse: suelta la carta que menos riesgo y menos valor tenga
    return { i: App.ia.mejor(mano.map((_, i) => i), (i) => {
      const k = mano[i];
      const total = mesa.reduce((a, c) => a + VAL(c), 0) + VAL(k);
      const riesgoEscoba = total >= 5 && total <= 14 ? 6 : 0;
      return -valCarta(k) * 2 - riesgoEscoba + Math.random() * 0.3;
    }), t: [] };
  }

  App.registrar({
    id: "escoba",
    solo: true,
    jugadores: [2, 2],
    nombre: "Escoba",
    icono: "🧹",
    color: "linear-gradient(140deg,#d6293f,#1f8f5b)",
    desc: "Suma 15 con la mesa y barre si puedes.",
    reglas: [
      "Baraja española. Cada carta vale su número; la <b>Sota 8</b>, el <b>Caballo 9</b> y el <b>Rey 10</b>.",
      "Cada uno tiene 3 cartas y hay 4 en la mesa. En tu turno juegas <b>una carta</b>.",
      "Si tu carta y una o varias de la mesa <b>suman 15</b>, te las llevas: toca tu carta, luego las de la mesa, y pulsa «Llevarme». Si no, la carta se queda en la mesa.",
      "Si te llevas todas las de la mesa, es una <b>¡escoba!</b> y vale 1 punto.",
      "Cuando se acaba el mazo, las cartas que quedan en la mesa son para el último que se llevó algo.",
      "Al final de cada ronda: 1 punto por cada escoba, y 1 punto para quien tenga <b>más cartas</b>, <b>más oros</b>, <b>más sietes</b> y el <b>7 de oros</b>.",
      "Gana quien llegue antes a los puntos elegidos.",
    ],
    opciones: [{ id: "meta", nombre: "¿Hasta cuántos puntos?", valores: [[15, "A 15 puntos"], [1, "Una sola ronda"], [21, "A 21 puntos"]] }],
    preparar(op) { return { meta: +op.meta || 15, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      let selMano = null, selMesa = [];
      return App.turnos(ctx, {
        fichas: ["🧹", "🧹"],
        bot: (e, q) => botEscoba(e, q),
        textoTurno: () => "Te toca: juega una carta",
        retardo: 1100,
        puntos: (e) => e.tot,
        inicial() {
          const e = { turno: 0, sale: 0, seed: ctx.config.seed, meta: ctx.config.meta, ronda: 0, tot: [0, 0], res: null, ult: null };
          nuevaRonda(e);
          return e;
        },
        aplicar(e, mov, q) {
          if (e.turno !== q) return;
          const k = e.manos[q][mov.i];
          if (!k) return;
          const t = (mov.t || []).slice().sort((a, b) => b - a);
          if (t.length) {
            if (new Set(t).size !== t.length || t.some((j) => !e.mesa[j])) return;
            if (t.reduce((a, j) => a + VAL(e.mesa[j]), VAL(k)) !== 15) return;
          }
          e.manos[q].splice(mov.i, 1);
          e.jug++;
          if (t.length) {
            const lleva = t.map((j) => e.mesa.splice(j, 1)[0]);
            e.cap[q].push(k, ...lleva);
            e.ultCap = q;
            const escoba = e.mesa.length === 0;
            if (escoba) e.esc[q]++;
            e.ult = { q, k, lleva, escoba };
          } else {
            e.mesa.push(k);
            e.ult = { q, k, lleva: [] };
          }
          e.turno = 1 - q;
          if (!e.manos[0].length && !e.manos[1].length) {
            if (e.mazo.length) { e.manos = [e.mazo.splice(0, 3), e.mazo.splice(0, 3)]; return; }
            if (e.ultCap >= 0) e.cap[e.ultCap].push(...e.mesa.splice(0));
            cuentaRonda(e);
            const acaba = e.meta <= 1 || ((e.tot[0] >= e.meta || e.tot[1] >= e.meta) && e.tot[0] !== e.tot[1]);
            if (acaba) { e.acabada = true; return; }
            nuevaRonda(e);
          }
        },
        fin(e) {
          if (!e.acabada) return null;
          const [a, b] = e.tot;
          if (a === b) return { ganador: -1, empate: true, texto: `Empate a ${a} puntos.` };
          return { ganador: a > b ? 0 : 1, texto: `${a} a ${b} puntos.` };
        },
        pintar(el, e, api) {
          const yo = api.yo, rv = 1 - yo, mi = e.manos[yo];
          if (!api.miTurno) { selMano = null; selMesa = []; }
          if (selMano != null && !mi[selMano]) selMano = null;
          selMesa = selMesa.filter((j) => e.mesa[j]);
          const carta = (k, cls, extra) => `<button class="es-k ${cls || ""}" ${extra || ""} style="color:${PALOS[k.s].c}"><span class="n">${nomNum(k)}</span><span class="s">${PALOS[k.s].s}</span><span class="v">${VAL(k)}</span></button>`;
          // qué cartas de la mesa pueden entrar en alguna suma con la carta elegida
          let utiles = null;
          if (selMano != null) {
            utiles = new Set();
            combos(e.mesa, mi[selMano]).filter((l) => selMesa.every((j) => l.includes(j))).forEach((l) => l.forEach((j) => utiles.add(j)));
          }
          const suma = selMano != null ? VAL(mi[selMano]) + selMesa.reduce((a, j) => a + VAL(e.mesa[j]), 0) : 0;
          const nuevaMesa = e.ult && !e.ult.lleva.length ? e.mesa.length - 1 : -1;
          let info = "";
          if (e.ult) {
            const quien = e.ult.q === yo ? "Has" : `${api.esc(api.nombre(e.ult.q))} ha`;
            info = e.ult.lleva.length ? `${quien} llevado ${e.ult.lleva.length + 1} cartas${e.ult.escoba ? " ¡ESCOBA! 🧹" : ""}` : `${quien} dejado el ${nomNum(e.ult.k)} de ${PALOS[e.ult.k.s].n}`;
          }
          const res = e.res && e.jug < 2 && e.res.ronda === e.ronda - 1 ? `<div class="es-res">Fin de la ronda ${e.res.ronda}: ${e.res.p[yo]} para ti, ${e.res.p[rv]} para ${api.esc(api.nombre(rv))}
              <table>${e.res.det.map(([n, a, b, g]) => `<tr><td>${n}</td><td>${[a, b][yo]} – ${[a, b][rv]}</td><td>${g === -2 ? "" : g === -1 ? "empate" : g === yo ? "✅ tú" : "❌"}</td></tr>`).join("")}</table></div>` : "";
          el.innerHTML = `<div class="es">
            <div class="es-top"><span class="es-chip">${api.esc(api.nombre(rv))}: 🂠 ${e.manos[rv].length} · 🧹 ${e.esc[rv]} · 📦 ${e.cap[rv].length}</span><span class="es-chip">Mazo ${e.mazo.length} · Ronda ${e.ronda}${e.meta > 1 ? ` · a ${e.meta}` : ""}</span></div>
            <div class="es-mesa">${res || (e.mesa.length ? e.mesa.map((k, j) => carta(k, `${selMesa.includes(j) ? "sel" : ""} ${utiles && !utiles.has(j) && !selMesa.includes(j) ? "apaga" : ""} ${j === nuevaMesa ? "nueva" : ""}`, `data-m="${j}"`)).join("") : `<div class="vacia">Mesa vacía 🧹</div>`)}</div>
            <div class="es-info">${info || "&nbsp;"}</div>
            ${api.miTurno ? `<div class="es-suma ${suma === 15 ? "ok" : ""}">${selMano == null ? "Toca una de tus cartas" : selMesa.length ? `${[mi[selMano], ...selMesa.map((j) => e.mesa[j])].map(VAL).join(" + ")} = ${suma}${suma === 15 ? " ✅" : ""}` : utiles.size ? "Ahora toca las cartas de la mesa que sumen 15" : "Con esta carta no te llevas nada"}</div>
            <div class="es-acc">${selMano != null ? (selMesa.length ? `<button class="btn menta" id="es-lleva" ${suma === 15 ? "" : "disabled"}>🧹 Llevarme</button><button class="btn" id="es-borra">Quitar</button>` : `<button class="btn mostaza" id="es-deja">Dejarla en la mesa</button>`) : ""}</div>` : ""}
            <div class="es-chip" style="align-self:center">Tú: 🧹 ${e.esc[yo]} · 📦 ${e.cap[yo].length}</div>
            <div class="es-mano">${mi.map((k, i) => carta(k, selMano === i ? "sel" : "", `data-i="${i}"`)).join("")}</div>
          </div>`;
          el.querySelectorAll(".es-mano .es-k").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const i = +b.dataset.i; selMano = selMano === i ? null : i; selMesa = [];
            api.sonido.toc(); api.refrescar();
          }));
          el.querySelectorAll(".es-mesa .es-k").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return;
            if (selMano == null) return api.aviso("Primero toca una de tus cartas");
            const j = +b.dataset.m;
            selMesa = selMesa.includes(j) ? selMesa.filter((x) => x !== j) : [...selMesa, j];
            api.sonido.toc(); api.refrescar();
          }));
          const ll = el.querySelector("#es-lleva");
          if (ll) ll.onclick = () => {
            const mov = { i: selMano, t: selMesa.slice() };
            const escoba = selMesa.length === e.mesa.length;
            selMano = null; selMesa = [];
            if (escoba) { api.sonido.gana ? api.sonido.gana() : api.sonido.bien(); api.vibrar([40, 30, 40]); } else { api.sonido.bien(); api.vibrar(15); }
            api.jugar(mov);
          };
          const bo = el.querySelector("#es-borra"); if (bo) bo.onclick = () => { selMesa = []; api.refrescar(); };
          const de = el.querySelector("#es-deja");
          if (de) de.onclick = () => { const i = selMano; selMano = null; selMesa = []; api.sonido.toc(); api.jugar({ i, t: [] }); };
        },
      });
    },
  });
})();
