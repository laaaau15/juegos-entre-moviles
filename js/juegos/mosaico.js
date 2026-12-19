/* ============================================================
   Mosaico veloz — carrera de fichas deslizantes. Un tablero de 5×5
   con un hueco: desliza las fichas hasta que el cuadrado del centro
   (3×3) sea igual que el dibujo de muestra. Gana quien lo logre antes.
   Diseño propio. De 2 a 4 jugadores o solo contra la máquina.
   ============================================================ */
(function () {
  "use strict";
  const N = 5;
  /* Seis esmaltes mate en tonos cálidos: [color, canto oscuro, nombre] */
  const COL = [["#b4502a", "#7f3418", "terracota"], ["#d39a3a", "#946419", "miel"], ["#2e6f40", "#1b4527", "verde"],
    ["#2f4f7f", "#1c3354", "azul"], ["#8b7aa6", "#5c4d74", "lavanda"], ["#efe5d2", "#b9a585", "marfil"]];
  const NC = COL.length;
  const veta = "repeating-linear-gradient(93deg,rgba(60,30,10,.05) 0 1px,transparent 1px 6px,rgba(255,255,255,.035) 6px 7px,transparent 7px 11px)";
  window.MosaicoComun = { COL, veta }; // los 300 niveles en solitario (mosaico-niveles.js) usan los mismos esmaltes
  App.util.css("mosaico", `
.mo{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
.mo-top{display:flex;gap:10px;align-items:stretch;justify-content:center;width:100%}
/* «Muestra»: tarjetita de marfil con doble marco fino */
.mo-muestra{background:var(--marfil);color:var(--carbon);border-radius:12px;padding:8px 9px 9px;flex:none;text-align:center;
  box-shadow:inset 0 0 0 3px var(--marfil),inset 0 0 0 4px #c9b79b,inset 0 0 0 6px var(--marfil),inset 0 0 0 6.8px #dccdb6,0 4px 0 var(--canto),0 7px 12px rgba(42,29,21,.18)}
.mo-muestra .t{font-family:var(--titulo);font-weight:700;font-size:.72rem;letter-spacing:.14em;color:#5b4636;line-height:1}
.mo-muestra .g{display:grid;grid-template-columns:repeat(3,auto);gap:3px;margin-top:5px;padding:4px;border-radius:6px;background:#e9dcc6;box-shadow:inset 0 1px 2px rgba(42,29,21,.25)}
.mo-muestra .g span{display:block;width:24px;height:24px;border-radius:4px}
.mo-prog{flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:0}
.mo-p{background:var(--marfil);color:var(--carbon);border-radius:12px;padding:6px 10px;font-weight:800;font-size:.82rem;display:flex;align-items:center;gap:8px;
  box-shadow:inset 0 0 0 3px var(--marfil),inset 0 0 0 4px var(--marco),0 3px 0 var(--canto)}
.mo-p .n{flex:0 1 auto;min-width:0;max-width:45%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mo-p .b{flex:1;min-width:30px;height:9px;background:#e6d9c4;border-radius:6px;overflow:hidden;box-shadow:inset 0 1px 2px rgba(42,29,21,.25)}
.mo-p .b i{display:block;height:100%;background:linear-gradient(#3d8452,var(--tapete));border-radius:6px;transition:width .3s}
.mo-p b{flex:none;text-align:right;font-variant-numeric:tabular-nums}
/* tablero: marco de nogal con cantoneras de latón y fondo hundido */
.mo-tab{touch-action:none;position:relative;border-radius:14px;
  background:${veta},linear-gradient(135deg,#6b4428,#4a2c17 30%,#5e3a20 55%,#3f2513 80%,#55341c);
  box-shadow:inset 0 1px 0 rgba(255,220,170,.25),inset 0 -2px 0 rgba(0,0,0,.35),0 6px 0 #2e1a0d,0 12px 20px rgba(42,29,21,.3)}
.mo-pozo{position:absolute;border-radius:7px;background:radial-gradient(ellipse at 50% 40%,#3a2414,#22140a 75%);
  box-shadow:inset 0 3px 8px rgba(0,0,0,.65),inset 0 0 0 1px rgba(0,0,0,.6),0 1px 0 rgba(255,220,170,.2)}
.mo-esq{position:absolute;width:22px;height:22px;pointer-events:none;border:0 solid #c9a24a;filter:drop-shadow(0 1px 0 #6e4f18)}
.mo-esq.a{left:-1px;top:-1px;border-width:4px 0 0 4px;border-radius:14px 0 0 0}
.mo-esq.b{right:-1px;top:-1px;border-width:4px 4px 0 0;border-radius:0 14px 0 0}
.mo-esq.c{left:-1px;bottom:-1px;border-width:0 0 4px 4px;border-radius:0 0 0 14px}
.mo-esq.d{right:-1px;bottom:-1px;border-width:0 4px 4px 0;border-radius:0 0 14px 0}
/* ficha: madera biselada con esmalte mate, borde interior y sombra sólida */
.mo-f{position:absolute;border-radius:12%;transition:left .14s ease-out,top .14s ease-out;cursor:pointer;
  background:linear-gradient(170deg,rgba(255,255,255,.08),rgba(0,0,0,.07)),${veta},var(--c);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -3px 0 rgba(0,0,0,.18),0 3px 0 var(--o),0 4px 3px rgba(0,0,0,.35)}
.mo-f::after{content:"";position:absolute;inset:9%;border-radius:8%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.07),0 1px 0 rgba(255,255,255,.1);pointer-events:none}
.mo-muestra .g span{background:linear-gradient(170deg,rgba(255,255,255,.08),rgba(0,0,0,.07)),var(--c);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15),0 2px 0 var(--o)}
.mo-hueco{position:absolute;border-radius:12%;background:#1a0f07;box-shadow:inset 0 4px 8px rgba(0,0,0,.7),inset 0 -1px 0 rgba(255,220,170,.08)}
/* zona objetivo 3×3: marco de latón que va por las juntas, sin tapar fichas */
.mo-z{position:absolute;box-sizing:border-box;pointer-events:none;z-index:2;border:var(--g,4px) solid #c9a24a;
  border-image:linear-gradient(135deg,#e8cf86,#b68c35 35%,#f0d995 55%,#9c7428) 1;
  box-shadow:0 0 0 .5px rgba(60,40,10,.6)}
.mo-cuenta{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--titulo);font-size:5rem;font-weight:700;color:var(--marfil);text-shadow:0 4px 0 rgba(0,0,0,.4);background:rgba(42,24,12,.82);border-radius:14px;z-index:5}
.mo-info{display:flex;align-items:center;gap:6px;justify-content:center;font-weight:800;font-size:.9rem;color:var(--tinta);text-shadow:none;min-height:1.3em}
.mo-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.mo-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  const idx = (r, c) => r * N + c;
  /** desliza hacia el hueco desde la casilla i (todas las fichas de la línea). Devuelve true si se movió. */
  function desliza(tab, i) {
    const h = tab.indexOf(-1), r = Math.floor(i / N), c = i % N, hr = Math.floor(h / N), hc = h % N;
    if (i === h || (r !== hr && c !== hc)) return false;
    const dr = Math.sign(hr - r), dc = Math.sign(hc - c);
    let rr = hr, cc = hc;
    while (rr !== r || cc !== c) { tab[idx(rr, cc)] = tab[idx(rr - dr, cc - dc)]; rr -= dr; cc -= dc; }
    tab[i] = -1;
    return true;
  }
  const centro = [];
  for (let r = 1; r <= 3; r++) for (let c = 1; c <= 3; c++) centro.push(idx(r, c));
  const aciertos = (tab, objetivo) => centro.reduce((a, i, k) => a + (tab[i] === objetivo[k] ? 1 : 0), 0);

  function generar(seed, nivel) {
    const r = rng(seed), cols = [];
    // 24 fichas: 6 colores, 4 de cada uno
    for (let k = 0; k < 24; k++) cols.push(k % NC);
    for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
    const tab = [...cols.slice(0, 24), -1]; // hueco abajo a la derecha
    const objetivo = centro.map((i) => tab[i]);
    // se desordena con movimientos legales: siempre tiene solución
    const pasos = nivel === 2 ? 90 : nivel === 0 ? 30 : 55;
    let ant = -1;
    for (let k = 0; k < pasos || aciertos(tab, objetivo) > 3; k++) {
      const h = tab.indexOf(-1), hr = Math.floor(h / N), hc = h % N, op = [];
      if (hr > 0) op.push(idx(hr - 1, hc)); if (hr < N - 1) op.push(idx(hr + 1, hc));
      if (hc > 0) op.push(idx(hr, hc - 1)); if (hc < N - 1) op.push(idx(hr, hc + 1));
      const v = op.filter((x) => x !== ant), e = v[Math.floor(r() * v.length)];
      ant = h; desliza(tab, e);
      if (k > 400) break;
    }
    return { tab, objetivo };
  }

  App.registrar({
    id: "mosaico",
    solo: true,
    jugadores: [2, 4],
    nombre: "Mosaico veloz",
    icono: "\u25A6",
    color: "linear-gradient(140deg,#3fe0a0,#4d7cff)",
    desc: "Carrera de fichas: copia el dibujo antes que nadie.",
    reglas: [
      "Todos tenéis <b>el mismo tablero de 5×5</b> con 24 fichas de colores y un hueco.",
      "Arriba ves el <b>dibujo de muestra</b> (3×3). Tienes que conseguir ese dibujo <b>en el cuadrado central</b> del tablero (marcado con un marco dorado).",
      "Toca (o arrastra con el dedo) una ficha que esté en la misma fila o columna que el hueco y se desliza hacia él (si hay varias en medio, se mueven todas).",
      "Cada uno juega en su móvil a la vez: arriba ves cuántas fichas del dibujo lleva cada rival. <b>Gana quien lo complete primero.</b>",
      "Contra la máquina, ella también va avanzando: tienes que ser más rápido.",
      "<b>Yo solo: 300 niveles</b>. Sin rival: cada nivel es un tablero con solución. Empieza fácil (tableros pequeños casi resueltos) y se complica. Un cronómetro empieza en tu primer movimiento: <b>3 estrellas</b> si vas rápido, 2 con calma y 1 si lo terminas. Al superar un nivel se abre el siguiente. En los últimos aparecen <b>fichas con candado</b> que no se pueden mover.",
    ],
    opciones: [
      { id: "modo", nombre: "Modo de juego", valores: [["carrera", "Carrera"], ["niveles", "Yo solo: 300 niveles"]] },
      { id: "nivel", nombre: "Dificultad de la carrera", valores: [[1, "Normal"], [0, "Fácil"], [2, "Difícil"]] },
    ],
    preparar(op) { return { modo: op.modo === "niveles" ? "niveles" : "carrera", nivel: op.nivel == null ? 1 : +op.nivel, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      if (ctx.config.modo === "niveles" && window.MosaicoUI) return window.MosaicoUI.niveles(ctx);
      const jug = ctx.jugadores, yoId = ctx.yo.id;
      const base = generar(ctx.config.seed, ctx.config.nivel);
      let S = ctx.estado && ctx.estado.seed === ctx.config.seed ? ctx.estado : { seed: ctx.config.seed, tab: base.tab.slice(), movs: 0, t0: Date.now(), prog: {}, fin: null };
      const objetivo = base.objetivo;
      let ultimoGesto = 0, vivo = true, cuenta = ctx.estado ? 0 : 3, tc = null, tb = null;
      const guarda = () => ctx.guardar(S);
      const rivales = ctx.solo ? [{ id: "bot", nombre: "Máquina" }] : jug.filter((p) => p.id !== yoId);
      const nombre = (id) => (id === yoId ? "Tú" : (rivales.find((p) => p.id === id) || {}).nombre || "Rival");

      function termina(ganador) {
        if (S.fin) return;
        S.fin = { ganador, ms: Date.now() - S.t0 };
        if (!ctx.solo && jug.length === 2) S.fin.marcador = ctx.marcador(ganador === yoId);
        else if (!ctx.solo) S.fin.marcador = ctx.marcadorN([ganador]);
        guarda();
        if (ganador === yoId) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); } else ctx.sonido.pierde();
        pintar();
      }
      function bot() {
        if (!ctx.solo || S.fin || cuenta > 0 || !vivo) return;
        // la máquina completa las 9 casillas en ~70/95/130 s según el nivel
        const total = ctx.config.nivel === 0 ? 130 : ctx.config.nivel === 2 ? 70 : 95;
        tb = setTimeout(() => {
          tb = null; if (!vivo || S.fin) return;
          const sube = Math.random() < 0.8 ? 1 : 0;
          S.prog.bot = Math.min(9, (S.prog.bot || 0) + sube);
          if (S.prog.bot >= 9) return termina("bot");
          guarda(); pintar(); bot();
        }, (total / 11) * 1000 * (0.6 + Math.random() * 0.8));
      }

      function mueve(i) {
        if (S.fin || cuenta > 0) return;
        if (!desliza(S.tab, i)) { ctx.sonido.mal(); return; }
        S.movs++; ctx.sonido.toc();
        const n = aciertos(S.tab, objetivo);
        S.prog[yoId] = n;
        if (!ctx.solo) ctx.enviar({ t: "p", n });
        guarda();
        if (n === 9) { if (!ctx.solo) ctx.enviar({ t: "fin" }); termina(yoId); } else pintar();
      }

      ctx.alRecibir((m, de) => {
        if (m.t === "p") { S.prog[de] = m.n; guarda(); pintar(); }
        else if (m.t === "fin") {
          // si los dos terminan a la vez, gana el que va antes en la lista de la sala
          if (S.fin && S.fin.ganador === yoId && jug.findIndex((p) => p.id === de) < jug.findIndex((p) => p.id === yoId)) { S.fin = null; }
          termina(de);
        }
      });

      function pintar() {
        if (!vivo) return;
        const el = ctx.el;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const lado = Math.floor(Math.min(el.clientWidth || 360, 520, window.innerHeight - top - 190));
        const M = Math.max(10, Math.round(lado * 0.04)); // grosor del marco de nogal
        const pad = 4, cel = Math.floor((lado - 2 * M - 2 * pad) / N), g = cel >= 60 ? 6 : 5;
        const pozo = cel * N + 2 * pad, ancho = pozo + 2 * M;
        const pos = (i) => `left:${pad + (i % N) * cel + g / 2}px;top:${pad + Math.floor(i / N) * cel + g / 2}px;width:${cel - g}px;height:${cel - g}px`;
        const tinte = (v) => `--c:${COL[v][0]};--o:${COL[v][1]}`;
        const mias = aciertos(S.tab, objetivo);
        const ficha = (i, v) => `<div class="mo-f" data-i="${i}" style="${pos(i)};${tinte(v)}"></div>`;
        const filas = [{ id: yoId, n: mias }, ...rivales.map((p) => ({ id: p.id, n: S.prog[p.id] || 0 }))];
        el.innerHTML = `<div class="mo">
          <div class="mo-top">
            <div class="mo-muestra" role="img" aria-label="Muestra: ${objetivo.map((v) => COL[v][2]).join(", ")}"><div class="t" aria-hidden="true">MUESTRA</div><div class="g">${objetivo.map((v) => `<span style="${tinte(v)}"></span>`).join("")}</div></div>
            <div class="mo-prog">${filas.map((f) => `<div class="mo-p"><span class="n">${ctx.esc(nombre(f.id))}</span><span class="b"><i style="width:${f.n / 9 * 100}%"></i></span><b>${f.n}/9</b></div>`).join("")}</div>
          </div>
          <div class="mo-tab" style="width:${ancho}px;height:${ancho}px">
            <i class="mo-esq a"></i><i class="mo-esq b"></i><i class="mo-esq c"></i><i class="mo-esq d"></i>
            <div class="mo-pozo" style="left:${M}px;top:${M}px;width:${pozo}px;height:${pozo}px">
            ${S.tab.map((v, i) => (v < 0 ? `<div class="mo-hueco" style="${pos(i)}"></div>` : ficha(i, v))).join("")}
            <div class="mo-z" style="--g:${g - 1}px;left:${pad + cel - (g - 1) / 2}px;top:${pad + cel - (g - 1) / 2}px;width:${cel * 3 + g - 1}px;height:${cel * 3 + g - 1}px"></div>
            </div>
            ${cuenta > 0 ? `<div class="mo-cuenta">${cuenta}</div>` : ""}
          </div>
          <div class="mo-info">${S.fin ? "" : cuenta > 0 ? "¡Preparados!" : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>${S.movs} ${S.movs === 1 ? "movimiento" : "movimientos"}`}</div>
        </div>
        ${S.fin ? `<div class="mo-fin"><div class="tarjeta col" style="gap:8px">
          <h2>${S.fin.ganador === yoId ? "¡Has ganado!" : `Gana ${ctx.esc(nombre(S.fin.ganador))}`}</h2>
          <p class="peq" style="margin:0">${S.fin.ganador === yoId ? `En ${Math.round(S.fin.ms / 1000)} segundos y ${S.movs} movimientos.` : "¡La próxima será tuya!"}</p>
          ${S.fin.marcador ? `<p class="peq" style="margin:0">Marcador: ${jug.length === 2 ? `tú ${S.fin.marcador.yo} · ${ctx.esc(nombre(rivales[0].id))} ${S.fin.marcador.el}` : jug.map((p) => `${p.id === yoId ? "tú" : ctx.esc(p.nombre)} ${S.fin.marcador[p.id] || 0}`).join(" · ")}` : ""}
          <div class="fila"><button class="btn crece" id="mo-menu">Otro juego</button><button class="btn tomate crece" id="mo-otra">Revancha</button></div></div></div>` : ""}`;
        // tocar la ficha, o arrastrarla con el dedo hacia el hueco
        el.querySelectorAll(".mo-f").forEach((f) => (f.onclick = () => { if (Date.now() - ultimoGesto < 350) return; mueve(+f.dataset.i); }));
        const tab = el.querySelector(".mo-tab");
        let ini = null;
        tab.onpointerdown = (ev) => { const f = ev.target.closest(".mo-f"); ini = f ? { i: +f.dataset.i, x: ev.clientX, y: ev.clientY } : null; };
        tab.onpointermove = (ev) => {
          if (!ini || S.fin || cuenta > 0) return;
          const dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < cel * 0.3) return;
          const h = S.tab.indexOf(-1), r = Math.floor(ini.i / N), c = ini.i % N, hr = Math.floor(h / N), hc = h % N;
          const horiz = Math.abs(dx) > Math.abs(dy);
          const bien = horiz ? r === hr && Math.sign(hc - c) === Math.sign(dx) : c === hc && Math.sign(hr - r) === Math.sign(dy);
          const i = ini.i; ini = null; ultimoGesto = Date.now();
          if (bien) mueve(i); else ctx.sonido.mal();
        };
        tab.onpointerup = tab.onpointercancel = () => { ini = null; };
        const m = el.querySelector("#mo-menu"); if (m) m.onclick = () => ctx.menu();
        const o = el.querySelector("#mo-otra"); if (o) o.onclick = () => ctx.otraVez();
      }

      function tic() {
        if (!vivo || cuenta <= 0) return;
        tc = setTimeout(() => { cuenta--; if (cuenta === 0) { S.t0 = Date.now(); guarda(); bot(); } else ctx.sonido.toc(); pintar(); tic(); }, 900);
      }
      const rd = () => pintar();
      window.addEventListener("resize", rd);
      pintar(); tic(); if (cuenta === 0) bot();
      return () => { vivo = false; clearTimeout(tc); clearTimeout(tb); window.removeEventListener("resize", rd); };
    },
  });
})();
