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

  const FORMAS = [
    [[18, 8], [82, 8], [98, 38], [50, 96], [2, 38]],                                  // rubí: diamante
    [[50, 4], [80, 14], [96, 50], [80, 86], [50, 96], [20, 86], [4, 50], [20, 14]],    // zafiro: brillante redondo
    [[26, 6], [74, 6], [94, 26], [94, 74], [74, 94], [26, 94], [6, 74], [6, 26]],      // esmeralda: talla octogonal
    [[50, 4], [92, 28], [92, 72], [50, 96], [8, 72], [8, 28]],                         // topacio: hexágono
    [[50, 4], [94, 38], [76, 94], [24, 94], [6, 38]],                                  // amatista: escudo
  ];
  /** gema dibujada con facetas (cada color tiene su propia forma, así se distinguen sin fijarse solo en el color) */
  function gemaSVG(k) {
    const P = FORMAS[k], pts = (a) => a.map((p) => p.join(",")).join(" ");
    const c = [50, 50], dentro = P.map(([x, y]) => [c[0] + (x - c[0]) * 0.5, c[1] + (y - c[1]) * 0.5]);
    const caras = P.map((p, i) => { const q = P[(i + 1) % P.length], a = dentro[i], d = dentro[(i + 1) % P.length]; return `<polygon points="${pts([p, q, d, a])}" fill="${i % 3 === 0 ? "#fff" : i % 3 === 1 ? "#000" : "#fff"}" opacity="${i % 3 === 0 ? 0.32 : i % 3 === 1 ? 0.16 : 0.12}"/>`; }).join("");
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts(P)}" fill="${COL[k]}" stroke="${OSC[k]}" stroke-width="4" stroke-linejoin="round"/>${caras}<polygon points="${pts(dentro)}" fill="#fff" opacity=".28"/><polygon points="${pts(P)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".7" stroke-linejoin="round"/></svg>`;
  }
  const perlaSVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#fff3c4" stroke="#e09a00" stroke-width="5"/><circle cx="38" cy="36" r="12" fill="#fff" opacity=".8"/><text x="50" y="66" text-anchor="middle" font-size="40" font-weight="800" fill="#e09a00">★</text></svg>`;
  const chip = (k, extra) => `<span class="mg-chip ${extra || ""}" style="--c:${k === 5 ? "#ffc93c" : COL[k]};--o:${k === 5 ? "#b97a00" : OSC[k]}">${k === 5 ? perlaSVG : gemaSVG(k)}</span>`;
  const ESCENAS = [
    `<rect width="100" height="130" fill="#cdeedb"/><circle cx="78" cy="22" r="9" fill="#fff6bf"/><polygon points="-5,92 30,40 66,92" fill="#8ca59a"/><polygon points="40,92 70,48 105,92" fill="#a1b8ad"/><polygon points="30,40 38,52 24,52" fill="#fff" opacity=".8"/><path d="M0,88 Q30,70 60,86 T105,80 V130 H0Z" fill="#5faf7e"/><rect x="40" y="84" width="22" height="16" rx="2" fill="#6b4a32"/><path d="M36,86 Q51,70 66,86Z" fill="#c4502f"/><rect x="48" y="90" width="7" height="10" fill="#2a1b3d"/>`,
    `<rect width="100" height="130" fill="#ffd9a0"/><circle cx="26" cy="30" r="13" fill="#fff0a8"/><path d="M0,86 Q25,64 55,84 T105,76 V130 H0Z" fill="#e8a45a"/><path d="M0,104 Q35,88 70,104 T105,100 V130 H0Z" fill="#d68a3e"/><polygon points="52,84 66,58 80,84" fill="#e0314b"/><polygon points="72,86 84,66 96,86" fill="#2f6fe0"/><rect x="62" y="84" width="8" height="6" fill="#6b4a32"/><rect x="82" y="86" width="8" height="6" fill="#6b4a32"/>`,
    `<rect width="100" height="130" fill="#aad8ff"/><rect y="86" width="100" height="44" fill="#3d86d6"/><path d="M0,94 q8,-5 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><rect x="8" y="46" width="14" height="42" fill="#e8e0f5"/><rect x="26" y="30" width="16" height="58" fill="#f6f0ff"/><polygon points="26,30 34,16 42,30" fill="#d12f50"/><rect x="46" y="52" width="14" height="36" fill="#e8e0f5"/><rect x="62" y="38" width="12" height="50" fill="#f6f0ff"/><polygon points="76,100 90,100 83,78" fill="#fff"/><rect x="82" y="78" width="2" height="22" fill="#6b4a32"/>`,
  ];
  App.util.css("gemas", `
.mg{display:flex;flex-direction:column;gap:5px;width:100%}
.mg-vip{display:flex;gap:6px;justify-content:center}
.mg-v{background:linear-gradient(160deg,#fff,#f1e7ff);border-radius:12px;padding:3px 6px 3px 4px;display:flex;gap:4px;align-items:center;font-weight:800;font-size:.72rem;box-shadow:0 3px 0 rgba(42,27,61,.22),inset 0 -3px 0 rgba(0,0,0,.06)}
.mg-v .av{width:26px;height:26px;border-radius:50%;background:linear-gradient(145deg,#ffd9a0,#e08a9a);display:flex;align-items:center;justify-content:center;font-size:1rem;box-shadow:inset 0 -2px 0 rgba(0,0,0,.15)}
.mg-v .tr{font-weight:800;color:#b97a00}
.mg-v .r{min-width:15px;height:15px;border-radius:4px;color:#fff;font-size:.62rem;display:inline-flex;align-items:center;justify-content:center;margin-left:1px}
.mg-fila{display:flex;gap:5px;align-items:stretch}
.mg-mazo{flex:none;border-radius:11px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-weight:800;position:relative;box-shadow:2px 2px 0 rgba(255,255,255,.55),4px 4px 0 rgba(42,27,61,.35),inset 0 2px 0 rgba(255,255,255,.4),inset 0 -5px 0 rgba(0,0,0,.18)}
.mg-mazo b{font-size:1.3rem;letter-spacing:-.05em;text-shadow:0 2px 0 rgba(0,0,0,.25)}
.mg-mazo small{font-size:.68rem;background:rgba(0,0,0,.28);border-radius:8px;padding:0 6px}
.mg-mazo.l0{background:linear-gradient(160deg,#2fbf7a,#0f7a47)}.mg-mazo.l1{background:linear-gradient(160deg,#ffd152,#d18a00)}.mg-mazo.l2{background:linear-gradient(160deg,#4d8dff,#1b4aa8)}
.mg-mazo.vacio{opacity:.35}
.mg-c{border:0;padding:0;border-radius:11px;background:#fff;box-shadow:0 4px 0 rgba(42,27,61,.28),0 8px 10px rgba(42,27,61,.15);overflow:hidden;position:relative;cursor:pointer;font:inherit;color:#2a1b3d;flex:none}
.mg-c .art{position:absolute;inset:0}.mg-c .art svg{width:100%;height:100%;display:block}
.mg-c .tint{position:absolute;inset:0;background:var(--b);opacity:.22;mix-blend-mode:multiply}
.mg-c .top{position:absolute;left:0;right:0;top:0;height:27%;background:linear-gradient(180deg,rgba(255,255,255,.96),rgba(255,255,255,.8));display:flex;justify-content:space-between;align-items:center;padding:0 6px;box-shadow:0 2px 0 rgba(0,0,0,.12)}
.mg-c .top .p{font-weight:800;font-size:1.25rem;line-height:1;color:#2a1b3d}
.mg-c .top .gm svg{width:21px;height:21px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
.mg-c .cost{position:absolute;left:4px;bottom:4px;display:flex;flex-direction:column-reverse;gap:2px}
.mg-c .cost b{width:19px;height:19px;border-radius:50%;color:#fff;font-size:.7rem;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.4),inset 0 -3px 0 rgba(0,0,0,.2);text-shadow:0 1px 0 rgba(0,0,0,.3)}
.mg-c.vacio{background:rgba(255,255,255,.2);box-shadow:none;pointer-events:none}
.mg-c.puedo{box-shadow:0 0 0 3px #ffc93c,0 0 14px 3px rgba(255,201,60,.9),0 4px 0 rgba(42,27,61,.28);transform:translateY(-3px)}
.mg-c.nopuedo{filter:saturate(.8) brightness(.95)}
.mg-chip{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;flex:none;position:relative;
  background:repeating-conic-gradient(var(--c) 0 18deg,#fff 18deg 36deg);box-shadow:0 3px 0 var(--o),0 5px 0 rgba(0,0,0,.22),inset 0 0 0 1.5px rgba(0,0,0,.18)}
.mg-chip::before{content:"";position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c) 70%,#fff),var(--c) 55%,var(--o));box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}
.mg-chip svg{position:relative;width:62%;height:62%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.mg-banco{display:flex;gap:4px;justify-content:space-between;background:rgba(42,27,61,.28);border-radius:18px;padding:5px 5px 7px}
.mg-g{flex:1;border:0;border-radius:14px;padding:2px 0;font:inherit;display:flex;flex-direction:column;align-items:center;gap:5px;background:transparent;cursor:pointer;min-width:0;position:relative}
.mg-g .mg-chip{width:38px;height:38px}
.mg-g small{font-size:.8rem;font-weight:800;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.4);line-height:1}
.mg-g .mas{position:absolute;top:-4px;right:2px;background:#ff4f6d;color:#fff;border-radius:999px;font-size:.7rem;font-weight:800;padding:0 6px;box-shadow:0 2px 0 rgba(0,0,0,.25)}
.mg-g.sel .mg-chip{transform:translateY(-6px);box-shadow:0 0 0 3px #fff,0 8px 0 var(--o),0 10px 0 rgba(0,0,0,.2)}
.mg-yo{background:rgba(255,255,255,.9);border-radius:18px;padding:6px 8px 8px;display:flex;flex-direction:column;gap:5px;box-shadow:0 4px 0 rgba(42,27,61,.18)}
.mg-yo .cab{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:.78rem}
.mg-yo .cab .pt{background:#2a1b3d;color:#fff;border-radius:999px;padding:1px 10px;font-size:.85rem}
.mg-mias{display:flex;gap:4px;justify-content:space-between}
.mg-mi{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;position:relative}
.mg-mi .mg-chip{width:32px;height:32px}
.mg-mi .n{position:absolute;top:-5px;right:0;background:#2a1b3d;color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;min-width:18px;text-align:center;padding:0 4px}
.mg-mi .d{font-size:.62rem;font-weight:800;border-radius:6px;padding:0 5px;color:#fff;margin-top:2px}
.mg-mi.cero .mg-chip{opacity:.35;filter:grayscale(.5)}
.mg-res{display:flex;gap:6px}
.mg-riv{font-size:.72rem;font-weight:800;color:var(--carbon);text-shadow:none;display:flex;gap:5px;align-items:center;flex-wrap:wrap;background:rgba(250,246,240,.7);border-radius:12px;padding:2px 8px}
.mg-riv .mini{display:inline-flex;align-items:center;gap:1px}
.mg-riv .mini .mg-chip{width:14px;height:14px;box-shadow:0 1px 0 var(--o)}
.mg-riv .mini .mg-chip::before{inset:2px}
.mg-riv .mini u{text-decoration:none;font-size:.68rem}
.mg-acc{display:flex;gap:8px}
.mg-acc .btn{min-height:42px;margin:0;font-size:.95rem}
.mg-info{font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);text-align:center;font-size:.82rem;min-height:1.1em}
@media (max-height:700px){.mg-chip{width:28px;height:28px}.mg-g .mg-chip{width:32px;height:32px}.mg-mi .mg-chip{width:26px;height:26px}.mg-info{min-height:0}}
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
        textoTurno: () => "Tu turno: coge, reserva o compra",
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
            else if (cs.length < 3 && cs.length < MAXG - total(P) && [0, 1, 2, 3, 4].filter((c) => e.banco[c] > 0 && !cs.includes(c)).length) return;
            if (total(P) + cs.length > MAXG) return;
            cs.forEach((c) => { P.gem[c]++; e.banco[c]--; });
            e.ult = { q: quien, t: "g", c: cs };
          } else if (mov.t === "p") {
            if (total(P) < MAXG) return;
            e.ult = { q: quien, t: "p" };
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
          const W = Math.min(el.clientWidth || 360, 460), dw = Math.round(W * 0.14), cw = Math.floor((W - dw - 20) / 4);
          const resta = 40 + 66 + 112 + 34 * (e.np - 1) + (P.res.length ? 60 : 0) + 135;
          const top = el.getBoundingClientRect().top;
          const ch = Math.max(66, Math.min(Math.round(cw * 1.32), Math.floor((window.innerHeight - top - resta) / 3) - 5));
          const costes = (c) => c.c.map((n, k) => (n ? `<b style="background:${COL[k]}">${n}</b>` : "")).join("");
          const tarjeta = (c, l, i, tipo, w, h) => {
            if (!c) return `<div class="mg-c.vacio" style="width:${w}px;height:${h}px"></div>`;
            const pg = pago(P, c), ok = miTurno && pg;
            return `<button class="mg-c ${ok ? "puedo" : miTurno ? "nopuedo" : ""}" data-t="${tipo}" data-l="${l}" data-i="${i}" style="width:${w}px;height:${h}px;--b:${COL[c.b]}" aria-label="Taller de ${NOM[c.b]}">
              <span class="art"><svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice">${ESCENAS[c.l]}</svg></span><span class="tint"></span>
              <span class="top"><span class="p">${c.pt || ""}</span><span class="gm">${gemaSVG(c.b)}</span></span><span class="cost">${costes(c)}</span></button>`;
          };
          const AV = ["👸", "🤴", "🧙", "🧑‍🎨", "👩‍🚀", "🕵️", "🧑‍🍳", "🧑‍🌾"];
          const vip = e.nobles.map((rq, i) => `<div class="mg-v"><span class="av">${AV[(i * 3 + rq.join("").length) % AV.length]}</span><span class="tr">3</span>${rq.map((n, k) => (n ? `<span class="r" style="background:${COL[k]}">${n}</span>` : "")).join("")}</div>`).join("");
          const filas = [2, 1, 0].map((l) => `<div class="mg-fila"><div class="mg-mazo l${l} ${e.mazos[l].length ? "" : "vacio"}" style="width:${dw}px;height:${ch}px"><b>${"I".repeat(l + 1)}</b><small>${e.mazos[l].length}</small></div>${e.mesa[l].map((c, i) => tarjeta(c, l, i, "c", cw, ch)).join("")}</div>`).join("");
          const cuantosSel = (k) => sel.filter((x) => x === k).length;
          const banco = `<div class="mg-banco">${[0, 1, 2, 3, 4].map((k) => `<button class="mg-g ${cuantosSel(k) ? "sel" : ""}" data-g="${k}" aria-label="${NOM[k]}">${cuantosSel(k) ? `<span class="mas">+${cuantosSel(k)}</span>` : ""}${chip(k)}<small>${e.banco[k]}</small></button>`).join("")}
            <div class="mg-g" style="cursor:default" aria-label="Perla comodín">${chip(5)}<small>${e.com}</small></div></div>`;
          const mini = (p) => `${p.gem.map((n, k) => (n ? `<span class="mini">${chip(k)}<u>${n}</u></span>` : "")).join("")}${p.com ? `<span class="mini">${chip(5)}<u>${p.com}</u></span>` : ""}${p.bonos.map((n, k) => (n ? `<span class="mini"><u style="background:${COL[k]};color:#fff;border-radius:4px;padding:0 4px">${n}</u></span>` : "")).join("")}`;
          const rivales = e.pj.map((p, s) => (s === yo ? "" : `<div class="mg-riv"><b>${api.esc(api.nombre(s))}</b> ⭐${p.pts} ${mini(p)}${p.res.length ? `<span>📌${p.res.length}</span>` : ""}</div>`)).join("");
          const valido = validar(e, sel);
          const mias = `<div class="mg-mias">${[0, 1, 2, 3, 4].map((k) => `<div class="mg-mi ${P.gem[k] ? "" : "cero"}">${chip(k)}<span class="n">${P.gem[k]}</span>${P.bonos[k] ? `<span class="d" style="background:${COL[k]}">−${P.bonos[k]} desc.</span>` : `<span class="d" style="opacity:0">·</span>`}</div>`).join("")}
            <div class="mg-mi ${P.com ? "" : "cero"}">${chip(5)}<span class="n">${P.com}</span><span class="d" style="opacity:0">·</span></div></div>`;
          const mio = `<div class="mg-yo"><div class="cab"><span>Tus gemas (${total(P)}/${MAXG}) y descuentos</span><span class="pt">⭐ ${P.pts} pts</span></div>${mias}
            ${P.res.length ? `<div class="mg-res">${P.res.map((c, i) => tarjeta(c, 0, i, "cr", Math.min(cw, 62), 56)).join("")}</div>` : ""}</div>`;
          el.innerHTML = `<div class="mg"><div class="mg-vip">${vip}</div>${filas}${banco}
            <div class="mg-info">${sel.length ? (valido === true ? `Coger: ${sel.map((k) => NOM[k]).join(", ")}` : valido) : e.ultima ? "¡Última ronda! Alguien ha llegado a 15" : ""}</div>
            ${miTurno && total(P) >= MAXG && !sel.length ? `<div class="mg-acc"><button class="btn mostaza crece" id="mg-pasa">Tienes 10 gemas: pasar turno</button></div>` : ""}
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
          const pa = el.querySelector("#mg-pasa"); if (pa) pa.onclick = () => { api.sonido.toc(); api.jugar({ t: "p" }); };
          if (no) no.onclick = () => { sel = []; api.refrescar(); };
        },
      });

      function validar(e, s) {
        if (!s.length) return "";
        const P = e.pj[e.turno];
        if (total(P) + s.length > MAXG) return "Máximo 10 gemas en la mano";
        if (s.length === 2 && s[0] === s[1]) return true;
        if (s.length < 3 && s.length >= MAXG - total(P)) return true;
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
      if (dist.length === Math.min(3, libres.length, hueco) && dist.length) return { t: "g", c: dist };
      if (necesita.length === 1 && e.banco[necesita[0]] >= 4 && hueco >= 2) return { t: "g", c: [necesita[0], necesita[0]] };
    }
    // sin hueco: reservar o comprar algo; si nada, intenta devolver turno reservando
    const reservable = e.mesa.flatMap((f, l) => f.map((c, i) => (c ? { l, i, c } : null)).filter(Boolean));
    if (P.res.length < 3 && reservable.length) { const r = App.ia.mejor(reservable, (x) => x.c.pt + Math.random()); return { t: "r", l: r.l, i: r.i }; }
    return total(P) >= MAXG ? { t: "p" } : null;
  }
})();
