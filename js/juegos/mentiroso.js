/* ============================================================
   Mentiroso con dados — cada uno esconde sus dados y se puja
   cuántos hay de una cara en total. Si crees que mienten, ¡pilla!
   Diseño propio. De 2 a 4 jugadores o solo contra la máquina.
   ============================================================ */
(function () {
  "use strict";
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  App.util.css("mentiroso", `
.mt{display:flex;flex-direction:column;gap:8px;width:100%;align-items:stretch}
.mt-puja{background:#fff;border-radius:18px;padding:8px 10px;text-align:center;box-shadow:0 4px 0 rgba(42,29,21,.18);font-weight:800;min-height:64px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px}
.mt-puja .g{font-size:1.6rem;display:flex;align-items:center;gap:8px}
.mt-puja small{font-size:.74rem;color:#6b5a85}
.mt-riv{display:flex;flex-direction:column;gap:5px}
.mt-fila{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.5);border-radius:14px;padding:4px 8px;min-height:40px}
.mt-fila.act{background:#fff;box-shadow:0 3px 0 rgba(42,29,21,.15)}
.mt-fila.out{opacity:.4}
.mt-fila .n{font-weight:800;font-size:.82rem;width:76px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mt-dados{display:flex;gap:5px;flex-wrap:wrap;flex:1;align-items:center}
.mt-d{width:30px;height:30px;border-radius:8px;background:linear-gradient(145deg,#fff,#e8e0f5);box-shadow:inset 0 -3px 0 rgba(42,29,21,.15),0 3px 0 rgba(42,29,21,.28);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:4px;flex:none}
.mt-d i{border-radius:50%;background:#2a1d15;margin:1px}
.mt-d.g{width:46px;height:46px;border-radius:12px;padding:6px}
.mt-d.g i{margin:2px}
.mt-d.res i{background:#e0314b}
.mt-d.res{outline:3px solid #ffc93c}
.mt-d.oculto{background:linear-gradient(145deg,#7a5cc9,#4a2f8a);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem;box-shadow:0 3px 0 rgba(42,29,21,.35)}
.mt-yo{background:rgba(255,255,255,.7);border-radius:18px;padding:8px;display:flex;flex-direction:column;gap:8px;align-items:center}
.mt-yo .mt-dados{justify-content:center;flex:none}
.mt-ctl{display:flex;align-items:center;gap:6px;justify-content:center;width:100%}
.mt-ctl .q{font-weight:800;font-size:1.5rem;min-width:36px;text-align:center}
.mt-ctl button.s{width:40px;height:40px;border-radius:50%;border:0;background:#fff;font:inherit;font-weight:800;font-size:1.3rem;box-shadow:0 3px 0 rgba(42,29,21,.25);cursor:pointer}
.mt-caras{display:flex;gap:5px;justify-content:center}
.mt-caras button{border:0;background:rgba(255,255,255,.7);border-radius:10px;padding:3px;cursor:pointer}
.mt-caras button.sel{background:#fff;box-shadow:0 0 0 3px #ff4f6d}
.mt-acc{display:flex;gap:8px;width:100%}
.mt-rev{background:#fff4d6;border-radius:14px;padding:6px 10px;font-weight:800;font-size:.8rem;text-align:center;color:var(--tinta)}
`);

  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const dadoHtml = (v, cls) => `<span role="img" class="mt-d ${cls || ""}" aria-label="Dado ${v}">${Array.from({ length: 9 }, (_, k) => (PIPS[v].includes(k) ? "<i></i>" : "<b></b>")).join("")}</span>`;
  const total = (e) => e.n.reduce((a, b) => a + b, 0);
  /** cuántos dados cuentan para la puja (los 1 son comodín salvo si se puja por 1) */
  function cuenta(dados, c) { let t = 0; dados.forEach((arr) => arr.forEach((v) => { if (v === c || (v === 1 && c !== 1)) t++; })); return t; }
  function tirar(e) {
    const r = rng(e.seed); e.seed = Math.floor(r() * 4e9);
    e.dados = e.n.map((k) => Array.from({ length: k }, () => 1 + Math.floor(r() * 6)).sort());
  }
  function legal(e, q, c) {
    if (!(c >= 1 && c <= 6) || !(q >= 1) || q > total(e)) return false;
    const p = e.puja; if (!p) return true;
    return q > p.q || (q === p.q && c > p.c);
  }
  function siguiente(e, s) { let k = s; do { k = (k + 1) % e.np; } while (e.n[k] === 0); return k; }

  function botMentiroso(e, quien) {
    const mios = e.dados[quien], otros = total(e) - e.n[quien];
    const esp = (c) => mios.filter((v) => v === c || (v === 1 && c !== 1)).length + otros * (c === 1 ? 1 / 6 : 2 / 6);
    const p = e.puja;
    if (p) {
      const margen = esp(p.c) + 0.9 + (Math.random() - 0.5);
      if (p.q > margen) return { t: "m" };
    }
    // elegir cara con más esperanza y la puja mínima legal
    const caras = [1, 2, 3, 4, 5, 6].sort((a, b) => esp(b) - esp(a));
    const opciones = [];
    for (const c of caras) for (let q = 1; q <= total(e); q++) if (legal(e, q, c)) { opciones.push({ q, c, esp: esp(c) }); break; }
    opciones.sort((a, b) => a.q - a.esp * 0.4 - (b.q - b.esp * 0.4));
    const m = opciones[Math.random() < 0.25 && opciones.length > 1 ? 1 : 0];
    if (!m) return { t: "m" };
    if (p && m.q > esp(m.c) + 1.8) return { t: "m" };
    return { t: "p", q: m.q, c: m.c };
  }

  App.registrar({
    id: "mentiroso",
    solo: true,
    jugadores: [2, 4],
    nombre: "Mentiroso con dados",
    icono: "🎲",
    color: "linear-gradient(140deg,#7a5cc9,#e0314b)",
    desc: "Esconde tus dados, puja y ¡pilla al mentiroso!",
    reglas: [
      "Cada jugador empieza con <b>5 dados</b> que solo ve él.",
      "En tu turno <b>puja</b>: «hay al menos tantos dados de tal cara entre TODOS los jugadores». Ejemplo: «cinco treses».",
      "Cada puja debe subir la anterior: <b>más cantidad</b>, o la misma cantidad con una <b>cara más alta</b>.",
      "Los <b>1 son comodín</b>: cuentan como cualquier cara (salvo si pujas por 1).",
      "En vez de pujar puedes gritar <b>¡Mentiroso!</b>: se enseñan todos los dados. Si la puja era cierta, pierde un dado quien gritó; si era falsa, lo pierde quien pujó.",
      "Quien se queda sin dados queda fuera. <b>Gana el último que conserve dados.</b>",
    ],
    opciones: [{ id: "d", nombre: "Dados al empezar", valores: [[5, "5 dados"], [3, "3 dados (rápida)"], [4, "4 dados"]] }],
    preparar(op) { return { d: +op.d || 5, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      let q = 1, c = 2;
      return App.turnos(ctx, {
        fichas: ["🎲", "🎲", "🎲", "🎲"],
        bot: (e, quien) => botMentiroso(e, quien),
        textoTurno: () => "Te toca: puja o pilla",
        retardo: 1100,
        inicial() {
          const np = ctx.jugadores.length, d = ctx.config.d || 5;
          const e = { turno: 0, np, n: Array(np).fill(d), seed: ctx.config.seed, puja: null, rev: null, dados: [] };
          tirar(e); return e;
        },
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.n[quien] === 0) return;
          if (mov.t === "p") {
            if (!legal(e, mov.q, mov.c)) return;
            e.puja = { q: mov.q, c: mov.c, de: quien }; e.rev = null; e.turno = siguiente(e, quien);
          } else if (mov.t === "m" && e.puja) {
            const p = e.puja, real = cuenta(e.dados, p.c), cierta = real >= p.q;
            const pierde = cierta ? quien : p.de;
            e.rev = { dados: e.dados.map((a) => a.slice()), p, real, quien, pierde, cierta };
            e.n[pierde]--; e.puja = null;
            tirar(e);
            e.turno = e.n[pierde] > 0 ? pierde : siguiente(e, pierde);
          }
        },
        fin(e) {
          const vivos = e.n.map((k, i) => (k > 0 ? i : -1)).filter((i) => i >= 0);
          if (vivos.length > 1) return null;
          return { ganador: vivos[0], ganadores: vivos, texto: "Es el único que conserva dados." };
        },
        pintar(el, e, api) {
          if (api.miTurno) { const t = total(e); if (q > t) q = t; if (e.puja) { if (!legal(e, q, c)) { q = e.puja.q; c = Math.min(6, e.puja.c + 1); if (c === e.puja.c + 1 && e.puja.c === 6) { q = e.puja.q + 1; c = 1; } } } }
          const N = e.np;
          const rev = e.rev;
          const filaDe = (s) => {
            const mostrar = rev ? rev.dados[s] : null;
            const k = rev ? rev.dados[s].length : e.n[s];
            const dados = mostrar
              ? mostrar.map((v) => dadoHtml(v, rev.p && (v === rev.p.c || (v === 1 && rev.p.c !== 1)) ? "res" : "")).join("")
              : Array.from({ length: k }, () => `<span class="mt-d oculto">?</span>`).join("");
            return `<div class="mt-fila ${e.turno === s ? "act" : ""} ${e.n[s] === 0 && (!rev || !k) ? "out" : ""}"><span class="n">${api.esc(api.nombre(s))}</span><div class="mt-dados">${dados || "<small>fuera</small>"}</div></div>`;
          };
          const rivales = Array.from({ length: N }, (_, s) => s).filter((s) => s !== api.yo);
          const p = e.puja;
          const texto = p
            ? `<div class="g">${api.esc(api.nombre(p.de))} puja: <b>${p.q}</b> ${dadoHtml(p.c)}</div><small>${p.c === 1 ? "Solo cuentan los 1" : "Los 1 también valen"}</small>`
            : `<div class="g">Empieza la ronda</div><small>${e.turno === api.yo ? "Haz la primera puja" : "Espera la primera puja"}</small>`;
          const revTxt = rev ? `<div class="mt-rev">${rev.cierta ? "✅" : "❌"} ${api.esc(api.nombre(rev.quien))} gritó «¡Mentiroso!». Había <b>${rev.real}</b> de ${rev.p.q} → pierde un dado ${api.esc(api.nombre(rev.pierde))}</div>` : "";
          const misDados = e.dados[api.yo] || [];
          const mio = e.n[api.yo] > 0;
          el.innerHTML = `<div class="mt">${revTxt}
            <div class="mt-puja">${texto}</div>
            <div class="mt-riv">${rivales.map(filaDe).join("")}</div>
            <div class="mt-yo">
              <div class="mt-dados">${mio ? misDados.map((v) => dadoHtml(v, "g")).join("") : "<small>Estás fuera</small>"}</div>
              ${api.miTurno && mio ? `<div class="mt-ctl"><button class="s" id="mt-m" aria-label="Menos">−</button><span class="q">${q}</span><button class="s" id="mt-p" aria-label="Más">+</button></div>
              <div class="mt-caras">${[1, 2, 3, 4, 5, 6].map((v) => `<button data-c="${v}" class="${c === v ? "sel" : ""}" aria-label="Cara ${v}">${dadoHtml(v)}</button>`).join("")}</div>
              <div class="mt-acc"><button class="btn tomate crece" id="mt-puja" ${legal(e, q, c) ? "" : "disabled"}>Pujar ${q} × ${c}</button>${e.puja ? `<button class="btn crece" id="mt-liar">¡Mentiroso!</button>` : ""}</div>` : ""}
            </div></div>`;
          if (!(api.miTurno && mio)) return;
          el.querySelector("#mt-m").onclick = () => { q = Math.max(1, q - 1); api.sonido.toc(); api.refrescar(); };
          el.querySelector("#mt-p").onclick = () => { q = Math.min(total(e), q + 1); api.sonido.toc(); api.refrescar(); };
          el.querySelectorAll(".mt-caras button").forEach((b) => (b.onclick = () => { c = +b.dataset.c; api.sonido.toc(); api.refrescar(); }));
          el.querySelector("#mt-puja").onclick = () => { api.sonido.bien(); api.vibrar(20); api.jugar({ t: "p", q, c }); };
          const li = el.querySelector("#mt-liar"); if (li) li.onclick = () => { api.vibrar(40); api.jugar({ t: "m" }); };
        },
      });
    },
  });
})();
