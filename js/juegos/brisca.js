/* ============================================================
   Brisca — baraja española de 40 cartas, 2 jugadores o solo.
   Gana el que suma más de 60 puntos en las bazas.
   ============================================================ */
(function () {
  "use strict";
  const PALOS = [{ n: "Oros", s: Iconos.palo(0), c: "#c98f00" }, { n: "Copas", s: Iconos.palo(1), c: "#d6293f" }, { n: "Espadas", s: Iconos.palo(2), c: "#2f6fe0" }, { n: "Bastos", s: Iconos.palo(3), c: "#1f8f5b" }];
  const NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const PTS = { 1: 11, 3: 10, 12: 4, 11: 3, 10: 2 };
  const FZA = { 1: 10, 3: 9, 12: 8, 11: 7, 10: 6, 7: 5, 6: 4, 5: 3, 4: 2, 2: 1 };
  const nomNum = (n) => (n === 10 ? "S" : n === 11 ? "C" : n === 12 ? "R" : String(n));
  App.util.css("brisca", `
.br{display:flex;flex-direction:column;gap:10px;width:100%;align-items:center}
.br-top{display:flex;gap:14px;align-items:center;justify-content:center;width:100%}
.br-k{width:72px;height:104px;border-radius:12px;background:linear-gradient(160deg,#fff,#f1eadb);border:3px solid #fff;box-shadow:inset 0 -5px 0 rgba(0,0,0,.08),0 4px 0 rgba(42,29,21,.28);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:inherit;padding:0;font-weight:800;user-select:none;cursor:default}
.br-k .n{font-size:1.9rem;line-height:1}
.br-k .s{font-size:1.7rem;line-height:1.1}
.br-k .s .ic,.br-k .ic-palo{width:1.8rem;height:1.8rem}
.br-k.mano .s .ic{width:2.1rem;height:2.1rem}
.br-k .e{position:absolute;font-size:.95rem;font-weight:800;top:3px;left:6px}
.br-k.dorso{background:repeating-linear-gradient(45deg,#7a5cc9 0 6px,#5a3ca8 6px 12px);color:#fff}
.br-k.tr{transform:rotate(90deg);margin:0 14px}
.br-k.mano{cursor:pointer;width:84px;height:120px}
.br-k.mano .n{font-size:2.2rem}.br-k.mano .s{font-size:2rem}
.br-k.mano.si{box-shadow:0 0 0 4px #ffc93c,0 4px 0 rgba(42,29,21,.28);transform:translateY(-4px)}
.br-mesa{display:flex;gap:16px;justify-content:center;align-items:center;min-height:128px;background:rgba(255,255,255,.3);border-radius:18px;width:100%;padding:10px 0}
.br-mesa .vacio{width:72px;height:104px;border-radius:12px;border:3px dashed rgba(255,255,255,.7)}
.br-mesa .q{font-size:.85rem;font-weight:800;text-align:center;color:var(--tinta);margin-top:3px}
.br-mano{display:flex;gap:10px;justify-content:center}
@media (max-height:700px){.br-k{width:58px;height:84px}.br-k.mano{width:68px;height:96px}.br-mesa{min-height:100px;padding:6px 0}.br-mesa .vacio{width:58px;height:84px}.br-k .n{font-size:1.5rem}.br-k .s{font-size:1.3rem}}
.br-info{text-align:center;font-weight:800;color:var(--tinta);text-shadow:none;font-size:.88rem;min-height:1.2em}
.br-pts{font-weight:800;background:rgba(255,255,255,.75);border-radius:12px;padding:4px 10px;font-size:.95rem}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pts = (k) => PTS[k.n] || 0;
  /** ¿gana la carta b (la de respuesta) a la a (la que salió)? */
  function ganaB(a, b, tr) {
    if (a.s === b.s) return FZA[b.n] > FZA[a.n];
    return b.s === tr;
  }
  function botBrisca(e, quien) {
    const m = e.manos[quien], tr = e.tr, ya = e.mesa[0];
    const valor = (k) => pts(k) * 10 + FZA[k.n] + (k.s === tr ? 50 : 0);
    const idx = m.map((_, i) => i);
    const menor = (l) => l.slice().sort((x, y) => valor(m[x]) - valor(m[y]))[0];
    if (!ya) return { i: menor(idx) };
    const gana = idx.filter((i) => ganaB(ya.k, m[i], tr));
    if (gana.length && (pts(ya.k) > 0 || m.length < 3 || Math.random() < 0.3)) {
      const barata = gana.slice().sort((x, y) => valor(m[x]) - valor(m[y]))[0];
      if (pts(ya.k) + pts(m[barata]) >= 4 || m[barata].s !== tr) return { i: barata };
    }
    return { i: menor(idx) };
  }

  App.registrar({
    id: "brisca",
    solo: true,
    jugadores: [2, 2],
    nombre: "Brisca",
    icono: "🂡",
    color: "linear-gradient(140deg,#c98f00,#d6293f)",
    desc: "Baraja española: gana las bazas y suma más de 60.",
    reglas: [
      "Se juega con la baraja española de 40 cartas (oros, copas, espadas y bastos). Cada uno tiene <b>3 cartas</b>.",
      "La carta que se enseña bajo el mazo marca el <b>palo de triunfo</b>.",
      "Sale uno con una carta y el otro responde con la que quiera. Gana la baza el <b>triunfo más alto</b>; si no hay triunfos, la carta más alta <b>del palo que salió</b>.",
      "El que gana la baza se la lleva, roba primero y sale en la siguiente.",
      "Valor de las cartas (de más a menos): <b>As 11 puntos, 3 → 10, Rey (R) → 4, Caballo (C) → 3, Sota (S) → 2</b>; el resto no puntúan.",
      "Hay 120 puntos en total: <b>gana quien llegue a más de 60</b>. Con 60 exactos hay empate.",
    ],
    preparar() { return { seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      return App.turnos(ctx, {
        fichas: ["🂡", "🂡"],
        bot: (e, q) => botBrisca(e, q),
        textoTurno: () => "Te toca: juega una carta",
        retardo: 1000,
        inicial() {
          const r = rng(ctx.config.seed), d = [];
          PALOS.forEach((_, s) => NUMS.forEach((n) => d.push({ s, n })));
          for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
          const manos = [d.splice(0, 3), d.splice(0, 3)];
          // d[0] queda al fondo del mazo y es el triunfo
          return { turno: 0, mazo: d, manos, tr: d[0].s, mesa: [], baza: [0, 0], ult: null };
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          const k = e.manos[quien][mov.i];
          if (!k) return;
          e.manos[quien].splice(mov.i, 1);
          e.mesa.push({ q: quien, k });
          if (e.mesa.length === 1) { e.turno = 1 - quien; e.ult = null; return; }
          const a = e.mesa[0], b = e.mesa[1];
          const gan = ganaB(a.k, b.k, e.tr) ? b.q : a.q;
          const p = pts(a.k) + pts(b.k);
          e.baza[gan] += p;
          e.ult = { gan, p, cartas: [a, b] };
          e.mesa = [];
          if (e.mazo.length) e.manos[gan].push(e.mazo.pop());
          if (e.mazo.length) e.manos[1 - gan].push(e.mazo.pop());
          e.turno = gan;
        },
        fin(e) {
          if (e.manos[0].length || e.manos[1].length) return null;
          const [a, b] = e.baza;
          const t = `${a} - ${b} puntos.`;
          return a === b ? { ganador: -1, empate: true, texto: "Empate a 60. " + t } : { ganador: a > b ? 0 : 1, texto: t };
        },
        pintar(el, e, api) {
          const yo = api.yo, rv = 1 - yo;
          const carta = (k, cls, extra) => `<button class="br-k ${cls || ""}" ${extra || ""}><span class="e" style="color:${PALOS[k.s].c}">${PALOS[k.s].n[0]}</span><span class="n" style="color:${PALOS[k.s].c}">${nomNum(k.n)}</span><span class="s">${PALOS[k.s].s}</span></button>`;
          const triunfo = e.mazo.length ? carta(e.mazo[0], "tr") : `<span class="br-k tr" style="background:none;box-shadow:none;border:0;font-size:2.4rem">${PALOS[e.tr].s}</span>`;
          const mesaCartas = e.mesa.length ? e.mesa : e.ult ? e.ult.cartas : [];
          const info = e.mesa.length ? "" : e.ult ? `${api.esc(api.nombre(e.ult.gan))} gana la baza (+${e.ult.p})` : "";
          el.innerHTML = `<div class="br">
            <div class="br-top"><span class="br-pts">${api.esc(api.nombre(rv))}: ${e.manos[rv].length} cartas</span>
              <span style="display:flex;align-items:center">${triunfo}<span class="br-k dorso" style="margin-left:-6px"><span class="n" style="font-size:1.2rem">${e.mazo.length}</span></span></span></div>
            <div class="br-mesa">${mesaCartas.length ? mesaCartas.map((c) => `<div>${carta(c.k, "")}<div class="q">${api.esc(api.nombre(c.q))}</div></div>`).join("") : `<span class="vacio"></span>`}</div>
            <div class="br-info">${info || "&nbsp;"}</div>
            <div class="br-pts">Tus puntos: ${e.baza[yo]}</div>
            <div class="br-mano">${e.manos[yo].map((k, i) => carta(k, "mano " + (api.miTurno ? "si" : ""), `data-i="${i}"`)).join("")}</div></div>`;
          el.querySelectorAll(".br-mano .br-k").forEach((b) => (b.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            api.sonido.bien(); api.vibrar(15); api.jugar({ i: +b.dataset.i });
          }));
        },
      });
    },
  });
})();
