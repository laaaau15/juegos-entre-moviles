/* ============================================================
   Hundir la flota
   - Cada uno coloca sus barcos en su móvil (los barcos no se
     pueden tocar, ni en diagonal).
   - Cada móvil es el árbitro de su propia flota: recibe el tiro
     y contesta agua, tocado o hundido.
   - Si das (tocado o hundido), vuelves a disparar.
   ============================================================ */
(function () {
  "use strict";
  const N = 10;
  const FLOTA = [
    { n: 5, nombre: "Portaaviones" },
    { n: 4, nombre: "Acorazado" },
    { n: 3, nombre: "Crucero" },
    { n: 3, nombre: "Submarino" },
    { n: 2, nombre: "Lancha" },
  ];
  const k = (x, y) => x + "," + y;
  const celdas = (b) => Array.from({ length: b.n }, (_, i) => (b.h ? [b.x + i, b.y] : [b.x, b.y + i]));
  const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

  function valido(flota, idx) {
    const b = flota[idx];
    const mias = celdas(b);
    if (!mias.every(([x, y]) => dentro(x, y))) return false;
    for (let j = 0; j < flota.length; j++) {
      if (j === idx) continue;
      for (const [x, y] of celdas(flota[j])) for (const [a, c] of mias) if (Math.abs(a - x) <= 1 && Math.abs(c - y) <= 1) return false;
    }
    return true;
  }
  function alAzar() {
    for (let intento = 0; intento < 200; intento++) {
      const f = [];
      let ok = true;
      for (const t of FLOTA) {
        let puesto = false;
        for (let k2 = 0; k2 < 300 && !puesto; k2++) {
          const h = Math.random() < 0.5;
          const b = { n: t.n, h, x: Math.floor(Math.random() * (h ? N - t.n + 1 : N)), y: Math.floor(Math.random() * (h ? N : N - t.n + 1)) };
          f.push(b);
          if (valido(f, f.length - 1)) puesto = true; else f.pop();
        }
        if (!puesto) { ok = false; break; }
      }
      if (ok) return f;
    }
    return null;
  }
  function vecinos(cs) {
    const s = new Set();
    for (const [x, y] of cs) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dentro(x + dx, y + dy)) s.add(k(x + dx, y + dy));
    cs.forEach(([x, y]) => s.delete(k(x, y)));
    return [...s];
  }


  /* ---------- Barcos de madera vistos desde arriba ----------
     Eje largo horizontal (proa a la derecha); si va en vertical se gira dentro del svg.
     Casco de nogal, cubierta de tablones claros y detalles de latón y terracota. */
  const MAD = { casco: "#4a2b18", borde: "#2e1a0d", cub: "#d9ac70", cub2: "#c8955a", veta: "#a8743f", luz: "#f2d6a2", laton: "#c9a24a", laton2: "#7a5a1e", terra: "#b4502a", terra2: "#7f3418", cab: "#efdcb6", vid: "#2f5d7c" };
  const torreta = (x, dir) => `<g><rect x="${dir > 0 ? x : x - 3.4}" y="4.55" width="3.4" height=".9" rx=".3" fill="${MAD.casco}"/><circle cx="${x}" cy="5" r="1.55" fill="${MAD.laton}" stroke="${MAD.laton2}" stroke-width=".3"/><circle cx="${x - .35}" cy="4.6" r=".5" fill="#f3dc95" opacity=".8"/></g>`;
  const cabina = (x, w, vent) => `<rect x="${x}" y="3" width="${w}" height="4" rx=".7" fill="${MAD.cab}" stroke="${MAD.borde}" stroke-width=".3"/><rect x="${x + w / 2 - 1}" y="4.05" width="2" height="1.9" rx=".25" fill="${vent}" stroke="${MAD.borde}" stroke-width=".2"/><rect x="${x + .5}" y="3.4" width="${w - 1}" height=".45" fill="#fff" opacity=".45"/>`;
  const chimenea = (x) => `<circle cx="${x}" cy="5" r="1.15" fill="${MAD.terra}" stroke="${MAD.terra2}" stroke-width=".3"/><circle cx="${x}" cy="5" r=".5" fill="${MAD.borde}"/>`;
  const remache = (x) => `<circle cx="${x}" cy="5" r=".7" fill="${MAD.laton}" stroke="${MAD.laton2}" stroke-width=".25"/>`;
  function naveSVG(n, h, tipo) {
    const L = n * 10, W = 10;
    const sub = tipo === "s";
    const casco = sub
      ? `M3,1.9 L${L - 5},1.9 Q${L - .6},2.4 ${L - .6},5 Q${L - .6},7.6 ${L - 5},8.1 L3,8.1 Q.7,8.1 .7,5 Q.7,1.9 3,1.9Z`
      : `M2.2,1.5 L${L - 6.5},1.5 Q${L - 1.6},2.6 ${L - .4},5 Q${L - 1.6},7.4 ${L - 6.5},8.5 L2.2,8.5 Q.6,8.5 .6,5 Q.6,1.5 2.2,1.5Z`;
    const cubierta = sub
      ? `M3.2,2.7 L${L - 5.2},2.7 Q${L - 1.5},3.1 ${L - 1.5},5 Q${L - 1.5},6.9 ${L - 5.2},7.3 L3.2,7.3 Q1.5,7.3 1.5,5 Q1.5,2.7 3.2,2.7Z`
      : `M2.6,2.35 L${L - 6.6},2.35 Q${L - 2.6},3.3 ${L - 1.7},5 Q${L - 2.6},6.7 ${L - 6.6},7.65 L2.6,7.65 Q1.45,7.65 1.45,5 Q1.45,2.35 2.6,2.35Z`;
    // tablones: líneas a lo largo y juntas escalonadas
    let tablas = [3.6, 5, 6.4].map((y) => `<path d="M2,${y} H${L - 3}" stroke="${MAD.veta}" stroke-width=".22" opacity=".8"/>`).join("");
    for (let x = 6, i = 0; x < L - 5; x += 7, i++) tablas += `<path d="M${x + (i % 2) * 3},${i % 2 ? 2.4 : 3.6} v1.4 M${x + 2 + (i % 2) * 2},5 v1.4" stroke="${MAD.veta}" stroke-width=".2" opacity=".7"/>`;
    let det = "";
    if (tipo === "p") det = torreta(8, -1) + torreta(13.5, -1) + cabina(18, 11, MAD.vid) + chimenea(31.5) + remache(34.5) + torreta(38.5, 1) + torreta(44, 1) + `<rect x="21" y="2.1" width="2.2" height="1.2" fill="${MAD.terra}"/>`;
    else if (tipo === "a") det = torreta(7.5, -1) + cabina(13, 9, MAD.vid) + chimenea(25) + torreta(31.5, 1) + remache(19.5);
    else if (tipo === "c") det = cabina(6, 7, MAD.vid) + chimenea(16.5) + torreta(22, 1);
    else if (tipo === "s") det = `<ellipse cx="${L / 2}" cy="5" rx="4" ry="1.7" fill="${MAD.cab}" stroke="${MAD.borde}" stroke-width=".3"/><circle cx="${L / 2 + 1.5}" cy="5" r=".55" fill="${MAD.laton}" stroke="${MAD.laton2}" stroke-width=".2"/><rect x="${L / 2 - 2.5}" y="4.6" width="2.4" height=".8" rx=".3" fill="${MAD.terra}"/>` + remache(6) + remache(L - 6);
    else det = cabina(5, 6, MAD.terra) + remache(14.5);
    const dibujo = `<path d="${casco}" fill="${MAD.casco}" stroke="${MAD.borde}" stroke-width=".45"/><path d="${cubierta}" fill="${MAD.cub}"/><path d="${cubierta}" fill="${MAD.cub2}" opacity=".55" transform="translate(0,6.4) scale(1,.36)"/>${tablas}<path d="M3,2.6 H${L - 7}" stroke="${MAD.luz}" stroke-width=".35" opacity=".9"/>${det}`;
    return h
      ? `<svg viewBox="0 0 ${L} ${W}" preserveAspectRatio="none" aria-hidden="true">${dibujo}</svg>`
      : `<svg viewBox="0 0 ${W} ${L}" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(${W},0) rotate(90)">${dibujo}</g></svg>`;
  }
  const tipoDe = (n, idx) => (n === 5 ? "p" : n === 4 ? "a" : n === 3 ? (idx === 3 ? "s" : "c") : "l");
  function navesHTML(naves) {
    return naves.map((b) => `<div class="f-nave ${b.sel ? "sel" : ""} ${b.hund ? "hund" : ""}" style="left:${(b.x / N) * 100}%;top:${(b.y / N) * 100}%;width:${((b.h ? b.n : 1) / N) * 100}%;height:${((b.h ? 1 : b.n) / N) * 100}%">${naveSVG(b.n, b.h, tipoDe(b.n, b.idx))}</div>`).join("");
  }
  const LETRAS = "ABCDEFGHIJ";
  /** Rosa de los vientos y rumbos, muy suaves, para el fondo de la carta náutica */
  const ROSA = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#faf6f0" stroke-width=".6" opacity=".4"><path d="M0 0L200 200M200 0L0 200"/><circle cx="100" cy="100" r="34"/><circle cx="100" cy="100" r="28" stroke-dasharray="1.5 2"/></g><g opacity=".38"><path d="M100 58L106 100L100 142L94 100Z" fill="#faf6f0"/><path d="M58 100L100 94L142 100L100 106Z" fill="#faf6f0"/><path d="M100 58L106 100H94Z M142 100L100 106V94Z" fill="#9fb4c2"/><path d="M76 76L102 98L124 124L98 102Z M124 76L102 102L76 124L98 98Z" fill="#cfd8de" opacity=".6"/><circle cx="100" cy="100" r="3" fill="#faf6f0"/></g><g fill="#faf6f0" opacity=".4" font-family="Georgia,serif" font-size="9" text-anchor="middle"><text x="100" y="54">N</text><text x="100" y="153">S</text><text x="150" y="103">E</text><text x="50" y="103">W</text></g></svg>`);
  const PEG_MARFIL = "radial-gradient(circle at 36% 30%,#fffdf7 0 14%,#f1e6d0 42%,#cbb894 78%,#a8946e)";
  const PEG_TERRA = "radial-gradient(circle at 36% 30%,#ffb08a 0 12%,#d4643a 40%,#a8421f 72%,#6e2a12)";

  App.util.css("flota", `
.f-marco{--cw:18px;position:relative;display:grid;grid-template-columns:var(--cw) 1fr;grid-template-rows:var(--cw) auto;padding:5px 9px 9px 5px;border-radius:12px;width:100%;
  background:repeating-linear-gradient(92deg,rgba(255,255,255,.05) 0 2px,transparent 2px 7px,rgba(0,0,0,.07) 7px 8px,transparent 8px 13px),linear-gradient(160deg,#7a4a2a,#5a3520 45%,#4a2b18);
  box-shadow:inset 0 2px 0 rgba(255,214,160,.28),inset 0 -2px 0 rgba(0,0,0,.35),inset 0 0 0 1px rgba(0,0,0,.35),0 5px 0 #3a2213,0 9px 16px rgba(42,29,21,.35)}
.f-let{display:grid;grid-template-columns:repeat(${N},1fr);align-items:center;grid-column:2}
.f-num{display:grid;grid-template-rows:repeat(${N},1fr);align-items:center;grid-row:2}
.f-let span,.f-num span{text-align:center;font-family:var(--titulo);font-weight:700;font-size:.78rem;line-height:1;color:#f3e3c3;text-shadow:0 -1px 0 rgba(0,0,0,.55),0 1px 0 rgba(255,225,180,.18)}
.f-num span{padding-right:3px}
.f-mar{display:grid;grid-template-columns:repeat(${N},1fr);grid-template-rows:repeat(${N},1fr);gap:0;position:relative;overflow:hidden;border-radius:3px;padding:0;aspect-ratio:1;width:100%;touch-action:manipulation;
  background:url("data:image/svg+xml,${ROSA}") center/100% 100% no-repeat,radial-gradient(circle at 50% 45%,#24485f,#1d3e53 60%,#173445);
  box-shadow:0 0 0 2px #e9dcc2,0 0 0 3px #3a2213,inset 0 0 18px rgba(0,0,0,.35)}
.f-nave{position:absolute;pointer-events:none;z-index:1;transition:filter .4s}
.f-nave svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(1px 2px 1px rgba(5,18,28,.6))}
.f-nave.sel{filter:drop-shadow(0 0 4px #f2c94c) drop-shadow(0 0 2px #f2c94c);z-index:2}
.f-nave.hund svg{filter:drop-shadow(0 0 2px #000) grayscale(.55) brightness(.5) sepia(.35)}
.f-c{background:transparent;border-radius:0;position:relative;z-index:3;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.95rem;border:0;border-right:1px dashed rgba(250,246,240,.3);border-bottom:1px dashed rgba(250,246,240,.3);padding:0;font-family:inherit;color:var(--tinta);cursor:pointer;min-width:0;min-height:0}
.f-c[data-x="${N - 1}"]{border-right:0}.f-c[data-y="${N - 1}"]{border-bottom:0}
.f-c.a::after,.f-c.auto::after,.f-c.t::after,.f-c.h::after{content:"";position:relative;z-index:2;width:42%;aspect-ratio:1;border-radius:50%;background:${PEG_MARFIL};box-shadow:0 1.5px 0 #8b7a5c,0 3px 3px rgba(0,0,0,.55);animation:clavo .35s cubic-bezier(.3,1.5,.5,1)}
.f-c.auto::after{width:24%;opacity:.5;box-shadow:0 1px 1px rgba(0,0,0,.4);animation:none}
.f-c.t::after,.f-c.h::after{width:50%;background:${PEG_TERRA};box-shadow:0 1.5px 0 #4f1c0a,0 3px 4px rgba(0,0,0,.6)}
.f-c.t::before{content:"";position:absolute;inset:-6%;z-index:1;border-radius:50%;background:radial-gradient(circle,rgba(255,228,160,.95) 0 14%,rgba(244,150,70,.65) 30%,rgba(200,80,40,.25) 48%,transparent 66%);animation:destello 1.6s ease-in-out infinite}
.f-c.h::before{content:"";position:absolute;left:5%;right:5%;bottom:40%;height:110%;z-index:1;pointer-events:none;
  background:radial-gradient(circle at 50% 80%,rgba(70,62,58,.7) 0 16%,transparent 34%),radial-gradient(circle at 35% 52%,rgba(110,100,95,.5) 0 14%,transparent 30%),radial-gradient(circle at 62% 28%,rgba(150,140,132,.35) 0 13%,transparent 28%);animation:humo 2.4s ease-in-out infinite}
@keyframes clavo{from{transform:translateY(-40%) scale(1.4);opacity:0}}
@keyframes destello{50%{transform:scale(1.15);opacity:.75}}
@keyframes humo{0%{transform:translateY(10%);opacity:.9}100%{transform:translateY(-12%);opacity:.55}}
.f-c.ult{box-shadow:inset 0 0 0 2.5px #f2c94c}
.f-c.pend{animation:late .6s infinite;background:rgba(242,201,76,.4)}
.f-mar.bloq .f-c{cursor:default}
.f-marco.mini{display:block;padding:4px;border-radius:8px;width:62%;margin:0 auto;box-shadow:inset 0 1px 0 rgba(255,214,160,.28),0 3px 0 #3a2213}
.f-marco.mini .f-mar{box-shadow:0 0 0 1px #e9dcc2}
.f-marco.mini .f-c{border-right-width:.5px;border-bottom-width:.5px}
.f-marco.mini .f-c.t::before,.f-marco.mini .f-c.h::before{display:none}
.f-barcos{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0}
.f-barco{display:inline-flex;gap:1px;align-items:center;padding:3px 7px;border:0;box-shadow:inset 0 0 0 1px var(--marco),0 2px 0 #b89f82;border-radius:8px;background:var(--marfil);font-size:.75rem;font-weight:700}
.f-barco i{display:inline-block;width:8px;height:10px;background:linear-gradient(180deg,#e2b87e,#c8955a);border:1px solid #4a2b18;border-radius:2px}
.f-barco i:last-child{border-radius:2px 6px 6px 2px}
.f-barco.hundido{opacity:.55;text-decoration:line-through}
.f-barco.hundido i{background:${PEG_TERRA};border-color:#4f1c0a}
.f-resumen{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.f-marco:not(.mini){max-width:max(220px,min(100%,calc(100dvh - 300px)));margin-left:auto;margin-right:auto}
@media (max-height:700px){#juego h2{font-size:1.3rem;margin:.1em 0}#juego .peq{font-size:.8rem}}
.f-otro{flex:none;width:96px;border:0;background:none;padding:0;cursor:pointer;font:inherit;color:var(--tinta);display:flex;flex-direction:column;gap:4px;align-items:center}
.f-otro .f-marco.mini{width:96px;pointer-events:none}
.f-otro span.f-ver{font-size:.75rem;font-weight:800;color:var(--tinta)}
.f-info{flex:1;min-width:0;color:var(--tinta);text-shadow:none}
.f-info b{display:block;font-size:1.35rem;line-height:1.1;font-family:var(--titulo)}
.f-info span{font-size:.88rem;font-weight:700}
.f-info .f-barcos{justify-content:flex-start;margin:6px 0 0;text-shadow:none}
.f-grande{margin:0 auto;width:100%}
.f-grande .f-marco{max-width:none}
.f-tit{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 6px;color:var(--tinta);text-shadow:none}
.f-tit .peq{opacity:.95}
.fin .f-tit{color:var(--tinta);text-shadow:none}
/* el mar con sus coordenadas grabadas en el marco */
`);
  /** Envuelve un mar en su marco de nogal (con A–J y 1–10 si no es miniatura) */
  const marco = (mar, mini) => mini ? `<div class="f-marco mini">${mar}</div>`
    : `<div class="f-marco"><div class="f-let" aria-hidden="true">${[...LETRAS].map((l) => `<span>${l}</span>`).join("")}</div><div class="f-num" aria-hidden="true">${Array.from({ length: N }, (_, i) => `<span>${i + 1}</span>`).join("")}</div>${mar}</div>`;

  /** Rival virtual para jugar en solitario: coloca su flota, contesta a tus tiros y dispara */
  function parFlota(ctx) {
    const flota = alAzar();
    const mios = {};          // tiros que recibe (por casilla: "a" | "t" | "h")
    const suyos = {};         // sus tiros a tu mar
    const excl = new Set();   // casillas que no merece la pena probar
    let listoMio = false, yoListo = false, empiezaEl = !ctx.empiezoYo, fuego = null;
    const dispara = () => {
      clearTimeout(fuego);
      fuego = setTimeout(() => {
        const t = Object.keys(suyos).filter((c) => suyos[c] === "t").map((c) => c.split(",").map(Number));
        let cand = [];
        const libre = (x, y) => dentro(x, y) && !suyos[k(x, y)] && !excl.has(k(x, y));
        if (t.length) {
          const pt = {};
          t.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
            if (!libre(x + dx, y + dy)) return;
            const kk = k(x + dx, y + dy);
            pt[kk] = (pt[kk] || 1) + (suyos[k(x - dx, y - dy)] === "t" ? 5 : 0);
          }));
          const mx = Math.max(...Object.values(pt));
          cand = Object.keys(pt).filter((c) => pt[c] === mx).map((c) => c.split(",").map(Number));
        } else {
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (libre(x, y)) cand.push([x, y]);
          const par = cand.filter(([x, y]) => (x + y) % 2 === 0);
          if (par.length) cand = par;
        }
        if (!cand.length) return;
        const [x, y] = App.ia.azar(cand);
        suyos[k(x, y)] = "p";
        ctx.emite({ t: "tiro", x, y });
      }, 900);
    };
    return {
      recibe(m) {
        if (m.t === "listo") {
          yoListo = true;
          if (!listoMio) { listoMio = true; setTimeout(() => { ctx.emite({ t: "listo" }); if (empiezaEl) dispara(); }, 500); }
        } else if (m.t === "tiro") {
          const kk = k(m.x, m.y);
          let r = mios[kk];
          const b = flota.find((b) => celdas(b).some(([x, y]) => x === m.x && y === m.y));
          if (!r) {
            if (!b) r = "a";
            else {
              mios[kk] = "t";
              const cs = celdas(b);
              if (cs.every(([x, y]) => mios[k(x, y)])) { r = "h"; cs.forEach(([x, y]) => (mios[k(x, y)] = "h")); } else r = "t";
            }
            mios[kk] = r;
          }
          const fin = flota.every((b) => celdas(b).every(([x, y]) => mios[k(x, y)]));
          ctx.emite({ t: "res", x: m.x, y: m.y, r, barco: r === "h" && b ? celdas(b) : null, fin });
          if (r === "a") dispara();
        } else if (m.t === "res") {
          const kk = k(m.x, m.y);
          suyos[kk] = m.r === "a" ? "a" : "t";
          if (m.r === "h" && m.barco) { m.barco.forEach(([x, y]) => (suyos[k(x, y)] = "h")); vecinos(m.barco).forEach((v) => excl.add(v)); }
          if (m.r !== "a" && !m.fin) dispara();
        }
      },
    };
  }

  App.registrar({
    id: "flota",
    solo: true,
    par: parFlota,
    nombre: "Hundir la flota",
    icono: "🚢",
    color: "linear-gradient(140deg,#29b6ff,#4d6bff)",
    desc: "Coloca tus barcos y hunde los del otro.",
    reglas: ["Cada uno coloca 5 barcos en su mar sin que el otro los vea: de 5, 4, 3, 3 y 2 casillas. Los barcos <b>no pueden tocarse</b>, ni en diagonal.", "Toca un barco para elegirlo, tócalo otra vez para girarlo y toca el agua para moverlo. O dale a «Al azar».", "Por turnos, dispara tocando una casilla del mar del otro: <b>agua</b>, <b>tocado</b> o <b>hundido</b>.", "Si das a un barco, <b>vuelves a disparar</b>. Si cae en el agua, le toca al otro.", "Gana quien hunda primero toda la flota del otro."],
    preparar() { return {}; },

    iniciar(ctx) {
      const esc = ctx.esc;
      const rival = ctx.rival.nombre || "Tu rival";
      let S = ctx.estado || {
        fase: "colocar", flota: alAzar(), sel: -1, listo: false, rivalListo: false,
        turno: ctx.empiezoYo ? "yo" : "el", misTiros: {}, susTiros: {}, hundidosSuyos: [], pendiente: null, ultSuyo: null, fin: null,
      };
      const guardar = () => ctx.guardar(S);
      guardar();

      /* ---------- colocar ---------- */
      function pintarColocar() {
        const mapa = {};
        S.flota.forEach((b, i) => celdas(b).forEach(([x, y]) => (mapa[k(x, y)] = i)));
        ctx.el.innerHTML = `
          <h2 class="titulo-menu" style="margin-bottom:4px">Coloca tu flota</h2>
          <p class="lema" style="font-size:.95rem;margin:0 0 6px">Toca un barco, y otra vez para girarlo; toca el agua para moverlo. No pueden tocarse.</p>
          ${marco(`<div class="f-mar" id="f-mar">${navesHTML(S.flota.map((b, i) => ({ ...b, idx: i, sel: i === S.sel })))}${Array.from({ length: N * N }, (_, i) => {
            const x = i % N, y = Math.floor(i / N), b = mapa[k(x, y)];
            return `<button class="f-c ${b != null ? "barco" : ""} ${b != null && b === S.sel ? "sel" : ""}" data-x="${x}" data-y="${y}" aria-label="${LETRAS[x]}${y + 1}${b != null ? ", barco de " + S.flota[b].n : ""}"></button>`;
          }).join("")}</div>`)}
          <div class="fila" style="margin-top:10px"><button class="btn crece" id="f-azar">🎲 Al azar</button><button class="btn crece" id="f-girar" ${S.sel < 0 ? "disabled" : ""}>🔄 Girar</button></div>
          <div class="crece"></div>
          <button class="btn grande tomate" id="f-listo" style="margin-top:8px">⚓ ¡Listo!</button>`;
        const mar = ctx.el.querySelector("#f-mar");
        { const mc = mar.closest(".f-marco"), arr = mc.getBoundingClientRect().top + window.scrollY; const lado = Math.floor(Math.max(230, Math.min(ctx.el.clientWidth || 360, window.innerHeight - arr - 150))); mc.style.width = lado + "px"; mc.style.margin = "0 auto"; mc.style.flex = "none"; }
        const mal = () => { mar.classList.add("sacude"); setTimeout(() => mar.classList.remove("sacude"), 400); ctx.vibrar(40); };
        const girar = () => {
          if (S.sel < 0) return;
          const b = S.flota[S.sel], antes = { ...b };
          b.h = !b.h;
          if (!valido(S.flota, S.sel)) {
            // probar a desplazarlo un poco para que quepa
            let ok = false;
            for (let d = 1; d < 5 && !ok; d++) for (const [dx, dy] of [[-d, 0], [0, -d], [d, 0], [0, d]]) {
              b.x = antes.x + dx; b.y = antes.y + dy;
              if (valido(S.flota, S.sel)) { ok = true; break; }
            }
            if (!ok) { Object.assign(b, antes); mal(); return; }
          }
          ctx.sonido.toc(); guardar(); pintarColocar();
        };
        mar.onclick = (e) => {
          const c = e.target.closest(".f-c"); if (!c) return;
          const x = +c.dataset.x, y = +c.dataset.y, b = mapa[k(x, y)];
          if (b != null) {
            if (b === S.sel) return girar();
            S.sel = b; ctx.sonido.toc(); guardar(); return pintarColocar();
          }
          if (S.sel < 0) return;
          const barco = S.flota[S.sel], antes = { ...barco };
          // el barco se coloca empezando en la casilla tocada (o lo más cerca posible)
          barco.x = barco.h ? Math.min(x, N - barco.n) : x;
          barco.y = barco.h ? y : Math.min(y, N - barco.n);
          if (!valido(S.flota, S.sel)) { Object.assign(barco, antes); mal(); return; }
          ctx.sonido.toc(); guardar(); pintarColocar();
        };
        ctx.el.querySelector("#f-azar").onclick = () => { S.flota = alAzar(); S.sel = -1; ctx.sonido.toc(); guardar(); pintarColocar(); };
        ctx.el.querySelector("#f-girar").onclick = girar;
        ctx.el.querySelector("#f-listo").onclick = () => {
          S.listo = true; S.sel = -1;
          S.fase = S.rivalListo ? "batalla" : "esperaRival";
          guardar(); ctx.enviar({ t: "listo" }); ctx.sonido.bien(); pintar();
        };
      }

      /* ---------- batalla ---------- */
      function marHTML(propio, bloqueado, mini) {
        const tiros = propio ? S.susTiros : S.misTiros;
        const mapa = {};
        if (propio) S.flota.forEach((b, i) => celdas(b).forEach(([x, y]) => (mapa[k(x, y)] = i)));
        const ult = propio ? S.ultSuyo : S.ultMio;
        const naves = propio
          ? S.flota.map((b, i) => ({ ...b, idx: i, hund: celdas(b).every(([x, y]) => S.susTiros[k(x, y)]) }))
          : S.hundidosSuyos.map((cs) => { const o = cs.slice().sort((a, c) => a[0] - c[0] || a[1] - c[1]); return { n: cs.length, h: cs.length > 1 ? o[0][1] === o[1][1] : true, x: o[0][0], y: o[0][1], idx: 0, hund: true }; });
        const QUE = { a: ", agua", auto: ", agua", t: ", tocado", h: ", hundido" };
        return marco(`<div class="f-mar ${bloqueado ? "bloq" : ""} ${mini ? "mini" : ""}" ${propio || mini ? "" : 'id="f-suyo"'}>${navesHTML(naves)}${Array.from({ length: N * N }, (_, i) => {
          const x = i % N, y = Math.floor(i / N), kk = k(x, y), t = tiros[kk];
          const cl = ["f-c", propio && mapa[kk] != null ? "barco" : "", t || "", ult === kk ? "ult" : "", !propio && S.pendiente === kk ? "pend" : ""].join(" ");
          // en miniatura no son botones (va dentro del botón «cambiar de mar»)
          return mini ? `<span class="${cl}" data-x="${x}" data-y="${y}"></span>`
            : `<button class="${cl}" data-x="${x}" data-y="${y}" aria-label="${LETRAS[x]}${y + 1}${QUE[t] || ""}" ${bloqueado ? "tabindex=-1" : ""}></button>`;
        }).join("")}</div>`, mini);
      }
      function barcosHTML(hundidos) {
        const quedan = hundidos.slice();
        return `<div class="f-barcos">${FLOTA.map((t) => {
          const i = quedan.indexOf(t.n); const h = i >= 0; if (h) quedan.splice(i, 1);
          return `<span class="f-barco ${h ? "hundido" : ""}" title="${t.nombre}">${"<i></i>".repeat(t.n)}</span>`;
        }).join("")}</div>`;
      }
      const misHundidos = () => S.flota.filter((b) => celdas(b).every(([x, y]) => S.susTiros[k(x, y)])).map((b) => b.n);

      // Se ve en grande el mar que importa ahora (el suyo si te toca disparar, el tuyo si dispara el rival)
      // y el otro en pequeño arriba; tocando el pequeño se cambian.
      let verSuyoHasta = 0, vistaManual = null;
      function ajustar() {
        const g = ctx.el.querySelector(".f-grande");
        if (!g) return;
        const arriba = g.getBoundingClientRect().top + window.scrollY;
        const lado = Math.max(220, Math.min(ctx.el.clientWidth, window.innerHeight - arriba - 14));
        g.style.width = lado + "px";
      }
      const alRedimensionar = () => ajustar();
      window.addEventListener("resize", alRedimensionar);

      function pintarBatalla() {
        const mio = S.turno === "yo" && !S.pendiente;
        const verSuyo = vistaManual ? vistaManual === "suyo" : S.turno === "yo" || Date.now() < verSuyoHasta;
        const suyosQuedan = FLOTA.length - S.hundidosSuyos.length, misQuedan = FLOTA.length - misHundidos().length;
        ctx.el.innerHTML = `
          <div class="turno ${S.turno === "yo" ? "mio" : "suyo"}">${S.turno === "yo" ? (S.pendiente ? "💥 Disparando…" : "🎯 Te toca disparar") : `⏳ Dispara ${esc(rival)}…`}</div>
          <div class="f-resumen">
            <div class="f-otro" id="f-otro" role="button" tabindex="0" aria-label="Cambiar de mar">${marHTML(verSuyo, true, true)}<span class="f-ver">${verSuyo ? "Tu flota" : "Mar de " + esc(rival)} ⇄</span></div>
            <div class="f-info">
              <b>${verSuyo ? "Mar de " + esc(rival) : "Tu flota"}</b>
              <span>${verSuyo ? `Le quedan ${suyosQuedan} barcos` : `Te quedan ${misQuedan} barcos`}</span>
              ${barcosHTML(verSuyo ? S.hundidosSuyos.map((c) => c.length) : misHundidos())}
            </div>
          </div>
          <div class="f-grande">${marHTML(!verSuyo, !(verSuyo && mio))}</div>`;
        ctx.el.querySelector("#f-otro").onclick = () => { vistaManual = verSuyo ? "mio" : "suyo"; pintarBatalla(); };
        const suyo = ctx.el.querySelector("#f-suyo");
        if (suyo && verSuyo) suyo.onclick = (e) => {
          const c = e.target.closest(".f-c"); if (!c) return;
          if (S.turno !== "yo" || S.pendiente) { ctx.aviso("Espera tu turno"); return; }
          const kk = k(+c.dataset.x, +c.dataset.y);
          if (S.misTiros[kk]) return;
          S.pendiente = kk; guardar();
          ctx.enviar({ t: "tiro", x: +c.dataset.x, y: +c.dataset.y });
          ctx.sonido.toc(); ctx.vibrar(15);
          pintarBatalla();
        };
        ajustar();
      }

      function pintarEspera() {
        ctx.el.innerHTML = `<div class="crece"></div><div class="tarjeta centro col">
          <div style="font-size:3rem"><span class="espera">⚓</span></div>
          <h2>Flota lista</h2><p>Esperando a que ${esc(rival)} coloque sus barcos…</p>
          ${marHTML(true, true, true)}</div><div class="crece"></div>`;
      }

      function pintarFin() {
        const f = S.fin;
        ctx.el.innerHTML = `
          <div class="fin tarjeta col">
            <div class="emoji-fin">${f.gano ? "🏆" : "🌊"}</div>
            <h2>${f.gano ? "¡Has hundido toda su flota!" : `${esc(rival)} ha hundido tu flota`}</h2>
            <p class="peq">Marcador: tú ${f.marcador.yo} · ${esc(rival)} ${f.marcador.el}</p>
            <div class="f-tit"><b>Tu flota</b></div>${marHTML(true, true, true)}
            <button class="btn grande tomate" id="f-otra" style="margin-top:14px">🔁 Revancha</button>
            <button class="btn plano" id="f-menu">Elegir otro juego</button>
          </div>`;
        ctx.el.querySelector("#f-otra").onclick = () => ctx.otraVez();
        ctx.el.querySelector("#f-menu").onclick = () => ctx.menu();
      }

      function pintar() {
        if (S.fase === "colocar") pintarColocar();
        else if (S.fase === "esperaRival") pintarEspera();
        else if (S.fase === "batalla") pintarBatalla();
        else pintarFin();
      }

      function terminar(gano) {
        S.fase = "fin"; S.fin = { gano, marcador: ctx.marcador(gano) }; guardar();
        setTimeout(() => { if (gano) ctx.sonido.gana(); else ctx.sonido.pierde(); }, 500);
        pintar();
      }

      ctx.alRecibir((m) => {
        if (m.t === "listo") {
          S.rivalListo = true;
          if (S.fase === "esperaRival") { S.fase = "batalla"; ctx.sonido.turno(); }
          else if (S.fase === "colocar") ctx.aviso(`${rival} ya tiene su flota colocada`);
          guardar(); pintar();
        } else if (m.t === "tiro") {
          const kk = k(m.x, m.y);
          let r = S.susTiros[kk];
          let barco = null;
          const b = S.flota.find((b) => celdas(b).some(([x, y]) => x === m.x && y === m.y));
          if (!r) {
            if (!b) r = "a";
            else {
              S.susTiros[kk] = "t";
              const cs = celdas(b);
              if (cs.every(([x, y]) => S.susTiros[k(x, y)])) { r = "h"; cs.forEach(([x, y]) => (S.susTiros[k(x, y)] = "h")); }
              else r = "t";
            }
            S.susTiros[kk] = r;
          }
          if (r === "h" && b) barco = celdas(b);
          const fin = S.flota.every((b) => celdas(b).every(([x, y]) => S.susTiros[k(x, y)]));
          S.ultSuyo = kk;
          if (r === "a") S.turno = "yo";
          vistaManual = null;
          guardar();
          ctx.enviar({ t: "res", x: m.x, y: m.y, r, barco, fin });
          if (r === "a") { ctx.sonido.agua(); ctx.sonido.turno(); }
          else { ctx.sonido.boom(); ctx.vibrar(r === "h" ? [120, 60, 200] : 150); }
          if (fin) return terminar(false);
          if (S.fase === "batalla") pintar();
        } else if (m.t === "res") {
          const kk = k(m.x, m.y);
          S.pendiente = null; S.ultMio = kk; vistaManual = null;
          S.misTiros[kk] = m.r === "a" ? "a" : "t";
          if (m.r === "h" && m.barco) {
            m.barco.forEach(([x, y]) => (S.misTiros[k(x, y)] = "h"));
            if (!S.hundidosSuyos.some((c) => k(...c[0]) === k(...m.barco[0]))) S.hundidosSuyos.push(m.barco);
            vecinos(m.barco).forEach((v) => { if (!S.misTiros[v]) S.misTiros[v] = "auto"; });
          }
          if (m.r === "a") {
            S.turno = "el"; ctx.sonido.agua(); ctx.aviso("Agua 🌊", 1200);
            // deja ver un momento dónde ha caído el tiro antes de pasar a tu flota
            verSuyoHasta = Date.now() + 1400; setTimeout(() => { if (S.fase === "batalla") pintar(); }, 1450);
          }
          else if (m.r === "t") { ctx.sonido.boom(); ctx.vibrar(80); ctx.aviso("¡Tocado! Vuelves a disparar", 1500); }
          else { ctx.sonido.boom(); ctx.vibrar([80, 50, 120]); ctx.aviso("¡Hundido! 💥", 1600); }
          guardar();
          if (m.fin) return terminar(true);
          pintar();
        }
      });

      pintar();
      return () => window.removeEventListener("resize", alRedimensionar);
    },
  });
})();
