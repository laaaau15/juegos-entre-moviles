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


  /** Dibujo de un barco visto desde arriba (eje largo horizontal; si es vertical se gira dentro del svg) */
  function naveSVG(n, h, tipo, hundido) {
    const L = n * 10, W = 10;
    const col = hundido ? { c: "#3a3a46", d: "#23232c", t: "#55555f", l: "#6b6b78", a: "#2a2a33" } :
      { p: { c: "#8fa3b8", d: "#52657d", t: "#c7d3e0", l: "#f2f6fa", a: "#e0314b" }, a: { c: "#7f8fa3", d: "#4a5a70", t: "#aab8c8", l: "#dfe7ef", a: "#ffc93c" },
        c: { c: "#9aa7b8", d: "#5b6a80", t: "#b9c4d1", l: "#eef2f6", a: "#2f6fe0" }, s: { c: "#4b5f7a", d: "#2c3b52", t: "#6c82a0", l: "#9bb0c9", a: "#1fd1a5" }, l: { c: "#ffb347", d: "#c97a12", t: "#ffd58a", l: "#fff1d6", a: "#e0314b" } }[tipo];
    const casco = tipo === "s"
      ? `<path d="M1.5,5 Q1.5,1.4 6,1.4 L${L - 5},1.4 Q${L - 0.8},1.6 ${L - 0.8},5 Q${L - 0.8},8.4 ${L - 5},8.6 L6,8.6 Q1.5,8.6 1.5,5Z" fill="${col.d}"/><path d="M2,4.6 Q2,2.2 6,2.2 L${L - 5},2.2 Q${L - 1.4},2.4 ${L - 1.4},4.6 Z" fill="${col.c}"/>`
      : `<path d="M1.5,1.6 L${L - 5},1.2 Q${L - 0.6},5 ${L - 5},8.8 L1.5,8.4 Q0.4,5 1.5,1.6Z" fill="${col.d}"/><path d="M2.2,2 L${L - 5.2},1.7 Q${L - 1.4},4.6 ${L - 5.2},5 L2.2,5 Q1.4,3.5 2.2,2Z" fill="${col.c}"/><path d="M2.4,3 L${L - 6},2.8 Q${L - 3},5 ${L - 6},7.2 L2.4,7 Q1.6,5 2.4,3Z" fill="${col.t}"/>`;
    let det = "";
    const m = L / 2;
    if (tipo === "p") { det = `<rect x="4" y="4.5" width="${L - 12}" height=".7" fill="${col.l}" opacity=".9"/><rect x="${L - 17}" y="2.6" width="5" height="2" rx=".6" fill="${col.d}"/><rect x="${L - 16}" y="3" width="1.8" height="1.4" fill="${col.a}"/>` + [10, 20, 28].map((x) => `<path d="M${x},4.5 l2.2,-.0 m-1.1,-1.6 v3.2 m-1,1.3 l2.2,0" stroke="${col.l}" stroke-width=".7" fill="none" transform="translate(0,1.3)"/>`).join(""); }
    else if (tipo === "a") det = `<circle cx="${L - 12}" cy="5" r="2.2" fill="${col.d}"/><rect x="${L - 12}" y="4.6" width="5.2" height=".8" fill="${col.l}"/><circle cx="9" cy="5" r="2.2" fill="${col.d}"/><rect x="9" y="4.6" width="5" height=".8" fill="${col.l}"/><rect x="${m - 3}" y="3" width="6" height="4" rx="1" fill="${col.l}"/><rect x="${m - 1.5}" y="3.8" width="3" height="2.4" fill="${col.a}"/>`;
    else if (tipo === "c") det = `<circle cx="${L - 7.5}" cy="5" r="1.9" fill="${col.d}"/><rect x="${L - 7.5}" y="4.6" width="4.4" height=".8" fill="${col.l}"/><rect x="${m - 3}" y="3.2" width="5.5" height="3.6" rx="1" fill="${col.l}"/><rect x="${m - 1.5}" y="4" width="2.6" height="2" fill="${col.a}"/>`;
    else if (tipo === "s") det = `<rect x="${m - 2}" y="3" width="5" height="4" rx="2" fill="${col.l}"/><rect x="${m + .2}" y="3.6" width="1" height="2.8" fill="${col.a}"/><circle cx="${L - 6}" cy="5" r=".7" fill="${col.l}"/>`;
    else det = `<rect x="${m - 1.8}" y="3.2" width="3.8" height="3.6" rx="1.2" fill="${col.l}"/><rect x="${m - .6}" y="4" width="1.4" height="2" fill="${col.a}"/>`;
    const estela = "";
    const dibujo = `${estela}${casco}${det}`;
    return h
      ? `<svg viewBox="0 0 ${L} ${W}" preserveAspectRatio="none" aria-hidden="true">${dibujo}</svg>`
      : `<svg viewBox="0 0 ${W} ${L}" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(${W},0) rotate(90)">${dibujo}</g></svg>`;
  }
  const tipoDe = (n, idx) => (n === 5 ? "p" : n === 4 ? "a" : n === 3 ? (idx === 3 ? "s" : "c") : "l");
  function navesHTML(naves) {
    return naves.map((b) => `<div class="f-nave ${b.sel ? "sel" : ""} ${b.hund ? "hund" : ""}" style="left:${(b.x / N) * 100}%;top:${(b.y / N) * 100}%;width:${((b.h ? b.n : 1) / N) * 100}%;height:${((b.h ? 1 : b.n) / N) * 100}%">${naveSVG(b.n, b.h, tipoDe(b.n, b.idx), b.hund)}</div>`).join("");
  }

  App.util.css("flota", `
.f-mar{display:grid;grid-template-columns:repeat(${N},1fr);grid-template-rows:repeat(${N},1fr);gap:0;position:relative;overflow:hidden;border:3px solid #fff;border-radius:16px;padding:0;box-shadow:var(--sombra),inset 0 0 22px rgba(0,30,80,.45);aspect-ratio:1;width:100%;touch-action:manipulation;background:radial-gradient(circle at 30% 20%,#49b5e8,#1c6fc0 55%,#12489a);}
.f-mar::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 14px,rgba(255,255,255,.07) 14px 16px);pointer-events:none}
.f-nave{position:absolute;pointer-events:none;z-index:1;transition:filter .4s}
.f-nave svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(1px 3px 1.5px rgba(0,20,60,.55))}
.f-nave.sel{filter:drop-shadow(0 0 5px #ffc93c) drop-shadow(0 0 3px #ffc93c);z-index:2}
.f-nave.hund svg{filter:drop-shadow(0 0 3px #000) saturate(.4)}
.f-nave.hund::after{content:"";position:absolute;inset:-10%;background:radial-gradient(circle,rgba(30,30,30,.55),transparent 65%);animation:humo 2s infinite ease-in-out}
@keyframes humo{50%{opacity:.5;transform:scale(1.2)}}
.f-c{background:transparent;border-radius:0;position:relative;z-index:3;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.95rem;border:0;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.22);padding:0;font-family:inherit;color:var(--tinta);cursor:pointer;min-width:0}
.f-c.a::after,.f-c.auto::after{content:"";width:62%;height:62%;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:radial-gradient(circle,rgba(255,255,255,.45),transparent 70%);animation:onda .6s ease-out}
.f-c.auto::after{opacity:.35;border-width:1px;width:40%;height:40%}
@keyframes onda{from{transform:scale(.2);opacity:0}}
.f-c.t::after{content:"💥";font-size:1.25em;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4));animation:boom .45s cubic-bezier(.2,1.6,.4,1)}
.f-c.h::after{content:"🔥";font-size:1.1em;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
@keyframes boom{from{transform:scale(.1)}}
.f-c.ult{box-shadow:inset 0 0 0 3px var(--mostaza)}
.f-c.pend{animation:late .6s infinite;background:rgba(255,201,60,.5)}
.f-mar.bloq .f-c{cursor:default}
.f-mar.mini{width:62%;margin:0 auto;border-width:2px;border-radius:10px}
.f-mar.mini .f-c{font-size:.5rem}
.f-barcos{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0}
.f-barco{display:inline-flex;gap:2px;align-items:center;padding:3px 6px;border:0;box-shadow:0 2px 0 rgba(42,27,61,.2);border-radius:8px;background:var(--blanco);font-size:.75rem;font-weight:700}
.f-barco i{display:inline-block;width:8px;height:10px;background:#56607a;border-radius:2px}
.f-barco.hundido{opacity:.35;text-decoration:line-through}
.f-barco.hundido i{background:var(--tomate)}
.f-resumen{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.f-mar:not(.mini){max-width:max(220px,min(100%,calc(100dvh - 300px)));margin-left:auto;margin-right:auto}
@media (max-height:700px){#juego h2{font-size:1.3rem;margin:.1em 0}#juego .peq{font-size:.8rem}}
.f-otro{flex:none;width:96px;border:0;background:none;padding:0;cursor:pointer;font:inherit;color:#fff;display:flex;flex-direction:column;gap:3px;align-items:center}
.f-otro .f-mar.mini{width:96px;pointer-events:none;box-shadow:0 3px 0 rgba(42,27,61,.25)}
.f-otro span{font-size:.72rem;font-weight:800;text-shadow:0 1px 0 rgba(42,27,61,.3)}
.f-info{flex:1;min-width:0;color:var(--tinta);text-shadow:none}
.f-info b{display:block;font-size:1.35rem;line-height:1.1}
.f-info span{font-size:.88rem;font-weight:700}
.f-info .f-barcos{justify-content:flex-start;margin:6px 0 0;text-shadow:none}
.f-grande{margin:0 auto;width:100%}
.f-tit{display:flex;justify-content:space-between;align-items:baseline;margin:14px 0 6px;color:var(--tinta);text-shadow:none}
.f-tit .peq{opacity:.95}
.fin .f-tit{color:var(--tinta);text-shadow:none}
`);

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
          <div class="f-mar" id="f-mar">${navesHTML(S.flota.map((b, i) => ({ ...b, idx: i, sel: i === S.sel })))}${Array.from({ length: N * N }, (_, i) => {
            const x = i % N, y = Math.floor(i / N), b = mapa[k(x, y)];
            return `<button class="f-c ${b != null ? "barco" : ""} ${b != null && b === S.sel ? "sel" : ""}" data-x="${x}" data-y="${y}" aria-label="Casilla"></button>`;
          }).join("")}</div>
          <div class="fila" style="margin-top:10px"><button class="btn crece" id="f-azar">🎲 Al azar</button><button class="btn crece" id="f-girar" ${S.sel < 0 ? "disabled" : ""}>🔄 Girar</button></div>
          <div class="crece"></div>
          <button class="btn grande tomate" id="f-listo" style="margin-top:8px">⚓ ¡Listo!</button>`;
        const mar = ctx.el.querySelector("#f-mar");
        { const arr = mar.getBoundingClientRect().top + window.scrollY; const lado = Math.floor(Math.max(230, Math.min(ctx.el.clientWidth || 360, window.innerHeight - arr - 150))); mar.style.width = lado + "px"; mar.style.margin = "0 auto"; mar.style.flex = "none"; }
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
        return `<div class="f-mar ${bloqueado ? "bloq" : ""} ${mini ? "mini" : ""}" ${propio || mini ? "" : 'id="f-suyo"'}>${navesHTML(naves)}${Array.from({ length: N * N }, (_, i) => {
          const x = i % N, y = Math.floor(i / N), kk = k(x, y), t = tiros[kk];
          const cl = ["f-c", propio && mapa[kk] != null ? "barco" : "", t || "", ult === kk ? "ult" : "", !propio && S.pendiente === kk ? "pend" : ""].join(" ");
          return `<button class="${cl}" data-x="${x}" data-y="${y}" aria-label="Casilla ${x + 1}-${y + 1}" ${bloqueado ? "tabindex=-1" : ""}></button>`;
        }).join("")}</div>`;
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
            <div class="f-otro" id="f-otro" role="button" tabindex="0" aria-label="Cambiar de mar">${marHTML(verSuyo, true, true)}<span>${verSuyo ? "Tu flota" : "Mar de " + esc(rival)} ⇄</span></div>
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
