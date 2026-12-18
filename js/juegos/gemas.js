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

  /* Ilustraciones de cabecera (100×64). Nivel I: minas; II: talleres y caravanas; III: palacios. g = color de la gema de la carta */
  const ESCENA = {
    mina: (g, o) => `<rect width="100" height="64" fill="#bcdde3"/><circle cx="82" cy="12" r="6" fill="#fff6cf"/><path d="M-4,50 L20,14 L36,32 L56,6 L84,38 L104,24 V64 H-4Z" fill="#8c9b8e"/><path d="M56,6 L63,15 L58,14 L54,18 L50,13Z M20,14 L25,21 L20,20 L16,22Z" fill="#f4f1ea"/><path d="M-4,54 Q26,42 56,52 T104,46 V64 H-4Z" fill="#6c9757"/><path d="M-4,60 Q30,54 60,60 T104,58 V64 H-4Z" fill="#557d44"/><path d="M33,56 V43 Q43,31 53,43 V56Z" fill="#20160f"/><path d="M31,57 V42 Q43,27 55,42 V57" fill="none" stroke="#8a5a2e" stroke-width="3.2" stroke-linejoin="round"/><path d="M38,56 L34,64 M48,56 L52,64" stroke="#6b4a32" stroke-width="1.4"/><g stroke="${o}" stroke-width="1.2" stroke-linejoin="round"><polygon points="62,58 66,46 70,58" fill="${g}"/><polygon points="68,59 73,50 76,59" fill="${g}" opacity=".85"/><polygon points="20,60 24,51 27,60" fill="${g}"/><polygon points="58,60 61,53 64,60" fill="${g}" opacity=".75"/></g><path d="M64,50 l1.5,-3" stroke="#fff" stroke-width="1.3" opacity=".8"/>`,
    taller: (g, o) => `<rect width="100" height="64" fill="#f6dcad"/><circle cx="18" cy="14" r="7" fill="#fff3c2"/><path d="M-4,50 Q30,42 60,48 T104,44 V64 H-4Z" fill="#e0b273"/><rect x="18" y="26" width="64" height="26" fill="#a26b3a"/><rect x="22" y="30" width="56" height="18" fill="#6e4424"/><path d="M14,18 H86 L82,28 H18Z" fill="#faf6f0"/><path d="M14,18 h9 l-1,10 h-5Z M32,18 h9 l-0.5,10 h-8Z M50,18 h9 v10 h-8.6Z M68,18 h9 l1,10 h-9Z" fill="#b4502a"/><path d="M18,28 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0" fill="#faf6f0"/><rect x="20" y="44" width="60" height="5" fill="#c8955a"/><g stroke="${o}" stroke-width="1"><polygon points="30,44 33,38 36,44" fill="${g}"/><polygon points="46,44 49,36 52,44" fill="${g}"/><polygon points="62,44 65,39 68,44" fill="${g}"/></g><rect x="40" y="37" width="6" height="7" rx="1" fill="#e6c98f"/><rect x="54" y="38" width="5" height="6" rx="1" fill="#e6c98f"/><rect x="16" y="26" width="3" height="28" fill="#5a3520"/><rect x="81" y="26" width="3" height="28" fill="#5a3520"/>`,
    caravana: (g, o) => `<rect width="100" height="64" fill="#f8d9a6"/><circle cx="78" cy="14" r="7" fill="#fff0b8"/><path d="M-4,44 Q24,34 50,42 T104,38 V64 H-4Z" fill="#e9bc7c"/><path d="M-4,54 Q34,46 70,54 T104,52 V64 H-4Z" fill="#d79f5c"/><path d="M40,46 V30 Q55,18 70,30 V46Z" fill="#f4ead6" stroke="#9c7f5c" stroke-width="1"/><path d="M45,30 V46 M55,24 V46 M65,30 V46" stroke="#d8cbb8" stroke-width="1"/><rect x="36" y="44" width="38" height="5" fill="#8a5a2e"/><circle cx="44" cy="52" r="5" fill="none" stroke="#4a2b18" stroke-width="2"/><circle cx="66" cy="52" r="5" fill="none" stroke="#4a2b18" stroke-width="2"/><path d="M44,47 v10 M39,52 h10 M66,47 v10 M61,52 h10" stroke="#4a2b18" stroke-width=".8"/><path d="M18,42 q2,-7 8,-7 h4 q3,-5 6,-3 l-1,4 q-1,3 -4,4 v8 h-2 v-6 h-7 v6 h-2Z" fill="#6b4226"/><path d="M36,47 L31,40" stroke="#4a2b18" stroke-width="1"/><rect x="76" y="36" width="4" height="12" rx="2" fill="#2e6f40"/><circle cx="78" cy="33" r="2.5" fill="#c68a5a"/><polygon points="49,44 52,38 55,44" fill="${g}" stroke="${o}" stroke-width="1"/>`,
    palacio: (g, o) => `<rect width="100" height="64" fill="#cfe3ef"/><circle cx="16" cy="12" r="5" fill="#fffbe6"/><path d="M-4,50 H104 V64 H-4Z" fill="#6f9a5a"/><path d="M44,64 L48,50 H52 L56,64Z" fill="#e8dcc0"/><rect x="8" y="28" width="84" height="22" fill="#e8dcc4"/><rect x="34" y="20" width="32" height="30" fill="#efe5d1"/><path d="M6,28 L14,20 H34 V28Z M66,28 V20 H86 L94,28Z" fill="#5d6f80"/><path d="M32,20 L50,10 L68,20Z" fill="#5d6f80"/><path d="M42,10 Q50,-2 58,10Z" fill="#7d8f9d"/><rect x="49" y="0" width="2" height="5" fill="${o}"/><circle cx="50" cy="0" r="2" fill="${g}" stroke="${o}" stroke-width=".8"/><rect x="4" y="22" width="8" height="28" fill="#dcceb2"/><path d="M3,22 L8,12 L13,22Z" fill="#5d6f80"/><rect x="88" y="22" width="8" height="28" fill="#dcceb2"/><path d="M87,22 L92,12 L97,22Z" fill="#5d6f80"/><g fill="#4f6577">${[12, 18, 24, 72, 78, 84].map((x) => `<rect x="${x}" y="32" width="3" height="5" rx="1"/><rect x="${x}" y="41" width="3" height="5" rx="1"/>`).join("")}${[38, 44, 53, 59].map((x) => `<rect x="${x}" y="25" width="3" height="6" rx="1.5"/><rect x="${x}" y="35" width="3" height="6" rx="1.5"/>`).join("")}</g><path d="M46,50 V43 Q50,38 54,43 V50Z" fill="#6b4a32"/><g fill="#3f7a4a">${[2, 14, 26, 70, 82, 94].map((x) => `<circle cx="${x}" cy="52" r="3.5"/>`).join("")}</g>`,
  };
  const escena = (c) => (c.l === 0 ? ESCENA.mina : c.l === 1 ? (c.id % 2 ? ESCENA.caravana : ESCENA.taller) : ESCENA.palacio)(COL[c.b], OSC[c.b]);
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
.mg-vip{display:flex;gap:6px;justify-content:center}
.mg-v{display:flex;gap:3px;align-items:center;padding:3px 7px 3px 4px;border-radius:9px;font-weight:800;font-size:.85rem;color:var(--tinta);
  background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.5),transparent 40%),radial-gradient(circle at 80% 80%,rgba(140,110,70,.18),transparent 45%),linear-gradient(160deg,#f5ead2,#e2d0a8);
  box-shadow:inset 0 0 0 1.5px #b8902f,inset 0 0 0 3px #f8efd9,inset 0 0 0 4px #c9a24a,0 3px 0 #9c7f5c,0 5px 6px rgba(42,29,21,.2)}
.mg-v .av{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 35%,#fffaf0,#ead9b4);box-shadow:inset 0 0 0 1.5px #b8902f}
.mg-v .av svg{width:21px;height:21px}
.mg-v .tr{font-family:var(--titulo);font-weight:800;color:#6e4a0e;margin:0 2px}
.mg-v .r{min-width:18px;height:19px;border-radius:4px;font-size:.78rem;display:inline-flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.mg-fila{display:flex;gap:5px;align-items:stretch}
.mg-mazo{flex:none;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative;
  background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.18),transparent 60%),linear-gradient(160deg,var(--n1),var(--n2));
  box-shadow:inset 0 0 0 3px rgba(0,0,0,.18),inset 0 0 0 4.5px #d9b65a,inset 0 0 0 6px rgba(0,0,0,.18),2px 2px 0 #faf6f0,3px 3px 0 #b89f82,4px 5px 0 rgba(42,29,21,.3)}
.mg-mazo b{font-family:var(--titulo);font-size:1.45rem;line-height:1;color:#f8e3a0;letter-spacing:.02em;text-shadow:0 1px 0 rgba(0,0,0,.5)}
.mg-mazo small{font-size:.7rem;font-weight:800;color:#fff;background:rgba(0,0,0,.4);border-radius:8px;padding:0 6px}
.mg-mazo.vacio{opacity:.4}
.mg-c{border:0;padding:3px;border-radius:9px;background:var(--marfil);display:flex;flex-direction:column;overflow:hidden;position:relative;cursor:pointer;font:inherit;color:var(--tinta);flex:none;
  box-shadow:inset 0 0 0 1px var(--marco),0 3px 0 #b89f82,0 6px 8px rgba(42,29,21,.18);transition:transform .15s}
.mg-c .cab{flex:none;height:22px;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center;padding:0 3px 0 6px;
  background:linear-gradient(180deg,var(--n1),var(--n2));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -1.5px 0 rgba(0,0,0,.25)}
.mg-c .cab .p{font-family:var(--titulo);font-weight:800;font-size:1.2rem;line-height:1;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.5)}
.mg-c .cab .gm svg{width:19px;height:19px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}
.mg-c .art{flex:1;min-height:0;position:relative;border-radius:0 0 6px 6px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.mg-c .art svg{width:100%;height:100%;display:block}
.mg-c .cost{position:absolute;left:4px;bottom:4px;top:3px;display:flex;flex-direction:column-reverse;flex-wrap:wrap;align-content:flex-start;gap:2px}
.mg-c .cost b{width:18px;height:18px;border-radius:50%;font-size:.75rem;font-style:normal;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,.55)}
.mg-c.vacio{background:rgba(250,246,240,.25);box-shadow:inset 0 0 0 2px rgba(90,53,32,.25);pointer-events:none}
.mg-c.puedo{box-shadow:inset 0 0 0 1px var(--marco),0 0 0 3px #f2c94c,0 0 12px 2px rgba(242,201,76,.85),0 3px 0 #b89f82;transform:translateY(-2px)}
.mg-chip{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;flex:none;position:relative;
  background:repeating-conic-gradient(from 11deg,var(--c) 0 26deg,var(--s) 26deg 36deg);
  box-shadow:0 1.5px 0 var(--o),0 3px 0 var(--o),0 4.5px 0 color-mix(in srgb,var(--o) 80%,#000),0 6px 4px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(0,0,0,.25)}
.mg-chip::before{content:"";position:absolute;inset:15%;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--c) 65%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 70%,var(--o)));
  box-shadow:inset 0 0 0 1.5px var(--o),0 0 0 1.5px rgba(255,255,255,.35)}
.mg-chip::after{content:"";position:absolute;inset:22%;border-radius:50%;border:1px dashed var(--s);opacity:.7}
.mg-chip svg{position:relative;z-index:1;width:52%;height:52%;filter:drop-shadow(0 1px 1px rgba(0,0,0,.45))}
.mg-banco{display:flex;gap:2px;justify-content:space-between;border-radius:14px;padding:8px 6px 4px;border:4px solid #6b4226;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 3px,transparent 3px 9px,rgba(0,0,0,.06) 9px 10px,transparent 10px 16px),linear-gradient(180deg,#4d2e19,#5e3a21 40%,#6a4326);
  box-shadow:inset 0 5px 9px rgba(0,0,0,.6),inset 0 -1px 0 rgba(255,214,160,.2),0 0 0 1px #3a2213,0 4px 0 1px #3a2213,0 7px 10px rgba(42,29,21,.3)}
.mg-g{flex:1;border:0;border-radius:12px;padding:2px 0;font:inherit;display:flex;flex-direction:column;align-items:center;gap:5px;background:transparent;cursor:pointer;min-width:0;position:relative}
.mg-g .mg-chip{width:40px;height:40px}
.mg-g small{font-size:.8rem;font-weight:800;color:#f6ead6;line-height:1}
.mg-g .mas{position:absolute;top:-6px;right:0;z-index:2;background:var(--terracota);color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;padding:0 6px;box-shadow:0 2px 0 var(--terracota-o)}
.mg-g.sel .mg-chip{transform:translateY(-5px);box-shadow:0 0 0 3px #f2c94c,0 1.5px 0 var(--o),0 3px 0 var(--o),0 9px 6px rgba(0,0,0,.45)}
.mg-yo{background:var(--marfil);border-radius:14px;padding:5px 7px 7px;display:flex;flex-direction:column;gap:4px;box-shadow:inset 0 0 0 4px var(--marfil),inset 0 0 0 5.5px var(--marco),0 4px 0 #b89f82}
.mg-yo .cab{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:.85rem;padding:0 3px}
.mg-yo .cab .pt{background:var(--carbon);color:#fff;border-radius:999px;padding:1px 10px;font-size:.82rem}
.mg-mias{display:flex;gap:4px;justify-content:space-between}
.mg-mi{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;position:relative;padding:5px 0 3px;border-radius:9px;background:linear-gradient(180deg,#eadbc0,#f3e8d4);box-shadow:inset 0 2px 3px rgba(90,53,32,.25)}
.mg-mi .mg-chip{width:30px;height:30px}
.mg-mi .n{position:absolute;top:-4px;right:-1px;background:var(--carbon);color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;min-width:18px;text-align:center;padding:0 4px}
.mg-mi .d{font-size:.62rem;font-weight:800;border-radius:6px;padding:0 4px;margin-top:3px;line-height:1.35}
.mg-mi.cero .mg-chip{opacity:.75;filter:grayscale(.25)}
.mg-res{display:flex;gap:6px}
.mg-riv{font-size:.72rem;font-weight:800;color:var(--carbon);display:flex;gap:5px;align-items:center;flex-wrap:wrap;background:var(--marfil);border-radius:10px;padding:2px 8px;box-shadow:inset 0 0 0 1px var(--marco)}
.mg-riv .mini{display:inline-flex;align-items:center;gap:1px}
.mg-riv .mini .mg-chip{width:15px;height:15px;box-shadow:0 1px 0 var(--o)}
.mg-riv .mini .mg-chip::after{display:none}
.mg-riv .mini u{text-decoration:none;font-size:.7rem;border-radius:4px;padding:0 4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.mg-acc{display:flex;gap:8px}
.mg-acc .btn{min-height:40px;margin:0;font-size:.95rem}
.mg-info{font-weight:800;color:var(--tinta);text-align:center;font-size:.82rem;min-height:1.1em}
.mg-info:empty{display:none}
.mg-pie{display:flex;justify-content:center;margin-top:2px}
.mg-pie .btn.mini{min-height:36px;margin:0;padding:5px 16px}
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
      let sel = [], ajuste = { h: 0, px: 0 };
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
          const resta = 40 + 62 + 112 + 30 * (e.np - 1) + (P.res.length ? 60 : 0) + 150;
          const top = el.getBoundingClientRect().top;
          if (ajuste.h !== window.innerHeight) ajuste = { h: window.innerHeight, px: 0 };
          const ch = Math.max(62, Math.min(Math.round(cw * 1.32), Math.floor((window.innerHeight - top - resta) / 3) - 5 - ajuste.px));
          const costes = (c) => c.c.map((n, k) => (n ? cosa(k, n) : "")).join("");
          const tarjeta = (c, l, i, tipo, w, h) => {
            if (!c) return `<div class="mg-c vacio" style="width:${w}px;height:${h}px"></div>`;
            const pg = pago(P, c), ok = miTurno && pg;
            return `<button class="mg-c ${ok ? "puedo" : miTurno ? "nopuedo" : ""}" data-t="${tipo}" data-l="${l}" data-i="${i}" style="width:${w}px;height:${h}px;--n1:${NIVEL[c.l][0]};--n2:${NIVEL[c.l][1]}" aria-label="Taller de ${NOM[c.b]}, nivel ${c.l + 1}${c.pt ? ", " + c.pt + " puntos" : ""}">
              <span class="cab"><span class="p">${c.pt || ""}</span><span class="gm">${gemaSVG(c.b)}</span></span>
              <span class="art"><svg viewBox="0 0 100 64" preserveAspectRatio="xMidYMid slice">${escena(c)}</svg><span class="cost">${costes(c)}</span></span></button>`;
          };
          const vip = e.nobles.map((rq, i) => `<div class="mg-v" role="img" aria-label="Cliente VIP: 3 puntos si tienes ${rq.map((n, k) => (n ? n + " de " + NOM[k] : "")).filter(Boolean).join(", ")}"><span class="av"><svg viewBox="0 0 24 24" aria-hidden="true">${EMBLEMA[(rq.indexOf(Math.max(...rq)) + i) % EMBLEMA.length]}</svg></span><span class="tr">3</span>${rq.map((n, k) => (n ? `<span class="r" style="background:${COL[k]};color:${TXT(k)}">${n}</span>` : "")).join("")}</div>`).join("");
          const filas = [2, 1, 0].map((l) => `<div class="mg-fila"><div class="mg-mazo l${l} ${e.mazos[l].length ? "" : "vacio"}" style="width:${dw}px;height:${ch}px;--n1:${NIVEL[l][0]};--n2:${NIVEL[l][1]}" role="img" aria-label="Mazo de nivel ${l + 1}: quedan ${e.mazos[l].length}"><b aria-hidden="true">${"I".repeat(l + 1)}</b><small aria-hidden="true">${e.mazos[l].length}</small></div>${e.mesa[l].map((c, i) => tarjeta(c, l, i, "c", cw, ch)).join("")}</div>`).join("");
          const cuantosSel = (k) => sel.filter((x) => x === k).length;
          const banco = `<div class="mg-banco">${[0, 1, 2, 3, 4].map((k) => `<button class="mg-g ${cuantosSel(k) ? "sel" : ""}" data-g="${k}" aria-label="${NOM[k]}">${cuantosSel(k) ? `<span class="mas">+${cuantosSel(k)}</span>` : ""}${chip(k)}<small>${e.banco[k]}</small></button>`).join("")}
            <div class="mg-g" style="cursor:default" aria-label="Oro comodín">${chip(5)}<small>${e.com}</small></div></div>`;
          const mini = (p) => `${p.gem.map((n, k) => (n ? `<span class="mini">${chip(k)}<u>${n}</u></span>` : "")).join("")}${p.com ? `<span class="mini">${chip(5)}<u>${p.com}</u></span>` : ""}${p.bonos.map((n, k) => (n ? `<span class="mini"><u style="background:${COL[k]};color:${TXT(k)}">${n}</u></span>` : "")).join("")}`;
          const rivales = e.pj.map((p, s) => (s === yo ? "" : `<div class="mg-riv"><b>${api.esc(api.nombre(s))}</b> ⭐${p.pts} ${mini(p)}${p.res.length ? `<span>📌${p.res.length}</span>` : ""}</div>`)).join("");
          const valido = validar(e, sel);
          const mias = `<div class="mg-mias">${[0, 1, 2, 3, 4].map((k) => `<div class="mg-mi ${P.gem[k] ? "" : "cero"}">${chip(k)}<span class="n">${P.gem[k]}</span>${P.bonos[k] ? `<span class="d" style="background:${COL[k]};color:${TXT(k)}">−${P.bonos[k]} desc.</span>` : `<span class="d" style="opacity:0">·</span>`}</div>`).join("")}
            <div class="mg-mi ${P.com ? "" : "cero"}">${chip(5)}<span class="n">${P.com}</span><span class="d" style="opacity:0">·</span></div></div>`;
          const mio = `<div class="mg-yo"><div class="cab"><span>Tus gemas (${total(P)}/${MAXG}) y descuentos</span><span class="pt">⭐ ${P.pts} pts</span></div>${mias}
            ${P.res.length ? `<div class="mg-res">${P.res.map((c, i) => tarjeta(c, 0, i, "cr", Math.min(cw, 62), 56)).join("")}</div>` : ""}</div>`;
          el.innerHTML = `<div class="mg"><div class="mg-vip">${vip}</div>${filas}${banco}
            <div class="mg-info">${sel.length ? (valido === true ? `Coger: ${sel.map((k) => NOM[k]).join(", ")}` : valido) : e.ultima ? "¡Última ronda! Alguien ha llegado a 15" : ""}</div>
            ${miTurno && total(P) >= MAXG && !sel.length ? `<div class="mg-acc"><button class="btn mostaza crece" id="mg-pasa">Tienes 10 gemas: pasar turno</button></div>` : ""}
            ${sel.length && miTurno ? `<div class="mg-acc"><button class="btn crece" id="mg-no">Cancelar</button><button class="btn tomate crece" id="mg-si" ${valido === true ? "" : "disabled"}>Coger gemas</button></div>` : ""}
            ${mio}${rivales}
            ${e.final ? "" : `<div class="mg-pie"><button class="btn mini" id="mg-rinde">${Iconos.ui("flag", "ic-s")} Rendirse</button></div>`}</div>`;
          const rinde = el.querySelector("#mg-rinde");
          if (rinde) rinde.onclick = () => App.rendirse && App.rendirse();
          // si aun así no cabe (móviles bajitos, letra grande…), achica las cartas y vuelve a pintar
          const sobra = document.documentElement.scrollHeight - window.innerHeight;
          if (sobra > 0 && ch > 62 && ajuste.px < 60) { ajuste.px += Math.ceil(sobra / 3) + 1; return api.refrescar(); }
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
