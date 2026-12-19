/* ============================================================
   Pagoda — solitario de fichas apiladas (de la familia del
   "mahjong solitario"). Quita las fichas de dos en dos, siempre
   parejas iguales y libres. Diseño y dibujos propios. Un jugador.
   La colocación siempre tiene solución al empezar.
   ============================================================ */
(function () {
  "use strict";
  // Dibujos propios (SVG 40×50): redondas, cañas, letras, naturaleza y algunos extras
  const AZ = "#1d4ea8", VE = "#1f8f5b", RO = "#d6293f", DO = "#c98f00";
  const anillo = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${Math.max(1.8, r * 0.38)}" fill="${c === RO ? AZ : RO}"/>`;
  const PUNTOS = { 1: [[20, 25]], 2: [[20, 14], [20, 36]], 3: [[11, 11], [20, 25], [29, 39]], 4: [[12, 14], [28, 14], [12, 36], [28, 36]], 5: [[12, 12], [28, 12], [20, 25], [12, 38], [28, 38]] };
  const caña = (x, y) => `<rect x="${x - 3}" y="${y - 9}" width="6" height="18" rx="3" fill="${VE}"/><rect x="${x - 3}" y="${y - 1}" width="6" height="2.4" fill="#0b5d36"/><rect x="${x - 1.2}" y="${y - 6}" width="2.4" height="4" rx="1" fill="${RO}"/>`;
  const cañas = (n) => { const a = Math.ceil(n / 2), b = n - a; let o = ""; for (let i = 0; i < a; i++) o += caña(a === 1 ? 20 : 8 + (24 * i) / (a - 1), 14); for (let i = 0; i < b; i++) o += caña(b === 1 ? 20 : 8 + (24 * i) / (b - 1), 36); return o; };
    const rayos = Array.from({ length: 8 }, (_, k) => { const an = (Math.PI * k) / 4; return `<line x1="${(20 + 11 * Math.cos(an)).toFixed(1)}" y1="${(25 + 11 * Math.sin(an)).toFixed(1)}" x2="${(20 + 16 * Math.cos(an)).toFixed(1)}" y2="${(25 + 16 * Math.sin(an)).toFixed(1)}" stroke="#e07a00" stroke-width="3" stroke-linecap="round"/>`; }).join("");
    // Vientos: letra grabada con una ráfaga de viento debajo
  const letra = (l, c) => `<text x="20" y="29" text-anchor="middle" font-size="25" font-weight="800" font-family="Georgia,serif" fill="${c}">${l}</text><path d="M7 37 C12 34 16 40 21 37 S29 34 33 37" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M10 42.5 C14 40 18 44.5 22 42.5 C25 41 27 41.5 28.5 43" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><circle cx="33.5" cy="37" r="1.7" fill="none" stroke="${c}" stroke-width="1.4"/><rect x="4" y="4" width="32" height="42" rx="4" fill="none" stroke="${c}" stroke-width="1" opacity=".35"/>`;
  // Dragones: cuerpo en S con escamas, cabeza, cuerno y bigotes
  const dragon = (c, o) => {
    const cuerpo = "M8 45 C1 38 8 30 17 30 C26 30 31 25 26 16";
    const puas = [[4.2, 40, -120], [5.8, 33.5, -75], [11, 30.2, -40], [17, 28.6, -90], [23, 28.2, -80], [28.6, 24.6, -50], [29.6, 19, -20]]
      .map(([x, y, an]) => `<path d="M-2.4 2 L0 -6.5 L2.4 2Z" fill="${o}" transform="translate(${x} ${y}) rotate(${an + 90})"/>`).join("");
    const garra = (x, y, an) => `<g transform="translate(${x} ${y}) rotate(${an})" stroke="${o}" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M0 0 L0 5 M0 5 L-2 7.5 M0 5 L0 8 M0 5 L2 7.5"/></g>`;
    return `${puas}<path d="${cuerpo}" fill="none" stroke="${o}" stroke-width="8" stroke-linecap="round"/><path d="${cuerpo}" fill="none" stroke="${c}" stroke-width="5.6" stroke-linecap="round"/><path d="${cuerpo}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-dasharray="2 2.2"/>${garra(12, 32, 10)}${garra(24, 30, -20)}<path d="M7 45 L2 48.5 L4 43.5Z" fill="${o}"/><path d="M21 12 C22 7 29 5.5 34 8 L37 9.2 L33.5 11 L37 13 C33 15.5 26 17 22.5 15.5Z" fill="${c}" stroke="${o}" stroke-width="1.3" stroke-linejoin="round"/><path d="M23 9 C20 5 19 3 17 2.5 M25.5 7.5 C25 4 26 2.5 27.5 1.5" stroke="${o}" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="28" cy="9.6" r="1.5" fill="#fff"/><circle cx="28.3" cy="9.6" r=".7" fill="#111"/><path d="M36 13 C39 15 38 19 35.5 20 M35 9 C38 7.5 39.5 5 38.5 3" stroke="${o}" stroke-width=".9" fill="none" stroke-linecap="round"/><circle cx="9" cy="14" r="4" fill="#ffd34d" stroke="#c98f00" stroke-width="1.2"/><path d="M9 14 m-1.8 0 a1.8 1.8 0 1 1 1.8 1.8" stroke="#c98f00" stroke-width=".9" fill="none"/><path d="M5.5 11 C4 8 6 6.5 7.5 7.5 M12.5 11 C14 8 12 6.5 10.5 7.5" stroke="#e07a00" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  };
  // Flores botánicas: ciruelo en rama y crisantemo
  const ciruelo = `<path d="M6 46 C12 38 16 34 22 30 M16 35 C13 30 13 26 15 22" fill="none" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/>` + Array.from({ length: 5 }, (_, k) => { const an = (2 * Math.PI * k) / 5 - Math.PI / 2; return `<circle cx="${(26 + 6 * Math.cos(an)).toFixed(1)}" cy="${(17 + 6 * Math.sin(an)).toFixed(1)}" r="4.6" fill="#f7c6d4" stroke="#c74872" stroke-width="1.2"/>`; }).join("") + `<circle cx="26" cy="17" r="2.6" fill="#a3203f"/>` + [0, 1, 2, 3, 4, 5].map((k) => { const an = (Math.PI * k) / 3; return `<circle cx="${(26 + 3.8 * Math.cos(an)).toFixed(1)}" cy="${(17 + 3.8 * Math.sin(an)).toFixed(1)}" r=".8" fill="#e8b300"/>`; }).join("") + `<circle cx="14" cy="23" r="3" fill="#f7c6d4" stroke="#c74872" stroke-width="1"/>`;
  const crisantemo = Array.from({ length: 14 }, (_, k) => `<ellipse cx="20" cy="15.5" rx="2.4" ry="8" fill="${k % 2 ? "#f2a516" : "#f6c445"}" stroke="#b86e00" stroke-width=".8" transform="rotate(${(k * 360) / 14} 20 23)"/>`).join("") + `<circle cx="20" cy="23" r="4.4" fill="#b86e00"/><circle cx="20" cy="23" r="2" fill="#7a4100"/><path d="M20 32 C20 38 18 42 15 46" stroke="#2e6f40" stroke-width="2.2" fill="none"/><path d="M19 39 C23 36 27 37 29 39 C25 41 22 41 19 39Z" fill="#3f8f55"/>`;
  const CARAS = [
    ...[1, 2, 3, 4, 5].map((n) => () => PUNTOS[n].map(([x, y], k) => anillo(x, y, n === 1 ? 13 : 6.5, [AZ, VE, RO][(k + n) % 3])).join("")),
    ...[2, 3, 4, 5, 6].map((n) => () => cañas(n)),
    () => letra("N", "#1f6f3f"), () => letra("E", "#1d3f9a"), () => letra("S", "#a3342a"), () => letra("O", "#6b3fa0"),
    () => ciruelo,
    () => `<circle cx="20" cy="25" r="9" fill="#ffb21f" stroke="#e07a00" stroke-width="2"/>` + rayos,
    () => `<defs><mask id="pgLuna"><rect width="40" height="50" fill="#fff"/><circle cx="28" cy="21" r="12.5" fill="#000"/></mask></defs><circle cx="19" cy="26" r="15" fill="#f0b92a" stroke="#a87400" stroke-width="1.5" mask="url(#pgLuna)"/>`,
    () => crisantemo,
    () => `<path d="M20 7 C27 19 32 26 32 33 A12 12 0 0 1 8 33 C8 26 13 19 20 7Z" fill="#3b86ff" stroke="#1d4ea8" stroke-width="2"/><ellipse cx="15" cy="32" rx="2.6" ry="4.5" fill="#fff" opacity=".6"/>`,
    () => `<circle cx="20" cy="25" r="14" fill="#ffe28a" stroke="${DO}" stroke-width="3"/><rect x="15.5" y="20.5" width="9" height="9" fill="#fff8de" stroke="${DO}" stroke-width="2"/>`,
    () => dragon("#c8322b", "#6e1410"),
    () => dragon("#2f8f4e", "#124a24"),
    () => dragon("#2f5fae", "#132d5c"),
  ];
  const cara = (f) => `<svg viewBox="0 0 40 50" width="100%" height="100%" style="pointer-events:none">${CARAS[f]()}</svg>`;
  const NCARAS = 23;
  App.util.css("pagoda", `
.pg{position:relative;width:100%;border-width:9px;border-radius:18px;user-select:none;touch-action:manipulation;overflow:hidden}
.pg-t svg{filter:drop-shadow(0 .8px 0 rgba(255,255,255,.95)) drop-shadow(0 -.6px 0 rgba(60,35,10,.45))}
.pg-t{position:absolute;border-radius:7px;background:linear-gradient(150deg,#fffdf4,#efe3c2);display:flex;align-items:center;justify-content:center;font-weight:800;cursor:pointer;transition:filter .15s,transform .15s,opacity .25s}
.pg-t.bloq{filter:brightness(.5) saturate(.3) contrast(.85)}
.pg-t.lib{background:linear-gradient(150deg,#fffef9,#f6ecd2)}
.pg-t.sel{outline:3.5px solid #e7b53c;transform:translate(-2px,-3px)}
.pg-t.pista{animation:pgPista .5s ease-in-out infinite alternate}
@keyframes pgPista{to{outline:3px solid #ff4f6d;transform:translate(-2px,-3px)}}
.pg-barra{display:flex;gap:6px;margin-top:8px}
.pg-barra .btn{flex:1;min-height:40px;font-size:.84rem;padding:6px 8px}
.pg-info{text-align:center;font-weight:800;font-size:.8rem;color:var(--tinta);text-shadow:none;height:22px;line-height:22px;margin-top:6px}
.pg-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.pg-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.pg-info .pg-nv{color:var(--carbon)}
.pg-est{width:14px;height:14px;fill:#d9cbb4;stroke:#8a6a3a;stroke-width:1}
.pg-est.on{fill:#e7b53c;stroke:#8a5a00}
.pg-estrellas{display:flex;justify-content:center;gap:6px}
.pg-estrellas .pg-est{width:34px;height:34px}
.pg-velo .tarjeta{max-width:460px;padding:12px 12px;gap:8px}
.pg-total{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:.9rem}
.pg-total .pg-est{width:18px;height:18px}
.pg-leyenda{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:.72rem;font-weight:700;color:var(--carbon)}
.pg-leyenda span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:var(--pgc)}
.pg-rejilla{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}
.pg-k0{--pgc:#cfe3c4}.pg-k1{--pgc:#f3dc9e}.pg-k2{--pgc:#f1c3a4}.pg-k3{--pgc:#d9c7e6}.pg-k4{--pgc:#c4dde6}.pg-k5{--pgc:#efc7d3}.pg-k6{--pgc:#dcd5ae}.pg-k7{--pgc:#c9d2ee}.pg-k8{--pgc:#e9c49b}
.pg-pags{display:flex;gap:4px}
.pg-pags .chip{flex:1;min-width:0;padding:4px 2px;font-size:.74rem;min-height:32px}
.pg-n{position:relative;min-width:0;height:32px;border:0;border-radius:8px;background:var(--pgc);color:var(--carbon);font:800 .82rem/1 inherit;font-family:inherit;padding:2px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:1px;box-shadow:inset 0 0 0 1.5px rgba(90,60,30,.35),0 2px 0 rgba(90,60,30,.35);cursor:pointer}
.pg-n span{margin-top:5px}
.pg-n.ok span{margin-top:2px}
.pg-n i{display:flex;gap:0}
.pg-n i .pg-est{width:9px;height:9px;stroke-width:1.6}
.pg-n.act{outline:3px solid #8a3a1c;outline-offset:1px}
.pg-n:disabled{background:#e8dfd1;color:#6b5a48;cursor:default;box-shadow:inset 0 0 0 1.5px rgba(90,60,30,.2)}
.pg-n:disabled span{margin-top:3px}
.pg-cand{width:11px;height:11px;fill:#8a7660;stroke:#8a7660}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /* ---------- 500 niveles ----------
     Cada nivel es siempre el mismo (semilla = número de nivel). La forma se
     construye como un "mapa de alturas" simétrico: cuántas fichas apiladas hay
     en cada casilla. Luego las caras se reparten "desmontando" el montón al
     revés (generación inversa), así que todo nivel tiene solución. */
  // [desde, hasta, fichas mín, fichas máx, capas mín, capas máx, columnas, filas, nombre, dibujos distintos, candidatos]
  // Pasado el 100 ya no caben más fichas en la pantalla, así que la dificultad sube con
  // pilas más altas, menos dibujos distintos (más parejas repetidas = más trampas) y
  // eligiendo, entre varias formas posibles, la que empieza con menos fichas libres.
  const TRAMOS = [
    [1, 20, 48, 64, 2, 2, 6, 8, "abiertas", 23, 1],
    [21, 50, 72, 96, 3, 4, 6, 8, "intermedias", 23, 1],
    [51, 80, 104, 128, 4, 5, 6, 8, "torres", 23, 1],
    [81, 100, 136, 144, 5, 5, 8, 8, "clásicas", 23, 1],
    [101, 180, 136, 144, 5, 5, 8, 8, "clásicas II", 22, 2],
    [181, 260, 136, 144, 5, 6, 6, 8, "rascacielos", 21, 3],
    [261, 340, 140, 144, 5, 6, 8, 8, "murallas", 19, 5],
    [341, 420, 144, 144, 6, 6, 6, 8, "maestras", 17, 7],
    [421, 500, 144, 144, 6, 6, 8, 8, "leyenda", 15, 10],
  ];
  const NIVELES = 500, PAGINA = 100;
  // Formas (valor 0..1 = altura deseada; 0 = hueco). ax = distancia al centro en horizontal (0..1), y = vertical (-1..1)
  const FORMAS = [
    ["Pirámide", (ax, ay) => 1 - 0.85 * Math.max(ax, ay)],
    ["Rombo", (ax, ay) => (ax + ay <= 1.45 ? 1 - (ax + ay) / 1.6 : 0)],
    ["Cruz", (ax, ay) => (ax < 0.4 || ay < 0.34 ? 1 - 0.5 * Math.max(ax, ay) : 0.15)],
    ["Patio", (ax, ay) => { const m = Math.max(ax, ay); return m > 0.3 ? 1 - Math.abs(m - 0.72) * 1.4 : 0; }],
    ["Mariposa", (ax, ay) => (ax > 0.2 ? (1 - ay * 0.7) * (0.45 + 0.55 * ax) : ay < 0.5 ? 0.35 : 0)],
    ["Cuatro torres", (ax, ay) => Math.max(0.18, 1 - 1.5 * Math.hypot(ax - 0.62, ay - 0.6))],
    ["Olas", (ax, ay) => (0.3 + 0.7 * (0.5 + 0.5 * Math.cos(ay * Math.PI * 2))) * (1 - 0.3 * ax)],
    ["Tortuga", (ax, ay) => (ay < 0.8 ? 1 - 0.7 * Math.max(ax * 0.9, ay) : ax < 0.55 ? 0.3 : 0)],
    ["Puente", (ax, ay) => (ay < 0.3 || ax > 0.65 ? 1 - 0.35 * ay : ax < 0.3 ? 0.45 : 0)],
    ["Reloj de arena", (ax, ay) => (ax <= 0.3 + 0.75 * ay ? 1 - 0.45 * ay : 0)],
  ];

  function datosNivel(n) {
    const t = TRAMOS.find((x) => n <= x[1]), f = (n - t[0]) / (t[1] - t[0]);
    return {
      tramo: TRAMOS.indexOf(t), nombreTramo: t[8], cols: t[6], filas: t[7], dibujos: t[9], candidatos: t[10],
      fichas: 2 * Math.round((t[2] + f * (t[3] - t[2])) / 2),
      capas: Math.round(t[4] + f * (t[5] - t[4])),
      forma: (n * 7 + Math.floor(n / 10)) % FORMAS.length, f,
    };
  }

  /** Posiciones {x,y,z} del nivel n (cada ficha ocupa 2×2 unidades) */
  function formaNivel(n) {
    const d = datosNivel(n);
    let mejor = null, menos = Infinity;
    for (let c = 0; c < d.candidatos; c++) {
      const pos = formaCandidata(n, d, rng(n * 7919 + 17 + c * 1000003));
      const lib = libres(pos, pos.map((_, i) => i)).length;
      if (lib < menos) { menos = lib; mejor = pos; }
    }
    return mejor;
  }
  function formaCandidata(n, d, r) {
    const C = d.cols, R = d.filas, H = C / 2;
    const fv = FORMAS[d.forma][1];
    // columnas en parejas espejo: k = 0 (las del centro) .. H-1 (los bordes)
    const v = [];
    for (let k = 0; k < H; k++) for (let fi = 0; fi < R; fi++) {
      const ax = (k + 0.5) / H, ay = Math.abs((fi - (R - 1) / 2) / ((R - 1) / 2));
      let x = Math.max(0, fv(ax, ay));
      if (d.tramo === 0) {
        // niveles fáciles: calles vacías que parten las filas en trozos cortos (muchas fichas libres)
        if (k === 1 && (n <= 10 || fi % 2 === n % 2)) x = -1;
      } else if (d.tramo === 6 || d.tramo === 8) x = 0.35 + 0.65 * x; // murallas y leyenda: filas largas y llenas, casi todo bloqueado
      else if (d.tramo >= 2) x = 0.12 + 0.88 * x; // torres: sin huecos y con más bloqueo
      v.push({ k, fi, d: x, ruido: r() * 0.35 });
    }
    let capas = d.capas;
    const cabe = () => v.filter((c) => c.d > 0).length * 2 * capas >= d.fichas;
    // si la forma se queda corta, primero se rellenan sus huecos (no las calles) y, si aún falta, una capa más
    if (!cabe()) v.forEach((c) => { if (c.d === 0) c.d = 0.05; });
    while (!cabe()) capas++;
    v.forEach((c) => { if (c.d < 0) c.d = 0; });
    const unidades = [];
    v.forEach((c) => { if (c.d > 0) for (let z = 0; z < capas; z++) unidades.push({ c, z, pri: c.d * capas - z + c.ruido }); });
    unidades.sort((a, b) => b.pri - a.pri);
    const alto = new Map();
    let quedan = d.fichas;
    for (const u of unidades) {
      if (!quedan) break;
      if ((alto.get(u.c) || 0) !== u.z) continue;
      alto.set(u.c, u.z + 1); quedan -= 2;
    }
    const pos = [];
    alto.forEach((h, c) => { for (let z = 0; z < h; z++) { pos.push({ x: 2 * (H - 1 - c.k), y: 2 * c.fi, z }); pos.push({ x: 2 * (H + c.k), y: 2 * c.fi, z }); } });
    // recolocar para que empiece en 0,0
    const mx = Math.min(...pos.map((p) => p.x)), my = Math.min(...pos.map((p) => p.y));
    pos.forEach((p) => { p.x -= mx; p.y -= my; });
    pos.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
    return pos;
  }

  /** ¿está libre la ficha i dentro del conjunto vivo (índices en `vivas`)? */
  function libre(POS, vivas, i) {
    const p = POS[i];
    let izq = false, der = false;
    for (const j of vivas) {
      if (j === i) continue;
      const q = POS[j];
      if (q.z === p.z + 1 && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2) return false;
      if (q.z === p.z && Math.abs(q.y - p.y) < 2) { if (q.x === p.x - 2) izq = true; if (q.x === p.x + 2) der = true; }
    }
    return !(izq && der);
  }
  const libres = (POS, vivas) => vivas.filter((i) => libre(POS, vivas, i));

  /** Reparte las caras (lista de pares) de forma que siempre tenga solución: se "desmonta" al revés */
  function reparte(POS, vivas, pares, r) {
    for (let intento = 0; intento < 60; intento++) {
      const rest = vivas.slice(), cara = {}, ps = pares.slice();
      for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
      let ok = true;
      for (const f of ps) {
        const lib = libres(POS, rest);
        if (lib.length < 2) { ok = false; break; }
        const a = lib.splice(Math.floor(r() * lib.length), 1)[0], b = lib[Math.floor(r() * lib.length)];
        cara[a] = f; cara[b] = f;
        rest.splice(rest.indexOf(a), 1); rest.splice(rest.indexOf(b), 1);
      }
      if (ok) return cara;
    }
    return null;
  }

  /** Nivel completo: posiciones y caras (siempre igual para el mismo número) */
  function crearNivel(n) {
    const pos = formaNivel(n), r = rng(n * 104729 + 3);
    const nPares = pos.length / 2, pares = [];
    // caras distintas: primero una pareja de cada dibujo, luego se repiten (más repeticiones = más trampas)
    const orden = Array.from({ length: NCARAS }, (_, i) => i);
    for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
    const nd = Math.min(NCARAS, datosNivel(n).dibujos);
    for (let k = 0; k < nPares; k++) pares.push(orden[k % nd]);
    const cara = reparte(pos, pos.map((_, i) => i), pares, r);
    return { pos, cara };
  }

  const CLAVE = "jm_pagoda_niveles_v1";
  const leeProgreso = () => { const p = App.util.LS.get(CLAVE, null) || {}; return { hasta: Math.max(1, Math.min(NIVELES, p.hasta | 0 || 1)), estrellas: p.estrellas || {}, ultimo: p.ultimo | 0 || 0 }; };
  const guardaProgreso = (p) => App.util.LS.set(CLAVE, p);
  const estrellasDe = (ayudas) => (ayudas === 0 ? 3 : ayudas <= 2 ? 2 : 1);
  const ESTRELLA = (on) => `<svg viewBox="0 0 20 20" aria-hidden="true" class="pg-est${on ? " on" : ""}"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/></svg>`;
  const CANDADO = `<svg viewBox="0 0 20 20" aria-hidden="true" class="pg-cand"><rect x="4" y="9" width="12" height="9" rx="2"/><path d="M6.5 9V6.5a3.5 3.5 0 0 1 7 0V9" fill="none" stroke-width="2"/></svg>`;
  // para las pruebas automáticas
  App.pagodaNiveles = { NIVELES, datosNivel, formaNivel, crearNivel, libres, libre };

  App.registrar({
    id: "pagoda",
    solo: true,
    sinRival: true,
    jugadores: [1, 1],
    nombre: "Pagoda",
    icono: "\u25A4",
    color: "linear-gradient(140deg,#2f9e6e,#c98f00)",
    desc: "Solitario de fichas apiladas: 500 niveles.",
    reglas: [
      "Hay <b>500 niveles</b>: empiezan con montones bajos y abiertos (48 fichas) y van subiendo hasta torres altas y cerradas de 144 fichas, con menos dibujos distintos para que haya más trampas. Todos tienen solución.",
      "Tienes que quitar todas las fichas, <b>de dos en dos</b>. Solo puedes quitar parejas <b>iguales</b> (mismo dibujo y mismo color) y que estén <b>libres</b>.",
      "Una ficha está libre si <b>no tiene ninguna encima</b> y puede deslizarse hacia la izquierda o hacia la derecha (al menos uno de sus dos lados está vacío). Las fichas libres se ven claras y las atrapadas, oscuras.",
      "Toca una ficha libre y luego su pareja. Si te equivocas, toca otra.",
      "«Pista» te enseña una pareja posible. «Deshacer» recupera la última pareja. Si te quedas sin parejas, «Mezclar» recoloca las fichas que quedan (siempre con solución).",
      "Al despejar un nivel se abre el siguiente. Ganas <b>3 estrellas</b> sin pistas ni mezclas, 2 con una o dos ayudas y 1 con más. En «Niveles» puedes volver a jugar cualquiera que ya tengas abierto.",
    ],
    preparar() { return {}; },
    iniciar(ctx) {
      let prog = leeProgreso();
      let S = ctx.estado && ctx.estado.v === 2 && ctx.estado.nivel ? ctx.estado : null;
      let POS = [];
      const nuevoNivel = (n) => {
        n = Math.max(1, Math.min(prog.hasta, n));
        const nv = crearNivel(n);
        POS = nv.pos;
        S = { v: 2, nivel: n, cara: nv.cara, vivas: nv.pos.map((_, i) => i), movs: 0, mezclas: 0, pistas: 0, hecho: false };
        prog.ultimo = n; guardaProgreso(prog);
      };
      if (S) POS = formaNivel(S.nivel);
      else nuevoNivel(prog.ultimo || prog.hasta);
      let hist = [];
      let sel = null, pista = null, vivo = true, aviso = "", tp = null, panel = false, nuevaMarca = 0;
      const guarda = () => ctx.guardar(S);
      guarda();
      const parejas = () => {
        const lib = libres(POS, S.vivas), por = {};
        lib.forEach((i) => (por[S.cara[i]] = por[S.cara[i]] || []).push(i));
        const out = []; Object.values(por).forEach((l) => { for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) out.push([l[a], l[b]]); });
        return out;
      };
      const ir = (n) => { nuevoNivel(n); hist = []; sel = null; pista = null; aviso = ""; panel = false; nuevaMarca = 0; guarda(); pintar(); };

      let pagina = 0;
      function htmlPanel() {
        const d0 = pagina * PAGINA + 1, d1 = Math.min(NIVELES, d0 + PAGINA - 1);
        const celdas = Array.from({ length: d1 - d0 + 1 }, (_, k) => {
          const n = d0 + k, abierto = n <= prog.hasta, e = prog.estrellas[n] || 0, t = datosNivel(n).tramo;
          const etiqueta = `Nivel ${n}${abierto ? (e ? `, ${e} ${e === 1 ? "estrella" : "estrellas"}` : ", sin completar") : ", bloqueado"}`;
          return `<button class="pg-n pg-k${t}${n === S.nivel ? " act" : ""}${e ? " ok" : ""}" data-n="${n}" ${abierto ? "" : "disabled"} aria-label="${etiqueta}"${n === S.nivel ? ' aria-current="true"' : ""}><span>${n}</span>${abierto ? (e ? `<i>${[1, 2, 3].map((x) => ESTRELLA(x <= e)).join("")}</i>` : "") : CANDADO}</button>`;
        }).join("");
        const total = Object.values(prog.estrellas).reduce((a, b) => a + b, 0);
        const tramos = TRAMOS.map((t, i) => [t, i]).filter(([t]) => t[1] >= d0 && t[0] <= d1);
        const pags = Array.from({ length: Math.ceil(NIVELES / PAGINA) }, (_, i) => `<button class="chip" data-pag="${i}" aria-pressed="${i === pagina}">${i * PAGINA + 1}–${Math.min(NIVELES, (i + 1) * PAGINA)}</button>`).join("");
        return `<div class="velo pg-velo" role="dialog" aria-modal="true" aria-labelledby="pg-tit-niv"><div class="tarjeta col pg-panel">
          <div class="fila" style="justify-content:space-between;align-items:center;gap:8px"><h3 id="pg-tit-niv" style="margin:0">Niveles</h3><span class="pg-total" aria-label="${total} de ${NIVELES * 3} estrellas">${ESTRELLA(true)} ${total} / ${NIVELES * 3}</span></div>
          <div class="pg-pags" role="group" aria-label="Páginas de niveles">${pags}</div>
          <div class="pg-leyenda">${tramos.map(([t, i]) => `<span class="pg-k${i}">${t[0]}–${t[1]} ${t[8]}</span>`).join("")}</div>
          <div class="pg-rejilla">${celdas}</div>
          <div class="fila" style="gap:8px"><button class="btn crece" id="pg-rei" aria-label="Reiniciar el nivel ${S.nivel}">Reiniciar</button><button class="btn tomate crece" id="pg-cerrar">Cerrar</button></div>
        </div></div>`;
      }

      function pintar() {
        if (!vivo) return;
        const el = ctx.el, W = Math.max(280, el.clientWidth || 360);
        const top = el.getBoundingClientRect().top + window.scrollY;
        // tamaño según la forma del nivel (siempre la forma entera, para que no salte al ir quitando)
        const spanX = Math.max(...POS.map((p) => p.x)) + 2, spanY = Math.max(...POS.map((p) => p.y)) + 2, maxZ = Math.max(...POS.map((p) => p.z));
        const gz = (u) => Math.max(4, Math.round(2 * u * 0.15));
        let u = Math.min((W - 18 - 10) / (spanX + 0.15 * 2 * maxZ + 0.6), (window.innerHeight - top - 102 - 18 - 10) / (spanY * 1.45 + 0.3 * maxZ + 0.6));
        u = Math.max(8, Math.floor(u * 10) / 10);
        const medidas = (u) => { const th = Math.round(2.9 * u), g = gz(u); return { tw: Math.round(2 * u), th, uy: th / 2, grosor: g, ancho: spanX * u + maxZ * g, alto: Math.round((spanY * th) / 2 + maxZ * g + g + 12) }; };
        // ajuste fino: que el tablero, el texto y los botones quepan sin bajar
        while (u > 8) { const m = medidas(u); if (top + m.alto + 18 + 104 <= window.innerHeight && m.ancho + 28 <= W) break; u -= 0.2; }
        const { tw, th, uy, grosor, ancho, alto } = medidas(u);
        const lib = new Set(libres(POS, S.vivas));
        const orden = S.vivas.slice().sort((a, b) => POS[a].z - POS[b].z || POS[a].y - POS[b].y || POS[a].x - POS[b].x);
        const hay = parejas().length;
        const ganado = !S.vivas.length;
        const ox = Math.floor((W - 18 - ancho) / 2) + maxZ * grosor, oy = 6 + maxZ * grosor;
        const lados = Array.from({ length: grosor }, (_, k) => `${k + 1}px ${k + 1}px 0 ${["#f1c98e", "#ecbc7c", "#e5ae6b", "#dca05c", "#d2924e", "#c8853f", "#bb7a37"][Math.min(6, k)]}`).join(",") + `,${grosor + 2}px ${grosor + 4}px 7px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(150,100,40,.45),inset 0 3px 3px rgba(255,255,255,.9)`;
        const e = estrellasDe(S.mezclas + S.pistas);
        el.innerHTML = `<div class="pg marco-madera tapete" style="height:${alto + 18}px">${orden.map((i) => {
          const p = POS[i], l = lib.has(i);
          const x = ox + p.x * u - p.z * grosor, y = oy + p.y * uy - p.z * grosor;
          return `<div class="pg-t ${l ? "lib" : "bloq"} ${sel === i ? "sel" : ""} ${pista && pista.includes(i) ? "pista" : ""}" data-i="${i}" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px;padding:${Math.round(tw * 0.06)}px;box-shadow:${lados}">${cara(S.cara[i])}</div>`;
        }).join("")}</div>
        <div class="pg-info"><b class="pg-nv">Nivel ${S.nivel}</b> · ${aviso || (ganado ? "¡Despejado!" : hay ? `Quedan ${S.vivas.length / 2} parejas` : "Sin parejas: pulsa Mezclar")}</div>
        <div class="pg-barra"><button class="btn" id="pg-und" ${hist.length ? "" : "disabled"}>Deshacer</button><button class="btn mostaza" id="pg-pis" ${hay ? "" : "disabled"}>Pista</button><button class="btn ${hay ? "" : "tomate"}" id="pg-mez" ${S.vivas.length > 2 ? "" : "disabled"}>Mezclar</button><button class="btn" id="pg-niv" aria-haspopup="dialog">Niveles</button></div>
        ${ganado && !panel ? `<div class="pg-fin"><div class="tarjeta col" style="gap:8px"><h2 style="margin:0">¡Nivel ${S.nivel} despejado!</h2><div class="pg-estrellas" role="img" aria-label="${e} de 3 estrellas">${[1, 2, 3].map((x) => ESTRELLA(x <= e)).join("")}</div><p class="peq" style="margin:0">${S.movs} parejas${S.pistas ? ` · ${S.pistas} ${S.pistas === 1 ? "pista" : "pistas"}` : ""}${S.mezclas ? ` · ${S.mezclas} ${S.mezclas === 1 ? "mezcla" : "mezclas"}` : ""}${nuevaMarca ? " · ¡nuevo récord!" : ""}</p><div class="fila"><button class="btn crece" id="pg-repe">Repetir</button>${S.nivel < NIVELES ? `<button class="btn tomate crece" id="pg-sig">Nivel ${S.nivel + 1}</button>` : `<button class="btn tomate crece" id="pg-menu">¡Los 500! Otro juego</button>`}</div></div></div>` : ""}
        ${panel ? htmlPanel() : ""}`;
        el.querySelector(".pg").onclick = (ev) => { const t = ev.target.closest(".pg-t"); if (t) toca(+t.dataset.i); else { sel = null; pintar(); } };
        const b = (id, f) => { const x = el.querySelector(id); if (x) x.onclick = f; };
        b("#pg-und", () => { if (hist.length) { const { pistas, mezclas } = S; S = JSON.parse(hist.pop()); S.pistas = pistas; S.mezclas = mezclas; sel = null; pista = null; aviso = ""; guarda(); pintar(); } });
        b("#pg-pis", () => { const ps = parejas(); if (ps.length) { pista = ps[Math.floor(Math.random() * ps.length)]; S.pistas++; sel = null; guarda(); clearTimeout(tp); tp = setTimeout(() => { pista = null; pintar(); }, 2500); pintar(); } });
        b("#pg-mez", () => {
          const pares = S.vivas.map((i) => S.cara[i]).sort((a, c) => a - c).filter((_, k) => k % 2 === 0);
          hist.push(JSON.stringify(S));
          const nuevo = reparte(POS, S.vivas, pares, rng(Date.now() & 0x7fffffff));
          if (nuevo) { S.cara = nuevo; S.mezclas++; sel = null; pista = null; guarda(); ctx.sonido.bien(); } else hist.pop();
          pintar();
        });
        b("#pg-niv", () => { panel = true; pagina = Math.floor((S.nivel - 1) / PAGINA); pintar(); const a = el.querySelector(".pg-n.act") || el.querySelector("#pg-cerrar"); if (a) a.focus(); });
        b("#pg-cerrar", () => { panel = false; pintar(); const x = el.querySelector("#pg-niv"); if (x) x.focus(); });
        b("#pg-rei", async () => { panel = false; if (ganado || S.movs === 0 || (await ctx.confirmar(`¿Empezar otra vez el nivel ${S.nivel}?`, "Sí, otra vez", "No"))) ir(S.nivel); else pintar(); });
        const pv = el.querySelector(".pg-velo");
        if (pv) {
          pv.querySelectorAll("[data-pag]").forEach((x) => (x.onclick = () => { pagina = +x.dataset.pag; pintar(); const y = el.querySelector(`[data-pag="${pagina}"]`); if (y) y.focus(); }));
          pv.querySelectorAll(".pg-n[data-n]").forEach((x) => (x.onclick = async () => {
            const n = +x.dataset.n;
            if (n === S.nivel && !ganado) { panel = false; return pintar(); }
            if (!ganado && S.movs > 0 && !(await ctx.confirmar(`¿Dejar el nivel ${S.nivel} e ir al ${n}?`, "Sí", "No"))) return;
            ir(n);
          }));
          pv.addEventListener("click", (ev) => { if (ev.target === pv) { panel = false; pintar(); } });
          pv.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { panel = false; pintar(); } });
        }
        b("#pg-repe", () => ir(S.nivel));
        b("#pg-sig", () => ir(S.nivel + 1));
        b("#pg-menu", () => ctx.menu());
      }
      function gana() {
        const e = estrellasDe(S.mezclas + S.pistas);
        prog = leeProgreso();
        nuevaMarca = e > (prog.estrellas[S.nivel] || 0) && prog.estrellas[S.nivel] ? 1 : 0;
        prog.estrellas[S.nivel] = Math.max(e, prog.estrellas[S.nivel] || 0);
        if (S.nivel >= prog.hasta && S.nivel < NIVELES) prog.hasta = S.nivel + 1;
        S.hecho = true;
        guardaProgreso(prog);
        ctx.sonido.gana(); ctx.vibrar([60, 40, 60]);
      }
      function toca(i) {
        aviso = ""; pista = null;
        if (!libre(POS, S.vivas, i)) { aviso = "Esa ficha está atrapada"; ctx.sonido.mal(); sel = null; return pintar(); }
        if (sel === i) { sel = null; return pintar(); }
        if (sel != null && S.cara[sel] === S.cara[i]) {
          hist.push(JSON.stringify(S));
          if (hist.length > 150) hist.shift();
          S.vivas = S.vivas.filter((x) => x !== i && x !== sel); sel = null; S.movs++;
          ctx.sonido.bien(); ctx.vibrar(15);
          if (!S.vivas.length) gana();
          guarda(); return pintar();
        }
        sel = i; ctx.sonido.toc(); pintar();
      }
      const rd = () => pintar();
      window.addEventListener("resize", rd);
      pintar();
      return () => { vivo = false; clearTimeout(tp); window.removeEventListener("resize", rd); };
    },
  });
})();
