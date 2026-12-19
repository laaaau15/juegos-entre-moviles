/* ============================================================
   Mercader de gemas — junta gemas, compra talleres que te dan
   descuentos permanentes y atrae a clientes VIP. Gana quien
   llegue a 15 puntos (se termina la ronda). De 2 a 4 jugadores.
   Cartas y clientes generados con diseño propio.
   ============================================================ */
(function () {
  "use strict";
  // rubí, zafiro, esmeralda, diamante, ónice (+ oro comodín)
  const COL = ["#c8283c", "#2563c9", "#1f9a5c", "#eef0f2", "#2b2a2e"];
  const OSC = ["#7e1222", "#163f86", "#0f6338", "#8f979f", "#0b0b0d"];
  const RAYA = ["#fff", "#fff", "#fff", "#9aa1a8", "#e9e4da"];          // rayas del canto de cada ficha
  const TXT = (k) => (k === 3 ? "#2a1d15" : "#fff");                     // número legible sobre cada color
  const NOM = ["Rubí", "Zafiro", "Esmeralda", "Diamante", "Ónice"];
  const ORO = { c: "#e0ad35", o: "#8a5f12", s: "#fff4d2" };
  const META = 15, MAXG = 10;

  const FORMAS = [
    [[18, 8], [82, 8], [98, 38], [50, 96], [2, 38]],                                  // rubí: talla corazón
    [[50, 4], [80, 14], [96, 50], [80, 86], [50, 96], [20, 86], [4, 50], [20, 14]],    // zafiro: brillante redondo
    [[26, 6], [74, 6], [94, 26], [94, 74], [74, 94], [26, 94], [6, 74], [6, 26]],      // esmeralda: talla octogonal
    [[50, 4], [92, 28], [92, 72], [50, 96], [8, 72], [8, 28]],                         // diamante: hexágono
    [[50, 4], [94, 38], [76, 94], [24, 94], [6, 38]],                                  // ónice: escudo
  ];
  /** gema tallada con facetas (cada color tiene su propia forma: se distinguen sin fijarse solo en el color) */
  function gemaSVG(k) {
    const P = FORMAS[k], pts = (a) => a.map((p) => p.join(",")).join(" ");
    const c = [50, 50], dentro = P.map(([x, y]) => [c[0] + (x - c[0]) * 0.5, c[1] + (y - c[1]) * 0.5]);
    const claro = k === 3;
    const caras = P.map((p, i) => { const q = P[(i + 1) % P.length], a = dentro[i], d = dentro[(i + 1) % P.length]; return `<polygon points="${pts([p, q, d, a])}" fill="${i % 3 === 1 ? (claro ? "#7fa6c4" : "#000") : "#fff"}" opacity="${i % 3 === 0 ? 0.38 : i % 3 === 1 ? (claro ? 0.35 : 0.2) : 0.14}"/>`; }).join("");
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts(P)}" fill="${COL[k]}" stroke="${OSC[k]}" stroke-width="5" stroke-linejoin="round"/>${caras}<polygon points="${pts(dentro)}" fill="${claro ? "#cfe0ee" : "#fff"}" opacity="${claro ? 0.7 : 0.26}"/><path d="M${dentro[0].join(",")} L${dentro[1].join(",")}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></svg>`;
  }
  const oroSVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#f3c858" stroke="#8a5f12" stroke-width="5"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff4d2" stroke-width="2.5" opacity=".7"/><path d="M50 22l8.2 16.6 18.3 2.7-13.3 12.9 3.2 18.2L50 63.8l-16.4 8.6 3.2-18.2-13.3-12.9 18.3-2.7z" fill="#fff8e0" stroke="#8a5f12" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const chip = (k, extra) => `<span class="mg-chip ${extra || ""}" style="--c:${k === 5 ? ORO.c : COL[k]};--o:${k === 5 ? ORO.o : OSC[k]};--s:${k === 5 ? ORO.s : RAYA[k]}">${k === 5 ? oroSVG : gemaSVG(k)}</span>`;
  const cosa = (k, n, cl) => `<b class="${cl || ""}" style="background:${COL[k]};color:${TXT(k)}">${n}</b>`;

  /* Ilustraciones a carta completa (60×84). I: mina con cristales y faroles; II: caravana o taller; III: palacio.
     g/o = color claro/oscuro de la gema de la carta; v = variante (según la carta). Los degradados van en DEFS (uno por pantalla). */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <radialGradient id="mgx-cueva" cx=".55" cy=".55" r=".75"><stop offset="0" stop-color="#7a5434"/><stop offset=".6" stop-color="#46301d"/><stop offset="1" stop-color="#22150c"/></radialGradient>
    <radialGradient id="mgx-tunel" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#7fb4cf"/><stop offset=".35" stop-color="#2f4f63"/><stop offset="1" stop-color="#120b07"/></radialGradient>
    <radialGradient id="mgx-luz"><stop offset="0" stop-color="#ffe39a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb84a" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient>
    <linearGradient id="mgx-cielo2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb2e0"/><stop offset=".55" stop-color="#bfe0ef"/><stop offset="1" stop-color="#f7dca6"/></linearGradient>
    <linearGradient id="mgx-arena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b86c"/><stop offset="1" stop-color="#c07f3c"/></linearGradient>
    <linearGradient id="mgx-pared" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6a40"/><stop offset="1" stop-color="#5c3a22"/></linearGradient>
    <radialGradient id="mgx-forja" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a"/><stop offset=".4" stop-color="#ff8a2a" stop-opacity=".7"/><stop offset="1" stop-color="#b4502a" stop-opacity="0"/></radialGradient>
    <linearGradient id="mgx-cielo3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5f9e"/><stop offset=".55" stop-color="#7fa9d6"/><stop offset="1" stop-color="#f2c76a"/></linearGradient>
    <linearGradient id="mgx-fachada" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e7c6"/><stop offset="1" stop-color="#d7b98c"/></linearGradient>
    <linearGradient id="mgx-cupula" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f8f80"/><stop offset=".45" stop-color="#7cc3b0"/><stop offset="1" stop-color="#255a50"/></linearGradient>
    <linearGradient id="mgx-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f93c2"/><stop offset="1" stop-color="#1f4c78"/></linearGradient>
  </defs></svg>`;
  const cristales = (x, y, k, g, o) => `<g transform="translate(${x},${y}) scale(${k})" stroke="${o}" stroke-width="1" stroke-linejoin="round"><polygon points="0,0 3,-14 6,0" fill="${g}"/><polygon points="5,0 10,-20 14,0" fill="${g}"/><polygon points="12,0 16,-11 19,0" fill="${g}"/><polygon points="-4,0 -2,-8 1,0" fill="${g}"/><path d="M8,-3 L10,-16 M2,-3 L3,-10" stroke="#fff" stroke-width="1.2" opacity=".75"/></g>`;
  const farol = (x, y) => `<circle cx="${x}" cy="${y + 7}" r="11" fill="url(#mgx-luz)"/><path d="M${x},${y - 4} V${y + 2}" stroke="#3a2416" stroke-width=".8"/><rect x="${x - 2.6}" y="${y + 2}" width="5.2" height="8" rx="1.2" fill="#ffcf6b" stroke="#3a2416" stroke-width="1"/><path d="M${x - 3.4},${y + 2} h6.8 M${x - 3.4},${y + 10} h6.8" stroke="#3a2416" stroke-width="1.4"/>`;
  const ESCENA = [
    // I · mina subterránea
    (g, o, v) => `<rect width="60" height="84" fill="url(#mgx-cueva)"/>
      <path d="M0,22 L8,28 L4,40 L10,52 L0,60Z M60,24 L52,32 L56,44 L50,56 L60,64Z" fill="#2a1a0f" opacity=".7"/><path d="M6,30 l4,6 M54,36 l-3,5 M3,48 l5,3" stroke="#a07a52" stroke-width=".8" opacity=".6"/>
      <path d="M17,76 V44 Q30,28 43,44 V76Z" fill="url(#mgx-tunel)"/>
      <g fill="#8a5a2e" stroke="#3a2214" stroke-width="1"><rect x="14" y="40" width="4.5" height="38"/><rect x="41.5" y="40" width="4.5" height="38"/><rect x="11" y="36" width="38" height="5" transform="rotate(-2 30 38)"/></g>
      <path d="M14.5,48 h3.5 M42,52 h3.5" stroke="#5c3a20" stroke-width=".8"/>
      <g stroke="#5a4434" stroke-width="1.1"><path d="M24,84 L28.5,58 M36,84 L31.5,58"/><path d="M23,80 h14 M24.5,72 h11 M26,65 h8 M27.5,60 h5" stroke="#7a5432" stroke-width="1.6"/></g>
      ${v ? `<g><path d="M23,70 h14 l-2,7 h-10Z" fill="#5a3a22" stroke="#2a180c" stroke-width="1"/><circle cx="26" cy="78" r="1.8" fill="#2a180c"/><circle cx="34" cy="78" r="1.8" fill="#2a180c"/><polygon points="25,70 27,66 29,70" fill="${g}" stroke="${o}" stroke-width=".6"/><polygon points="29,70 31.5,65 34,70" fill="${g}" stroke="${o}" stroke-width=".6"/><circle cx="33.5" cy="69" r="1.6" fill="#f3c858" stroke="#8a5f12" stroke-width=".5"/></g>` : `<circle cx="30" cy="52" r="5" fill="#9fd3ea" opacity=".35"/>`}
      ${farol(50, 24)}${farol(10, 26)}
      ${cristales(44, 82, 0.9, g, o)}${cristales(50, 50, 0.45, g, o)}`,
    // II · caravana mercante o taller artesanal
    (g, o, v) => v
      ? `<rect width="60" height="84" fill="url(#mgx-pared)"/><path d="M0,62 H60 V84 H0Z" fill="#6b4226"/><path d="M0,62 H60" stroke="#3a2214" stroke-width="1"/>
        <rect x="32" y="22" width="20" height="20" rx="1" fill="url(#mgx-cielo2)" stroke="#3a2214" stroke-width="1.6"/><path d="M42,22 V42 M32,32 H52" stroke="#3a2214" stroke-width="1.4"/><circle cx="47" cy="27" r="2.5" fill="#fff1c2"/>
        <path d="M30,42 L22,62 H58 L54,42Z" fill="#ffd27a" opacity=".12"/>
        <rect x="4" y="30" width="22" height="2.5" fill="#4a2b18"/><rect x="6" y="24" width="4" height="6" rx="1" fill="#b4502a"/><rect x="12" y="25" width="3.5" height="5" rx="1.5" fill="#2f66b0"/><rect x="18" y="23" width="5" height="7" rx="1" fill="#d9a441"/>
        <circle cx="16" cy="70" r="14" fill="url(#mgx-forja)"/><path d="M8,74 h16 l-2,-6 h-12Z" fill="#3a2214"/><path d="M12,68 q2,-6 4,-2 q2,-5 4,0" fill="#ffcf6b" stroke="#ff8a2a" stroke-width=".8"/>
        <rect x="30" y="56" width="26" height="4" fill="#8a5a2e" stroke="#3a2214" stroke-width=".8"/><path d="M33,60 V72 M53,60 V72" stroke="#5a3520" stroke-width="2"/>
        <path d="M38,56 h8 l-1,-3 h-6Z" fill="#2b2a2e"/><polygon points="47,56 49.5,50 52,56" fill="${g}" stroke="${o}" stroke-width=".8"/><path d="M49,53 l.6,-1.6" stroke="#fff" stroke-width=".8"/>
        <path d="M34,52 l4,4 M33,53 l2,-2" stroke="#d8cbb8" stroke-width="1.2"/>`
      : `<rect width="60" height="84" fill="url(#mgx-cielo2)"/><circle cx="46" cy="28" r="5" fill="#fff1c2"/><circle cx="46" cy="28" r="8" fill="#fff1c2" opacity=".35"/>
        <path d="M0,50 L10,40 L18,46 L28,36 L40,48 L50,40 L60,46 V84 H0Z" fill="#c99a6a" opacity=".75"/>
        <path d="M0,56 Q18,48 34,56 T60,54 V84 H0Z" fill="url(#mgx-arena)"/>
        <path d="M0,70 Q24,64 44,70 T60,68 V84 H0Z" fill="#b8763a"/>
        <g><path d="M6,58 V44 M30,58 V44" stroke="#5a3520" stroke-width="1.4"/><path d="M3,44 Q18,36 33,44Z" fill="#b4502a"/><path d="M8,42 Q12,40 13,44 M18,40 v4 M23,40 Q25,41 28,44" stroke="#f6e7c6" stroke-width="2.4" fill="none"/><path d="M3,44 h30 l-2,3 h-26Z" fill="#8f3a1d"/>
          <rect x="9" y="52" width="6" height="6" fill="#8a5a2e" stroke="#4a2b18" stroke-width=".6"/><rect x="21" y="50" width="7" height="8" fill="#2f66b0" opacity=".85"/><polygon points="11,52 12.5,48.5 14,52" fill="${g}" stroke="${o}" stroke-width=".6"/></g>
        <path d="M34,66 q1,-8 7,-9 l2,-4 q2,-2 3,0 l1,5 q5,0 6,4 l2,-2 l1,1 l-2,5 v8 h-1.6 v-6 h-8 v6 h-1.6 v-7 q-4,0 -5,-1 l-1,8 h-1.6Z" fill="#7a4a26"/><path d="M41,57 q3,-4 6,0" fill="#b4502a"/>
        <path d="M24,74 v-8 q0,-3 2,-3 q2,0 2,3 v8Z" fill="#2f66b0"/><circle cx="26" cy="61.5" r="1.8" fill="#c68a5a"/>`,
    // III · palacio renacentista
    (g, o, v) => `<rect width="60" height="84" fill="url(#mgx-cielo3)"/><path d="M4,30 q4,-3 8,0 q4,-2 6,1 h-14Z M40,26 q3,-2 7,0 q3,-1 5,1 h-12Z" fill="#fff6dc" opacity=".7"/>
      <rect x="2" y="34" width="9" height="34" fill="url(#mgx-fachada)" stroke="#a88a62" stroke-width=".6"/><path d="M1,34 Q6.5,24 12,34Z" fill="url(#mgx-cupula)"/><path d="M6.5,26 V20 l4,1.5 -4,1.5" fill="${g}" stroke="${o}" stroke-width=".5"/>
      <rect x="49" y="34" width="9" height="34" fill="url(#mgx-fachada)" stroke="#a88a62" stroke-width=".6"/><path d="M48,34 Q53.5,24 59,34Z" fill="url(#mgx-cupula)"/><path d="M53.5,26 V20 l4,1.5 -4,1.5" fill="${g}" stroke="${o}" stroke-width=".5"/>
      <rect x="8" y="44" width="44" height="26" fill="url(#mgx-fachada)" stroke="#a88a62" stroke-width=".6"/><path d="M8,44 H52 M8,56 H52" stroke="#b89a6e" stroke-width="1"/>
      <rect x="22" y="36" width="16" height="9" fill="#ecdcb8" stroke="#a88a62" stroke-width=".6"/><path d="M20,37 Q30,14 40,37Z" fill="url(#mgx-cupula)" stroke="#1f4a42" stroke-width=".6"/><path d="M25,34 Q30,22 35,34" stroke="#bfe6da" stroke-width=".8" fill="none" opacity=".7"/>
      <rect x="28.5" y="17" width="3" height="5" fill="#ecdcb8"/><circle cx="30" cy="16" r="1.6" fill="#f3c858" stroke="#8a5f12" stroke-width=".5"/>
      <g fill="#5d4a3a">${[11, 17, 23, 29, 35, 41, 47].map((x) => `<path d="M${x},56 v-6 q1.5,-2.5 3,0 v6Z" opacity=".75"/>`).join("")}${[11, 19, 27, 35, 43].map((x) => `<path d="M${x},70 v-8 q3,-5 6,0 v8Z"/>`).join("")}</g>
      <g fill="${g}" stroke="${o}" stroke-width=".5">${[24, 36].map((x) => `<circle cx="${x}" cy="40.5" r="1.4"/>`).join("")}</g>
      ${v ? `<rect y="70" width="60" height="14" fill="url(#mgx-agua)"/><path d="M4,74 h8 M20,78 h10 M40,75 h12" stroke="#bfe0ef" stroke-width=".8" opacity=".7"/><path d="M34,78 q8,3 18,-2 l1,-2 q-10,4 -19,3Z" fill="#1a1410"/><path d="M50,74 v-4" stroke="#1a1410" stroke-width=".8"/>`
          : `<path d="M0,70 H60 V84 H0Z" fill="#c9ab7e"/><path d="M0,74 H60 M0,79 H60 M10,70 L6,84 M22,70 L20,84 M38,70 L40,84 M50,70 L54,84" stroke="#a88a62" stroke-width=".6"/><path d="M26,70 h8 l3,14 h-14Z" fill="#a8322e"/>`}`,
  ];
  /* Emblemas de los clientes VIP (baldosas de piedra con marco dorado) */
  const EMBLEMA = [
    `<path d="M4 17 5 7.5l4.5 4.5L12 5l2.5 7L19 7.5l1 9.5z" fill="#e6b84a" stroke="#7a5a1e" stroke-width="1.1" stroke-linejoin="round"/><rect x="4" y="17" width="16" height="3" rx=".8" fill="#c9962f" stroke="#7a5a1e" stroke-width="1.1"/><circle cx="12" cy="14" r="1.4" fill="#c8283c"/><circle cx="8" cy="15" r="1" fill="#2563c9"/><circle cx="16" cy="15" r="1" fill="#1f9a5c"/>`,
    `<path d="M12 3 19.5 6v6c0 4.6-3.3 7.8-7.5 9-4.2-1.2-7.5-4.4-7.5-9V6z" fill="#2563c9" stroke="#7a5a1e" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 3v18M4.5 10h15" stroke="#e6b84a" stroke-width="1.6"/><circle cx="12" cy="10" r="2.2" fill="#e6b84a" stroke="#7a5a1e" stroke-width=".8"/>`,
    `<path d="M6 4h12c0 6-2.5 9-6 9s-6-3-6-9z" fill="#e6b84a" stroke="#7a5a1e" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 13v4M8 20h8l-1.2-3H9.2z" fill="#c9962f" stroke="#7a5a1e" stroke-width="1.1" stroke-linejoin="round"/><circle cx="12" cy="8" r="1.6" fill="#c8283c"/>`,
    `<path d="M5 20V9h2V6h2v3h2V5h2v4h2V6h2v3h2v11z" fill="#d9cdb8" stroke="#5a4632" stroke-width="1.1" stroke-linejoin="round"/><path d="M10.5 20v-4a1.5 1.5 0 0 1 3 0v4" fill="#6b4a32"/><path d="M12 5V1.5l3 1-3 1" fill="#c8283c" stroke="#5a4632" stroke-width=".6"/>`,
    `<path d="M5 6h14v10l-7 5-7-5z" fill="#b4502a" stroke="#7a5a1e" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 9h8M8 12h8" stroke="#e6b84a" stroke-width="1.4"/><path d="M12 6v14" stroke="#e6b84a" stroke-width="1"/>`,
  ];
  const NIVEL = [["#3d8f55", "#215632"], ["#a5650f", "#6f4108"], ["#2f66b0", "#173a6d"]];

  App.util.css("gemas", `
.mg{display:flex;flex-direction:column;gap:4px;width:100%}
.mg-vip{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}
.mg-v{display:flex;gap:3px;align-items:center;padding:3px 6px 3px 3px;border-radius:9px;font-weight:800;font-size:.85rem;min-width:0;color:var(--tinta);
  background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.5),transparent 40%),radial-gradient(circle at 80% 80%,rgba(140,110,70,.18),transparent 45%),linear-gradient(160deg,#f5ead2,#e2d0a8);
  box-shadow:inset 0 0 0 1.5px #b8902f,inset 0 0 0 3px #f8efd9,inset 0 0 0 4px #c9a24a,0 3px 0 #9c7f5c,0 5px 6px rgba(42,29,21,.2)}
.mg-v .av{width:24px;height:24px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 35%,#fffaf0,#ead9b4);box-shadow:inset 0 0 0 1.5px #b8902f}
.mg-v .av svg{width:18px;height:18px}
.mg-v .tr{font-family:var(--titulo);font-weight:800;color:#6e4a0e;margin:0 1px}
.mg-v .r{min-width:17px;height:19px;border-radius:4px;font-size:.78rem;display:inline-flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.mg-fila{display:flex;gap:5px;align-items:stretch}
.mg-mazo{flex:none;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative;
  background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.18),transparent 60%),linear-gradient(160deg,var(--n1),var(--n2));
  box-shadow:inset 0 0 0 3px rgba(0,0,0,.18),inset 0 0 0 4.5px #d9b65a,inset 0 0 0 6px rgba(0,0,0,.18),2px 2px 0 #faf6f0,3px 3px 0 #b89f82,4px 5px 0 rgba(42,29,21,.3)}
.mg-mazo b{font-family:var(--titulo);font-size:1.45rem;line-height:1;color:#f8e3a0;letter-spacing:.02em;text-shadow:0 1px 0 rgba(0,0,0,.5)}
.mg-mazo small{font-size:.7rem;font-weight:800;color:#fff;background:rgba(0,0,0,.4);border-radius:8px;padding:0 6px}
.mg-mazo.vacio{opacity:.4}
.mg-c{border:0;padding:0;border-radius:8px;display:block;overflow:hidden;position:relative;cursor:pointer;font:inherit;color:var(--tinta);flex:none;
  background:radial-gradient(ellipse at 28% 18%,rgba(255,255,255,.6),transparent 55%),radial-gradient(ellipse at 85% 95%,rgba(170,130,75,.2),transparent 60%),
    repeating-linear-gradient(115deg,rgba(120,90,50,.04) 0 1px,transparent 1px 4px),repeating-linear-gradient(25deg,rgba(120,90,50,.025) 0 1px,transparent 1px 6px),linear-gradient(170deg,#fcf7ec,#efe3c9);
  box-shadow:inset 0 0 0 1px #c9b28a,inset 0 0 0 3px #fbf5e8,inset 0 0 0 4px color-mix(in srgb,var(--n1) 60%,transparent),0 3px 0 #b89f82,0 6px 8px rgba(42,29,21,.18);transition:transform .15s}
.mg-c .esc{position:absolute;inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);border-radius:6px;pointer-events:none}
.mg-c .cab{position:absolute;z-index:1;left:3px;right:3px;top:3px;height:var(--bh);border-radius:5px 5px 3px 3px;display:flex;justify-content:space-between;align-items:center;padding:0 3px 0 5px;
  background:rgba(250,246,240,.88);box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--n1) 75%,transparent),0 1px 3px rgba(42,29,21,.25)}
.mg-c .cab .p{font-family:var(--titulo);font-weight:800;font-size:calc(var(--bh) * 1.08);line-height:1;color:var(--n2);text-shadow:0 1px 0 rgba(255,255,255,.8)}
.mg-c .cab .gm svg{width:calc(var(--bh) - 2px);height:calc(var(--bh) - 2px);display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
.mg-c .cost{position:absolute;z-index:1;left:5px;bottom:5px;display:flex;flex-direction:column;gap:2px}
.mg-c .cost b{width:var(--cs);height:var(--cs);border-radius:50%;font-size:calc(var(--cs) * .64);font-style:normal;font-weight:800;line-height:1;display:flex;align-items:center;justify-content:center;border:2px solid #faf6f0;box-shadow:0 0 0 1px rgba(42,29,21,.55),0 2px 3px rgba(0,0,0,.5)}
.mg-c.vacio{background:rgba(250,246,240,.25);box-shadow:inset 0 0 0 2px rgba(90,53,32,.25);pointer-events:none}
.mg-c.puedo{box-shadow:inset 0 0 0 1px #c9b28a,inset 0 0 0 3px #fbf5e8,inset 0 0 0 4px color-mix(in srgb,var(--n1) 60%,transparent),0 0 0 3px #f2c94c,0 0 12px 2px rgba(242,201,76,.85),0 3px 0 #b89f82;transform:translateY(-2px)}
.mg-chip{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;flex:none;position:relative;
  background:repeating-conic-gradient(from 11deg,var(--c) 0 26deg,var(--s) 26deg 36deg);
  box-shadow:0 1.5px 0 var(--o),0 3px 0 var(--o),0 4.5px 0 color-mix(in srgb,var(--o) 80%,#000),0 6px 4px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(0,0,0,.25)}
.mg-chip::before{content:"";position:absolute;inset:15%;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c) 65%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 70%,var(--o)));
  box-shadow:inset 0 0 0 1.5px var(--o),0 0 0 1.5px rgba(255,255,255,.35)}
.mg-chip::after{content:"";position:absolute;inset:22%;border-radius:50%;border:1px dashed var(--s);opacity:.7}
.mg-chip svg{position:relative;z-index:1;width:52%;height:52%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}
.mg-banco{display:flex;gap:2px;justify-content:space-between;border-radius:14px;padding:7px 6px 5px;border:4px solid #6b4226;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 3px,transparent 3px 9px,rgba(0,0,0,.06) 9px 10px,transparent 10px 16px),linear-gradient(180deg,#4d2e19,#5e3a21 40%,#6a4326);
  box-shadow:inset 0 5px 9px rgba(0,0,0,.6),inset 0 -1px 0 rgba(255,214,160,.2),0 0 0 1px #3a2213,0 4px 0 1px #3a2213,0 7px 10px rgba(42,29,21,.3)}
.mg-g{flex:1;border:0;border-radius:12px;padding:2px 0 4px;font:inherit;display:flex;flex-direction:column;align-items:center;gap:0;background:transparent;cursor:pointer;min-width:0;position:relative}
.mg-g .mg-chip{width:40px;height:40px}
.mg-g small{position:absolute;right:calc(50% - 26px);bottom:-1px;z-index:2;min-width:19px;height:19px;padding:0 5px;border-radius:999px;font-size:.78rem;font-weight:800;line-height:19px;text-align:center;color:#fff;background:#2a1d15;box-shadow:0 0 0 1.5px #f6ead6}
.mg-g .mas{position:absolute;top:-6px;right:0;z-index:2;background:var(--terracota);color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;padding:0 6px;box-shadow:0 2px 0 var(--terracota-o)}
.mg-g.sel .mg-chip{transform:translateY(-5px);box-shadow:0 0 0 3px #f2c94c,0 1.5px 0 var(--o),0 3px 0 var(--o),0 9px 6px rgba(0,0,0,.45)}
.mg-yo{background:var(--marfil);border-radius:14px;padding:5px 7px 7px;display:flex;flex-direction:column;gap:4px;box-shadow:inset 0 0 0 4px var(--marfil),inset 0 0 0 5.5px var(--marco),0 4px 0 #b89f82}
.mg-yo .cab{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:800;font-size:.85rem;padding:0 3px}
.mg-yo .cab .pt{white-space:nowrap;flex:none;background:var(--carbon);color:#fff;border-radius:999px;padding:1px 10px;font-size:.82rem}
.mg-mias{display:flex;gap:4px;justify-content:space-between}
.mg-mi{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;position:relative;padding:4px 0;border-radius:9px;background:linear-gradient(180deg,#eadbc0,#f3e8d4);box-shadow:inset 0 2px 3px rgba(90,53,32,.25)}
.mg-mi .mg-chip{width:30px;height:30px}
.mg-mi .n{position:absolute;top:-4px;right:-1px;background:var(--carbon);color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;min-width:18px;text-align:center;padding:0 4px}
.mg-mi .d{position:absolute;left:-1px;bottom:-4px;font-size:.66rem;font-weight:800;border-radius:6px;padding:0 4px;line-height:1.4;box-shadow:0 0 0 1.5px #faf6f0}
.mg-mi.cero .mg-chip{opacity:.75;filter:grayscale(.25)}
.mg-res{display:flex;gap:6px}
.mg-riv{font-size:.72rem;font-weight:800;color:var(--carbon);display:flex;gap:5px;align-items:center;flex-wrap:wrap;background:var(--marfil);border-radius:10px;padding:2px 8px;box-shadow:inset 0 0 0 1px var(--marco)}
.mg-riv .mini{display:inline-flex;align-items:center;gap:1px}
.mg-riv .mini .mg-chip{width:15px;height:15px;box-shadow:0 1px 0 var(--o)}
.mg-riv .mini .mg-chip::after{display:none}
.mg-riv .mini u{text-decoration:none;font-size:.7rem;border-radius:4px;padding:0 4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.mg-acc{display:flex;gap:6px;flex:1;min-width:0}
.mg-acc .btn{min-height:34px;margin:0;font-size:.92rem;padding:4px 10px}
.mg-info{color:var(--terracota-o,#8a3a1e);font-size:.8rem;line-height:1.15;min-width:0}
.mg-c.mini .cab{right:auto;width:calc(100% - 8px)}
.mg-c.mini .cost{flex-direction:row}
.mg-pie{display:flex;gap:6px;align-items:flex-end;margin-top:2px}
.mg-rivs{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.mg-rivs .mg-riv{min-height:28px}
.mg-pie .btn.mini{min-height:32px;margin:0 0 0 auto;padding:4px 12px;flex:none;font-size:.88rem}
@media (max-height:700px){.mg-chip{width:28px;height:28px}.mg-g .mg-chip{width:34px;height:34px}.mg-mi .mg-chip{width:26px;height:26px}.mg-g{gap:4px}}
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
      "Hay 5 tipos de gema (rubí, zafiro, esmeralda, diamante y ónice) y el <b>oro ⭐ comodín</b>. Puedes tener como mucho <b>10 gemas</b> en la mano.",
      "En tu turno haces <b>una</b> de estas tres cosas:",
      "① <b>Coger gemas</b>: 3 de colores distintos (1 de cada), o 2 del mismo color si quedan al menos 4 de ese color. Toca las gemas del banco y pulsa «Coger».",
      "② <b>Reservar un taller</b> (máx. 3): te lo guardas y recibes un oro ⭐. Los reservados los compras cuando quieras.",
      "③ <b>Comprar un taller</b> (de la mesa o reservado) pagando las gemas que indica. Los talleres que ya tienes <b>te hacen descuento permanente</b>: cada taller de un color cuenta como una gema de ese color gratis. El oro ⭐ vale por cualquier color.",
      "Cada taller da puntos (el número de arriba a la izquierda). Los <b>clientes VIP</b> de arriba (3 puntos) vienen solos a verte cuando tienes los talleres que piden.",
      "Toca un taller para ver si puedes comprarlo (se marca en amarillo los que sí).",
    ],
    opciones: [],
    preparar() { return { seed: Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      const NP = ctx.jugadores.length;
      let sel = [], ajuste = { h: 0, otros: 0, n: 0 };
      return App.turnos(ctx, {
        fichaJugador: true,
        marcadorFino: true,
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
          const W = Math.min(el.clientWidth || 360, 460), dw = Math.round(W * 0.13), cw = Math.floor((W - dw - 20) / 4);
          const resta = 250 + 26 * (e.np - 1) + (P.res.length ? 84 : 0) + (sel.length || total(P) >= MAXG ? 46 : 0);
          const top = el.getBoundingClientRect().top;
          if (ajuste.h !== window.innerHeight) ajuste = { h: window.innerHeight, otros: 0, n: 0 };
          const pie = parseFloat(getComputedStyle(document.getElementById("app") || document.body).paddingBottom) || 10;
          // alto de las cartas: todo lo que sobra de pantalla, repartido entre las 3 filas (con proporción de naipe como tope)
          const ch = Math.max(66, Math.min(Math.round(cw * 1.4), Math.floor((window.innerHeight - top - pie - (ajuste.otros || resta)) / 3)));
          const costes = (c) => c.c.map((n, k) => (n ? cosa(k, n) : "")).join("");
          const tarjeta = (c, l, i, tipo, w, h, mini) => {
            if (!c) return `<div class="mg-c vacio" style="width:${w}px;height:${h}px"></div>`;
            const pg = pago(P, c), ok = miTurno && pg;
            // banda de arriba y costes en columna: el tamaño de los círculos sale del alto que queda (caben hasta 4)
            // (las reservadas van en miniatura apaisada: costes en fila)
            const bh = mini ? 17 : Math.max(16, Math.min(26, Math.round(h * 0.24))), nc = Math.max(3, c.c.filter(Boolean).length);
            const cs = mini ? 16 : Math.max(12, Math.min(20, Math.floor((h - bh - 4 - 4 - 5 - (nc - 1) * 2) / nc)));
            return `<button class="mg-c ${mini ? "mini" : ""} ${ok ? "puedo" : miTurno ? "nopuedo" : ""}" data-t="${tipo}" data-l="${l}" data-i="${i}" style="width:${w}px;height:${h}px;--n1:${NIVEL[c.l][0]};--n2:${NIVEL[c.l][1]};--bh:${bh}px;--cs:${cs}px" aria-label="Taller de ${NOM[c.b]}, nivel ${c.l + 1}${c.pt ? ", " + c.pt + " puntos" : ""}">
              <svg class="esc" viewBox="0 0 60 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ESCENA[c.l](COL[c.b], OSC[c.b], (c.id >> 1) % 2)}</svg>
              <span class="cab"><span class="p">${c.pt || ""}</span><span class="gm">${gemaSVG(c.b)}</span></span>
              <span class="cost">${costes(c)}</span></button>`;
          };
          const vip = e.nobles.map((rq, i) => `<div class="mg-v" role="img" aria-label="Cliente VIP: 3 puntos si tienes ${rq.map((n, k) => (n ? n + " de " + NOM[k] : "")).filter(Boolean).join(", ")}"><span class="av"><svg viewBox="0 0 24 24" aria-hidden="true">${EMBLEMA[i % EMBLEMA.length]}</svg></span><span class="tr">3</span>${rq.map((n, k) => (n ? `<span class="r" style="background:${COL[k]};color:${TXT(k)}">${n}</span>` : "")).join("")}</div>`).join("");
          const filas = [2, 1, 0].map((l) => `<div class="mg-fila"><div class="mg-mazo l${l} ${e.mazos[l].length ? "" : "vacio"}" style="width:${dw}px;height:${ch}px;--n1:${NIVEL[l][0]};--n2:${NIVEL[l][1]}" role="img" aria-label="Mazo de nivel ${l + 1}: quedan ${e.mazos[l].length}"><b aria-hidden="true">${"I".repeat(l + 1)}</b><small aria-hidden="true">${e.mazos[l].length}</small></div>${e.mesa[l].map((c, i) => tarjeta(c, l, i, "c", cw, ch)).join("")}</div>`).join("");
          const cuantosSel = (k) => sel.filter((x) => x === k).length;
          const banco = `<div class="mg-banco">${[0, 1, 2, 3, 4].map((k) => `<button class="mg-g ${cuantosSel(k) ? "sel" : ""}" data-g="${k}" aria-label="${NOM[k]}">${cuantosSel(k) ? `<span class="mas">+${cuantosSel(k)}</span>` : ""}${chip(k)}<small>${e.banco[k]}</small></button>`).join("")}
            <div class="mg-g" style="cursor:default" aria-label="Oro comodín">${chip(5)}<small>${e.com}</small></div></div>`;
          const mini = (p) => `${p.gem.map((n, k) => (n ? `<span class="mini">${chip(k)}<u>${n}</u></span>` : "")).join("")}${p.com ? `<span class="mini">${chip(5)}<u>${p.com}</u></span>` : ""}${p.bonos.map((n, k) => (n ? `<span class="mini"><u style="background:${COL[k]};color:${TXT(k)}">${n}</u></span>` : "")).join("")}`;
          const rivales = e.pj.map((p, s) => (s === yo ? "" : `<div class="mg-riv"><b>${api.esc(api.nombre(s))}</b> ⭐${p.pts} ${mini(p)}${p.res.length ? `<span>📌${p.res.length}</span>` : ""}</div>`)).join("");
          const valido = validar(e, sel);
          const mias = `<div class="mg-mias">${[0, 1, 2, 3, 4].map((k) => `<div class="mg-mi ${P.gem[k] ? "" : "cero"}">${chip(k)}<span class="n">${P.gem[k]}</span>${P.bonos[k] ? `<span class="d" style="background:${COL[k]};color:${TXT(k)}" title="Descuento permanente">−${P.bonos[k]}</span>` : ""}</div>`).join("")}
            <div class="mg-mi ${P.com ? "" : "cero"}">${chip(5)}<span class="n">${P.com}</span></div></div>`;
          const aviso = sel.length ? (valido === true ? `Coger: ${sel.map((k) => NOM[k]).join(", ")}` : valido) : e.ultima ? "¡Última ronda! Alguien ha llegado a 15" : "";
          const mio = `<div class="mg-yo"><div class="cab">${aviso ? `<span class="mg-info" role="status">${aviso}</span>` : `<span>Tus gemas (${total(P)}/${MAXG}) y descuentos</span>`}<span class="pt">⭐ ${P.pts} pts</span></div>${mias}
            ${P.res.length ? `<div class="mg-res">${P.res.map((c, i) => tarjeta(c, 0, i, "cr", Math.floor((W - 30) / 3), 44, true)).join("")}</div>` : ""}</div>`;
          el.innerHTML = `<div class="mg">${DEFS}<div class="mg-vip">${vip}</div>${filas}${banco}
            ${mio}<div class="mg-pie">${
              sel.length && miTurno ? `<div class="mg-acc"><button class="btn crece" id="mg-no">Cancelar</button><button class="btn tomate crece" id="mg-si" ${valido === true ? "" : "disabled"}>Coger</button></div>`
              : miTurno && total(P) >= MAXG ? `<div class="mg-acc"><button class="btn mostaza crece" id="mg-pasa">Tienes 10: pasar turno</button></div>`
              : `<div class="mg-rivs">${rivales}</div>`}${e.final ? "" : `<button class="btn mini" id="mg-rinde">${Iconos.ui("flag", "ic-s")} Rendirse</button>`}</div></div>`;
          const rinde = el.querySelector("#mg-rinde");
          if (rinde) rinde.onclick = () => App.rendirse && App.rendirse();
          // mide lo que ocupa todo menos las cartas y, si no cuadra, vuelve a pintar con la medida real (como mucho 2 veces seguidas)
          const otros = Math.ceil(el.querySelector(".mg").getBoundingClientRect().height) - 3 * ch;
          const ideal = Math.max(66, Math.min(Math.round(cw * 1.4), Math.floor((window.innerHeight - top - pie - otros) / 3)));
          if (ideal !== ch && ajuste.n < 2) { ajuste.otros = otros; ajuste.n++; return api.refrescar(); }
          ajuste.n = 0;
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
            const detalle = `<p style="margin:0">${COL.map((col, k) => (c.c[k] ? `<span style="display:inline-flex;align-items:center;gap:2px;margin-right:6px"><i style="width:16px;height:16px;border-radius:50%;background:${col};box-shadow:inset 0 0 0 1.5px ${OSC[k]};display:inline-block"></i>${c.c[k]}</span>` : "")).join("")}</p>`;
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
        return s.length === 1 ? "Elige 2 más, o repite para 2 iguales" : "Elige un color más (3 distintos)";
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
