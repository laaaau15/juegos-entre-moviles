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
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // posiciones: cada ficha ocupa 2×2 unidades
  const POS = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) POS.push({ x: 2 * c, y: 2 * r, z: 0 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) POS.push({ x: 2 + 2 * c, y: 2 + 2 * r, z: 1 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) POS.push({ x: 4 + 2 * c, y: 4 + 2 * r, z: 2 });

  /** ¿está libre la ficha i dentro del conjunto vivo (índices en `vivas`)? */
  function libre(vivas, i) {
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
  const libres = (vivas) => vivas.filter((i) => libre(vivas, i));

  /** Reparte las caras (lista de pares) de forma que siempre tenga solución: se "desmonta" al revés */
  function reparte(vivas, pares, r) {
    for (let intento = 0; intento < 40; intento++) {
      const rest = vivas.slice(), cara = {}, ps = pares.slice();
      for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
      let ok = true;
      for (const f of ps) {
        const lib = libres(rest);
        if (lib.length < 2) { ok = false; break; }
        const a = lib.splice(Math.floor(r() * lib.length), 1)[0], b = lib[Math.floor(r() * lib.length)];
        cara[a] = f; cara[b] = f;
        rest.splice(rest.indexOf(a), 1); rest.splice(rest.indexOf(b), 1);
      }
      if (ok) return cara;
    }
    return null;
  }

  App.registrar({
    id: "pagoda",
    solo: true,
    sinRival: true,
    jugadores: [1, 1],
    nombre: "Pagoda",
    icono: "\u25A4",
    color: "linear-gradient(140deg,#2f9e6e,#c98f00)",
    desc: "Solitario de fichas apiladas: quita parejas iguales.",
    reglas: [
      "Hay <b>92 fichas apiladas</b> en tres pisos. Tienes que quitarlas todas, <b>de dos en dos</b>. Hay redondas, cañas, vientos (N, E, S, O), flores, dragones y otros dibujos.",
      "Solo puedes quitar parejas de fichas <b>iguales</b> (mismo dibujo y mismo color) y que estén <b>libres</b>.",
      "Una ficha está libre si <b>no tiene ninguna encima</b> y puede deslizarse hacia la izquierda o hacia la derecha (al menos uno de sus dos lados está vacío). Las fichas libres se ven claras y las atrapadas, oscuras.",
      "Toca una ficha libre y luego su pareja. Si te equivocas, toca otra.",
      "«Pista» te enseña una pareja posible. «Deshacer» recupera la última pareja. Si te quedas sin parejas, «Mezclar» recoloca las fichas que quedan (siempre con solución).",
    ],
    preparar() { return { seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      const r = rng(ctx.config.seed);
      let S = ctx.estado && ctx.estado.seed === ctx.config.seed ? ctx.estado : null;
      if (!S) {
        const pares = [];
        // 23 dibujos × 4 fichas = 92 fichas = 46 parejas
        for (let f = 0; f < NCARAS; f++) { pares.push(f); pares.push(f); }
        const vivas = POS.map((_, i) => i);
        S = { seed: ctx.config.seed, cara: reparte(vivas, pares, r), vivas, movs: 0, mezclas: 0 };
      }
      const hist = [];
      let sel = null, pista = null, vivo = true, aviso = "", tp = null;
      const guarda = () => ctx.guardar(S);
      guarda();
      const parejas = () => {
        const lib = libres(S.vivas), por = {};
        lib.forEach((i) => (por[S.cara[i]] = por[S.cara[i]] || []).push(i));
        const out = []; Object.values(por).forEach((l) => { for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) out.push([l[a], l[b]]); });
        return out;
      };

      function pintar() {
        if (!vivo) return;
        const el = ctx.el, W = Math.max(280, el.clientWidth || 360);
        const top = el.getBoundingClientRect().top + window.scrollY;
        const u = Math.floor(Math.min((W - 14 - 18) / 19.4, (window.innerHeight - top - 100 - 18) / 19.4) * 10) / 10;
        const tw = Math.round(2 * u), th = Math.round(2.9 * u), uy = th / 2;
        const ancho = 19 * u + 12, alto = Math.round(13 * uy + 14);
        const lib = new Set(libres(S.vivas));
        const orden = S.vivas.slice().sort((a, b) => POS[a].z - POS[b].z || POS[a].y - POS[b].y || POS[a].x - POS[b].x);
        const hay = parejas().length;
        const ganado = !S.vivas.length;
        const ox = Math.floor((W - 18 - 18 * u) / 2), grosor = Math.max(4, Math.round(tw * 0.15));
        // grosor de la ficha: capas de borde de madera clara hacia abajo y a la derecha, y sombra
        const lados = Array.from({ length: grosor }, (_, k) => `${k + 1}px ${k + 1}px 0 ${["#f1c98e", "#ecbc7c", "#e5ae6b", "#dca05c", "#d2924e", "#c8853f", "#bb7a37"][Math.min(6, k)]}`).join(",") + `,${grosor + 2}px ${grosor + 4}px 7px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(150,100,40,.45),inset 0 3px 3px rgba(255,255,255,.9)`;
        el.innerHTML = `<div class="pg marco-madera tapete" style="height:${alto + 18}px">${orden.map((i) => {
          const p = POS[i], k = cara(S.cara[i]), l = lib.has(i);
          const x = ox + p.x * u - p.z * grosor, y = 8 + p.y * uy - p.z * grosor;
          return `<div class="pg-t ${l ? "lib" : "bloq"} ${sel === i ? "sel" : ""} ${pista && pista.includes(i) ? "pista" : ""}" data-i="${i}" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px;padding:${Math.round(tw * 0.06)}px;box-shadow:${lados}">${cara(S.cara[i])}</div>`;
        }).join("")}</div>
        <div class="pg-info">${aviso || (ganado ? "" : hay ? `Quedan ${S.vivas.length / 2} parejas` : "Sin parejas posibles: pulsa Mezclar")}</div>
        <div class="pg-barra"><button class="btn" id="pg-und" ${hist.length ? "" : "disabled"}>Deshacer</button><button class="btn mostaza" id="pg-pis" ${hay ? "" : "disabled"}>Pista</button><button class="btn ${hay ? "" : "tomate"}" id="pg-mez" ${S.vivas.length > 2 ? "" : "disabled"}>Mezclar</button><button class="btn" id="pg-nueva">Nueva</button></div>
        ${ganado ? `<div class="pg-fin"><div class="tarjeta col" style="gap:8px"><h2>¡Pagoda despejada!</h2><p class="peq" style="margin:0">${S.movs} parejas${S.mezclas ? ` · ${S.mezclas} ${S.mezclas === 1 ? "mezcla" : "mezclas"}` : ""}</p><div class="fila"><button class="btn crece" id="pg-menu">Otro juego</button><button class="btn tomate crece" id="pg-otra">Otra partida</button></div></div></div>` : ""}`;
        el.querySelector(".pg").onclick = (ev) => { const t = ev.target.closest(".pg-t"); if (t) toca(+t.dataset.i); else { sel = null; pintar(); } };
        const b = (id, f) => { const x = el.querySelector(id); if (x) x.onclick = f; };
        b("#pg-und", () => { if (hist.length) { S = JSON.parse(hist.pop()); sel = null; pista = null; aviso = ""; guarda(); pintar(); } });
        b("#pg-pis", () => { const ps = parejas(); if (ps.length) { pista = ps[Math.floor(Math.random() * ps.length)]; sel = null; clearTimeout(tp); tp = setTimeout(() => { pista = null; pintar(); }, 2500); pintar(); } });
        b("#pg-mez", () => {
          const pares = S.vivas.map((i) => S.cara[i]).sort((a, c) => a - c).filter((_, k) => k % 2 === 0);
          hist.push(JSON.stringify(S));
          const nuevo = reparte(S.vivas, pares, rng(Date.now() & 0x7fffffff));
          if (nuevo) { S.cara = nuevo; S.mezclas++; sel = null; pista = null; guarda(); ctx.sonido.bien(); } else hist.pop();
          pintar();
        });
        b("#pg-nueva", async () => { if (ganado || (await ctx.confirmar("¿Empezar otra partida?", "Sí, otra", "No"))) ctx.otraVez(); });
        b("#pg-otra", () => ctx.otraVez());
        b("#pg-menu", () => ctx.menu());
      }
      function toca(i) {
        aviso = ""; pista = null;
        if (!libre(S.vivas, i)) { aviso = "Esa ficha está atrapada"; ctx.sonido.mal(); sel = null; return pintar(); }
        if (sel === i) { sel = null; return pintar(); }
        if (sel != null && S.cara[sel] === S.cara[i]) {
          hist.push(JSON.stringify(S));
          if (hist.length > 100) hist.shift();
          S.vivas = S.vivas.filter((x) => x !== i && x !== sel); sel = null; S.movs++;
          ctx.sonido.bien(); ctx.vibrar(15);
          if (!S.vivas.length) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); }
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
