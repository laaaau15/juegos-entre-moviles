/* ============================================================
   Mosaico veloz — carrera de fichas deslizantes. Un tablero de 5×5
   con un hueco: desliza las fichas hasta que el cuadrado del centro
   (3×3) sea igual que el dibujo de muestra. Gana quien lo logre antes.
   Diseño propio. De 2 a 4 jugadores o solo contra la máquina.
   ============================================================ */
(function () {
  "use strict";
  const N = 5;
  const COL = [["#ff6b81", "#d6293f"], ["#6aa0ff", "#2f55cc"], ["#3fe0a0", "#0f9c7a"], ["#ffd966", "#e09a00"], ["#c3a3ff", "#7a4fdb"]];
  App.util.css("mosaico", `
.mo{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%}
.mo-top{display:flex;gap:12px;align-items:center;justify-content:center;width:100%}
.mo-muestra{background:#fff;border-radius:14px;padding:6px;box-shadow:0 4px 0 rgba(42,27,61,.2);text-align:center;font-weight:800;font-size:.68rem;flex:none}
.mo-muestra .g{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;margin-top:3px}
.mo-prog{flex:1;display:flex;flex-direction:column;gap:5px;min-width:0}
.mo-p{background:rgba(255,255,255,.6);border-radius:12px;padding:4px 8px;font-weight:800;font-size:.78rem;display:flex;align-items:center;gap:6px}
.mo-p .n{flex:none;width:68px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mo-p .b{flex:1;height:10px;background:rgba(42,27,61,.15);border-radius:6px;overflow:hidden}
.mo-p .b i{display:block;height:100%;background:linear-gradient(90deg,#1fd1a5,#4d7cff);border-radius:6px;transition:width .3s}
.mo-p b{flex:none;width:28px;text-align:right}
.mo-tab{touch-action:none;position:relative;background:#5a3a22;border-radius:16px;padding:5px;box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),0 5px 0 rgba(42,27,61,.28)}
.mo-f{position:absolute;border-radius:22%;transition:left .14s ease-out,top .14s ease-out;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),inset 0 3px 0 rgba(255,255,255,.45),0 3px 0 rgba(0,0,0,.35);cursor:pointer}
.mo-f::after{content:"";position:absolute;left:14%;top:12%;width:30%;height:22%;border-radius:50%;background:rgba(255,255,255,.55)}
.mo-z{position:absolute;border:3px solid #fff;border-radius:12px;pointer-events:none;box-shadow:0 0 0 2px rgba(255,255,255,.35)}
.mo-hueco{position:absolute;border-radius:22%;background:rgba(0,0,0,.28)}
.mo-cuenta{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:5rem;font-weight:800;color:#fff;text-shadow:0 4px 0 rgba(42,27,61,.4);background:rgba(90,58,34,.82);border-radius:16px;z-index:5}
.mo-info{text-align:center;font-weight:800;font-size:.85rem;color:var(--tinta);text-shadow:none;min-height:1.3em}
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
    // 24 fichas: 5 colores repartidos, mínimo 4 de cada uno
    for (let k = 0; k < 24; k++) cols.push(k % 5);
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
      "Arriba ves el <b>dibujo de muestra</b> (3×3). Tienes que conseguir ese dibujo <b>en el cuadrado central</b> del tablero (marcado con un borde blanco).",
      "Toca (o arrastra con el dedo) una ficha que esté en la misma fila o columna que el hueco y se desliza hacia él (si hay varias en medio, se mueven todas).",
      "Cada uno juega en su móvil a la vez: arriba ves cuántas fichas del dibujo lleva cada rival. <b>Gana quien lo complete primero.</b>",
      "Contra la máquina, ella también va avanzando: tienes que ser más rápido.",
    ],
    opciones: [{ id: "nivel", nombre: "Dificultad", valores: [[1, "Normal"], [0, "Fácil"], [2, "Difícil"]] }],
    preparar(op) { return { nivel: op.nivel == null ? 1 : +op.nivel, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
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
        const lado = Math.floor(Math.min(el.clientWidth || 360, window.innerHeight - top - 190));
        const cel = Math.floor((lado - 10) / N), gap = 3, paso = cel;
        const ancho = cel * N + 10;
        const mias = aciertos(S.tab, objetivo);
        const ficha = (i, v) => `<div class="mo-f" data-i="${i}" style="left:${5 + (i % N) * paso + 1}px;top:${5 + Math.floor(i / N) * paso + 1}px;width:${cel - 2}px;height:${cel - 2}px;background:linear-gradient(150deg,${COL[v][0]},${COL[v][1]})"></div>`;
        const filas = [{ id: yoId, n: mias }, ...rivales.map((p) => ({ id: p.id, n: S.prog[p.id] || 0 }))];
        el.innerHTML = `<div class="mo">
          <div class="mo-top">
            <div class="mo-muestra">MUESTRA<div class="g">${objetivo.map((v) => `<span style="display:block;width:22px;height:22px;border-radius:6px;background:linear-gradient(150deg,${COL[v][0]},${COL[v][1]});box-shadow:inset 0 -2px 0 rgba(0,0,0,.2)"></span>`).join("")}</div></div>
            <div class="mo-prog">${filas.map((f) => `<div class="mo-p"><span class="n">${ctx.esc(nombre(f.id))}</span><span class="b"><i style="width:${f.n / 9 * 100}%"></i></span><b>${f.n}/9</b></div>`).join("")}</div>
          </div>
          <div class="mo-tab" style="width:${ancho}px;height:${ancho}px">
            ${S.tab.map((v, i) => (v < 0 ? `<div class="mo-hueco" style="left:${5 + (i % N) * paso + 1}px;top:${5 + Math.floor(i / N) * paso + 1}px;width:${cel - 2}px;height:${cel - 2}px"></div>` : ficha(i, v))).join("")}
            <div class="mo-z" style="left:${5 + paso - 1}px;top:${5 + paso - 1}px;width:${paso * 3 + 2}px;height:${paso * 3 + 2}px"></div>
            ${cuenta > 0 ? `<div class="mo-cuenta">${cuenta}</div>` : ""}
          </div>
          <div class="mo-info">${S.fin ? "" : cuenta > 0 ? "¡Preparados!" : `${S.movs} movimientos`}</div>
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
