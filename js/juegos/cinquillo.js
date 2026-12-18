/* ============================================================
   Cinquillo — baraja española. Se abren filas con los cincos y
   se van poniendo cartas seguidas hacia arriba y hacia abajo.
   Gana quien se queda antes sin cartas. 2-4 jugadores o solo.
   ============================================================ */
(function () {
  "use strict";
  const PALOS = [{ n: "Oros", s: Iconos.palo(0), c: "#c98f00" }, { n: "Copas", s: Iconos.palo(1), c: "#d6293f" }, { n: "Espadas", s: Iconos.palo(2), c: "#2f6fe0" }, { n: "Bastos", s: Iconos.palo(3), c: "#1f8f5b" }];
  const NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]; // el 5 está en la posición 4
  const nomNum = (n) => (n === 10 ? "S" : n === 11 ? "C" : n === 12 ? "R" : String(n));
  App.util.css("cinquillo", `
.cq{display:flex;flex-direction:column;gap:8px;width:100%;align-items:stretch}
.cq-riv{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.cq-r{background:rgba(255,255,255,.55);border-radius:14px;padding:4px 10px;display:flex;align-items:center;gap:6px;font-weight:800;font-size:.8rem}
.cq-r.act{background:#fff;box-shadow:0 3px 0 rgba(42,29,21,.15)}
.cq-r i{width:12px;height:17px;border-radius:3px;background:repeating-linear-gradient(45deg,#7a5cc9 0 3px,#5a3ca8 3px 6px);border:1.5px solid #fff;display:inline-block}
.cq-mesa{padding:7px 5px;display:flex;flex-direction:column;gap:5px}
.cq-fila{display:grid;grid-template-columns:30px repeat(10,1fr);gap:3px;align-items:center}
.cq-fila .p{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:var(--marfil);box-shadow:0 2px 0 rgba(0,0,0,.3)}
.cq-fila .p .ic-palo,.cq-fila .p .ic,.cq-fila .p svg{width:22px;height:22px}
.cq-h{aspect-ratio:5/7;border-radius:6px;border:2px dashed rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font-size:.85rem;color:rgba(255,255,255,.9);font-weight:800}
.cq-h.cinco{border-color:rgba(255,230,140,.75);color:rgba(255,230,140,.9)}
.cq-h.puesta{border:2px solid var(--marfil);background:linear-gradient(160deg,#fffdf8,var(--marfil));box-shadow:0 2px 0 rgba(0,0,0,.25);font-size:.9rem;animation:cqPon .3s cubic-bezier(.2,1.4,.5,1)}
.cq-h.nueva{box-shadow:0 0 0 3px #ffc93c,0 2px 0 rgba(0,0,0,.25)}
@keyframes cqPon{from{transform:scale(.4) translateY(-14px);opacity:0}}
.cq-info{text-align:center;font-weight:800;color:var(--tinta);text-shadow:none;font-size:.86rem;min-height:1.2em}
.cq-mano{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 4px;background:rgba(90,58,34,.16);border-radius:16px;padding:10px 4px 6px;box-shadow:inset 0 2px 6px rgba(42,29,21,.2)}
.cq-k{flex:1 0 38px;max-width:46px;height:var(--cq-alto,64px);border-radius:9px;background:linear-gradient(160deg,#fffdf8,var(--marfil));border:2px solid #fffdf8;transition:transform .12s;touch-action:manipulation;box-shadow:inset 0 -4px 0 rgba(0,0,0,.08),0 3px 0 rgba(42,29,21,.28);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:inherit;font-weight:800;padding:0;cursor:pointer;line-height:1.05}
.cq-k .n{font-size:1.15rem}.cq-k .s{display:flex}.cq-k .s svg,.cq-k .s .ic,.cq-k .s .ic-palo{width:26px;height:26px}
.cq-k.si{flex:1.6 0 56px;max-width:72px;box-shadow:0 0 0 3.5px #e7b53c,0 0 0 5px #7a5a12,0 7px 8px rgba(42,29,21,.35);transform:translateY(-6px);z-index:1}
.cq-k.si .n{font-size:1.4rem}.cq-k.si .s svg,.cq-k.si .s .ic,.cq-k.si .s .ic-palo{width:32px;height:32px}
.cq-k.no{filter:saturate(.55) brightness(.93)}
.cq-pasa{align-self:center}
@media (max-height:700px){.cq-fila{gap:2px}.cq-fila .p{width:24px;height:24px}.cq-fila .p svg,.cq-fila .p .ic,.cq-fila .p .ic-palo{width:19px;height:19px}.cq-r{padding:2px 6px}.cq-info{min-height:0;font-size:.78rem}.cq-k{border-width:1.5px;--cq-alto:58px}.cq-mano{gap:5px 3px;padding:8px 3px 4px}}
@media (min-height:780px){.cq-k{--cq-alto:76px}.cq-mano{gap:9px 5px}}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /** ¿se puede poner la carta k ({s, i}) en la mesa? */
  function vale(e, k) {
    if (!e.filas.some(Boolean)) return k.s === 0 && k.i === 4; // se abre con el 5 de oros
    const f = e.filas[k.s];
    if (!f) return k.i === 4;
    return k.i === f.lo - 1 || k.i === f.hi + 1;
  }
  const jugables = (e, q) => e.manos[q].map((k, i) => ({ k, i })).filter((x) => vale(e, x.k));

  function botCinquillo(e, q) {
    const js = jugables(e, q);
    if (!js.length) return { t: "p" };
    const mia = e.manos[q];
    return { t: "j", i: App.ia.mejor(js, ({ k }) => {
      const f = e.filas[k.s];
      // cuántas cartas mías quedan "detrás" de esta en la misma dirección (las desbloqueo)
      const dir = !f ? 0 : k.i < f.lo ? -1 : 1;
      const detras = mia.filter((c) => c.s === k.s && (dir === 0 ? c.i !== 4 : dir < 0 ? c.i < k.i : c.i > k.i)).length;
      let v = detras * 2;
      if (detras === 0) v -= 1.5;               // abrir camino solo ayuda a los demás
      if (k.i === 4 && !(k.s === 0)) v -= 0.5;  // los cincos, mejor guardarlos un poco
      return v + Math.random() * 0.4;
    }).i };
  }

  App.registrar({
    id: "cinquillo",
    solo: true,
    jugadores: [2, 4],
    nombre: "Cinquillo",
    icono: "5️⃣",
    color: "linear-gradient(140deg,#1f8f5b,#c98f00)",
    desc: "Abre con los cincos y quédate sin cartas.",
    reglas: [
      "Se reparte toda la baraja española (40 cartas). Gana quien se quede <b>sin cartas</b> primero.",
      "Empieza quien tiene el <b>5 de oros</b>, que es la primera carta que se pone.",
      "En tu turno pones <b>una carta</b>: un <b>5</b> de otro palo (abre su fila) o la carta <b>siguiente o anterior</b> de una fila ya abierta (4 o 6 junto al 5, etc.).",
      "El orden es 1, 2, 3, 4, 5, 6, 7, Sota (S), Caballo (C) y Rey (R): después del 7 va la Sota.",
      "Si no puedes poner ninguna carta, <b>pasas</b>. Si puedes, tienes que jugar.",
      "Truco: guarda las cartas que dejarían pasar a los demás y juega antes las que te abren camino a ti.",
    ],
    preparar() { return { seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichas: ["🃏", "🃏", "🃏", "🃏"],
        bot: (e, q) => botCinquillo(e, q),
        textoTurno: (e) => (e.filas.some(Boolean) ? "Te toca: pon una carta" : "Te toca: abre con el 5 de oros"),
        retardo: 900,
        inicial() {
          const np = ctx.jugadores.length, r = rng(ctx.config.seed), d = [];
          for (let s = 0; s < 4; s++) for (let i = 0; i < 10; i++) d.push({ s, i });
          for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
          const manos = Array.from({ length: np }, () => []);
          d.forEach((k, n) => manos[n % np].push(k));
          manos.forEach((m) => m.sort((a, b) => a.s - b.s || a.i - b.i));
          const turno = manos.findIndex((m) => m.some((k) => k.s === 0 && k.i === 4));
          return { turno, np, manos, filas: [null, null, null, null], ult: null };
        },
        aplicar(e, mov, q) {
          if (e.turno !== q) return;
          if (mov.t === "p") {
            if (jugables(e, q).length) return;
            e.ult = { q, pasa: true };
          } else {
            const k = e.manos[q][mov.i];
            if (!k || !vale(e, k)) return;
            e.manos[q].splice(mov.i, 1);
            const f = e.filas[k.s];
            e.filas[k.s] = f ? { lo: Math.min(f.lo, k.i), hi: Math.max(f.hi, k.i) } : { lo: 4, hi: 4 };
            e.ult = { q, k };
            if (!e.manos[q].length) return;
          }
          e.turno = (q + 1) % e.np;
        },
        fin(e) {
          const g = e.manos.findIndex((m) => !m.length);
          return g >= 0 ? { ganador: g, ganadores: [g], texto: "Se ha quedado sin cartas." } : null;
        },
        pintar(el, e, api) {
          const mi = e.manos[api.yo];
          const rivales = Array.from({ length: e.np }, (_, s) => s).filter((s) => s !== api.yo);
          const puede = api.miTurno && jugables(e, api.yo).length > 0;
          const nueva = e.ult && e.ult.k;
          const filas = PALOS.map((p, s) => {
            const f = e.filas[s];
            return `<div class="cq-fila"><span class="p">${p.s}</span>${NUMS.map((n, i) => {
              const puesta = f && i >= f.lo && i <= f.hi;
              return puesta
                ? `<span class="cq-h puesta ${nueva && nueva.s === s && nueva.i === i ? "nueva" : ""}" style="color:${p.c}">${nomNum(n)}</span>`
                : `<span class="cq-h ${i === 4 ? "cinco" : ""}">${nomNum(n)}</span>`;
            }).join("")}</div>`;
          }).join("");
          const yoUlt = e.ult && e.ult.q === api.yo;
          const info = e.ult ? `${yoUlt ? "Has" : api.esc(api.nombre(e.ult.q))} ${e.ult.pasa ? (yoUlt ? "pasado" : "pasa") : `${yoUlt ? "puesto" : "pone"} el ${nomNum(NUMS[e.ult.k.i])} de ${PALOS[e.ult.k.s].n.toLowerCase()}`}` : "";
          el.innerHTML = `<div class="cq">
            <div class="cq-riv">${rivales.map((s) => `<div class="cq-r ${e.turno === s ? "act" : ""}"><span>${api.esc(api.nombre(s))}</span><i></i><b>${e.manos[s].length}</b></div>`).join("")}</div>
            <div class="cq-mesa marco-madera tapete">${filas}</div>
            <div class="cq-info">${info || "&nbsp;"}</div>
            <div class="cq-mano">${mi.map((k, i) => `<button class="cq-k ${api.miTurno ? (vale(e, k) ? "si" : "no") : ""}" data-i="${i}" aria-label="${nomNum(NUMS[k.i])} de ${PALOS[k.s].n.toLowerCase()}${api.miTurno && vale(e, k) ? ", se puede jugar" : ""}" style="color:${PALOS[k.s].c}"><span class="n">${nomNum(NUMS[k.i])}</span><span class="s">${PALOS[k.s].s}</span></button>`).join("")}</div>
            ${api.miTurno && !puede ? `<button class="btn tomate cq-pasa" id="cq-pasa">No puedo: paso</button>` : ""}
          </div>`;
          el.querySelectorAll(".cq-k").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const k = mi[+b.dataset.i];
            if (!vale(e, k)) { api.sonido.mal(); return api.aviso(e.filas.some(Boolean) ? "Esa carta aún no cabe en la mesa" : "Hay que abrir con el 5 de oros"); }
            api.sonido.bien(); api.vibrar(15); api.jugar({ t: "j", i: +b.dataset.i });
          }));
          const p = el.querySelector("#cq-pasa");
          if (p) p.onclick = () => { api.sonido.toc(); api.jugar({ t: "p" }); };
        },
      });
    },
  });
})();
