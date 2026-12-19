/* ============================================================
   Mosaico veloz — modo «Yo solo»: 300 niveles. Sin rival ni red.
   Los niveles salen de js/juegos/mosaico-logica.js (siempre iguales).
   Progreso en localStorage "jm_mosaico_niveles":
     {abierto, ult, est:{nivel:estrellas}, rec:{nivel:segundos}}
   El cronómetro arranca con el primer movimiento.
   ============================================================ */
(function () {
  "use strict";
  const ML = window.MosaicoLogica, CM = window.MosaicoComun;
  if (!ML || !CM) return;
  const { COL, veta } = CM;
  const UI = (n, c) => (window.Iconos ? Iconos.ui(n, c || "") : "");
  const LSK = "jm_mosaico_niveles";
  const base = () => ({ abierto: 1, ult: 1, est: {}, rec: {} });
  const prog = () => { try { return Object.assign(base(), JSON.parse(localStorage.getItem(LSK)) || {}); } catch (e) { return base(); } };
  const guardaProg = (p) => { try { localStorage.setItem(LSK, JSON.stringify(p)); } catch (e) {} };
  const reloj = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const starSVG = (si) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${si ? "#e8a83a" : "#e6d9c6"}" stroke="${si ? "#8f6428" : "#b8a68e"}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

  App.util.css("mosaico-niveles", `
.mn-st{flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:0}
.mn-c{background:var(--marfil);color:var(--carbon);border-radius:12px;padding:6px 10px;display:flex;align-items:center;gap:8px;line-height:1.15;
  box-shadow:inset 0 0 0 3px var(--marfil),inset 0 0 0 4px var(--marco),0 3px 0 var(--canto)}
.mn-c b{font-family:var(--titulo);font-size:1.05rem;white-space:nowrap}
.mn-c small{font-weight:800;font-size:.76rem;color:#5b4636;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mn-c .d{margin-left:auto;text-align:right;display:flex;flex-direction:column;align-items:flex-end;min-width:0}
.mn-c .rel{font-weight:800;font-variant-numeric:tabular-nums;font-size:1.15rem}
.mn-c svg.ic{width:18px;height:18px;flex:none}
.mn-info{display:flex;align-items:center;gap:8px;justify-content:center;font-weight:800;font-size:.86rem;color:var(--tinta);min-height:1.3em;flex-wrap:wrap}
.mn-info .e{display:inline-flex;align-items:center;gap:2px}.mn-info .e svg{width:14px;height:14px}
.mn-bot{display:flex;gap:8px;width:100%;max-width:520px}
.mn-bot .btn{flex:1;min-height:44px;padding:6px 8px;font-size:.92rem;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.mn-bot .btn svg{width:18px;height:18px}
.mo-f.bloq{background:linear-gradient(170deg,rgba(255,255,255,.06),rgba(0,0,0,.12)),${veta},#51443a;cursor:not-allowed;display:flex;align-items:center;justify-content:center;
  --o:#2b221b}
.mo-f.bloq svg{width:46%;height:46%;color:#d8b45c;filter:drop-shadow(0 1px 0 rgba(0,0,0,.5))}
.mo-f:focus-visible{outline:3px solid #fff;outline-offset:-3px;z-index:3}
.mo-f.mal{animation:mnMal .4s}
@keyframes mnMal{0%,100%{transform:none}25%{transform:translateX(-3px)}50%{transform:translateX(3px)}75%{transform:translateX(-2px)}}
.mn-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.mn-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.mn-fin h2{margin:0}
.mn-estr{display:flex;justify-content:center;gap:4px}.mn-estr svg{width:38px;height:38px}
.mn-niv .tarjeta{max-width:440px;width:calc(100% - 20px);max-height:88vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box}
.mn-niv .chips{justify-content:center;gap:6px;flex:none}
.mn-niv .chip{padding:7px 10px;font-size:.84rem}
.mn-grid{display:grid;min-height:0;flex:1;grid-template-columns:repeat(5,1fr);gap:7px;overflow:auto;padding:4px 2px 6px}
.mn-grid button{all:unset;box-sizing:border-box;min-height:52px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--marco),0 3px 0 var(--canto);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:1.05rem;cursor:pointer;color:var(--tinta)}
.mn-grid button.hecho{background:#e4efd9}
.mn-grid button.aqui{box-shadow:inset 0 0 0 3px #b4502a,0 3px 0 var(--canto)}
.mn-grid button[disabled]{cursor:default;background:#ece3d6;color:#6d5a49}
.mn-grid button:focus-visible{outline:3px solid #2a1d15}
.mn-grid small{display:flex;gap:1px;height:12px}
.mn-grid small svg{width:12px;height:12px}
@media (max-height:700px){.mn-bot .btn{min-height:40px}.mn-c{padding:4px 9px}}
@media (prefers-reduced-motion:reduce){.mo-f.mal{animation:none}.mo-f{transition:none}}
`);

  function niveles(ctx) {
    const el = ctx.el;
    let P = prog(), vivo = true, ultimoGesto = 0, tic = null, ultTic = Date.now(), niv = null, S = null, selAbierto = null;

    function cargar(n, previo) {
      n = Math.max(1, Math.min(ML.TOTAL, n));
      niv = ML.nivel(n);
      S = previo && previo.nivel === n && Array.isArray(previo.tab) && previo.tab.length === niv.tab.length
        ? previo : { modo: "niveles", nivel: n, tab: niv.tab.slice(), movs: 0, t: 0, ini: false, fin: null };
      P.ult = n; guardaProg(P);
      guarda(); pintar();
    }
    const guarda = () => ctx.guardar(S);
    const total = () => niv.m * niv.m;

    function mueve(i) {
      if (S.fin) return;
      if (S.tab[i] === -2) { ctx.sonido.mal(); sacude(i); return; }
      if (!ML.desliza(S.tab, niv.B, i)) { ctx.sonido.mal(); return; }
      S.movs++; ctx.sonido.toc();
      if (!S.ini) { S.ini = true; ultTic = Date.now(); }
      if (ML.aciertos(S.tab, niv.region, niv.objetivo) === total()) return gana();
      guarda(); pintar();
    }
    const sacude = (i) => { const f = el.querySelector(`.mo-f[data-i="${i}"]`); if (f) { f.classList.remove("mal"); void f.offsetWidth; f.classList.add("mal"); } };

    function gana() {
      const seg = Math.round(S.t * 10) / 10, e = ML.estrellas(niv, S.t);
      P = prog();
      const rec = P.rec[niv.n], nuevo = rec == null || seg < rec;
      if (nuevo) P.rec[niv.n] = seg;
      P.est[niv.n] = Math.max(P.est[niv.n] || 0, e);
      P.abierto = Math.max(P.abierto, Math.min(ML.TOTAL, niv.n + 1));
      guardaProg(P);
      S.fin = { seg, est: e, nuevo, rec: P.rec[niv.n] };
      guarda(); ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); pintar();
    }

    function pintar() {
      if (!vivo || !niv) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const B = niv.B, N = B;
      const lado = Math.floor(Math.min(el.clientWidth || 360, 520, window.innerHeight - top - 235));
      const M = Math.max(10, Math.round(lado * 0.04));
      const pad = 4, cel = Math.floor((lado - 2 * M - 2 * pad) / N), g = cel >= 60 ? 6 : 5;
      const pozo = cel * N + 2 * pad, ancho = pozo + 2 * M;
      const pos = (i) => `left:${pad + (i % N) * cel + g / 2}px;top:${pad + Math.floor(i / N) * cel + g / 2}px;width:${cel - g}px;height:${cel - g}px`;
      const tinte = (v) => `--c:${COL[v][0]};--o:${COL[v][1]}`;
      const [tramoNombre] = ML.TRAMOS[ML.tramoDe(niv.n)];
      const rec = P.rec[niv.n], cm = niv.m === 2 ? 30 : 24;
      const ficha = (i, v) => v === -2
        ? `<div class="mo-f bloq" data-i="${i}" style="${pos(i)}" role="img" aria-label="Ficha bloqueada">${UI("candado")}</div>`
        : `<div class="mo-f" data-i="${i}" style="${pos(i)};${tinte(v)}" role="button" tabindex="0" aria-label="Ficha ${COL[v][2]}, fila ${Math.floor(i / N) + 1}, columna ${(i % N) + 1}"></div>`;
      const off = niv.off, zona = niv.m * cel + g - 1;
      el.innerHTML = `<div class="mo mn">
        <div class="mo-top">
          <div class="mo-muestra" role="img" aria-label="Muestra: ${niv.objetivo.map((v) => COL[v][2]).join(", ")}"><div class="t" aria-hidden="true">MUESTRA</div><div class="g" style="grid-template-columns:repeat(${niv.m},auto)">${niv.objetivo.map((v) => `<span style="${tinte(v)};width:${cm}px;height:${cm}px"></span>`).join("")}</div></div>
          <div class="mn-st">
            <div class="mn-c"><b>Nivel ${niv.n}</b><small>${tramoNombre} · ${B}×${B}</small></div>
            <div class="mn-c">${UI("reloj")}<span class="rel" id="mn-rel" role="timer" aria-label="Tiempo">${reloj(S.t)}</span><span class="d"><small>${rec != null ? "Récord " + reloj(rec) : "Sin récord"}</small></span></div>
          </div>
        </div>
        <div class="mo-tab" style="width:${ancho}px;height:${ancho}px">
          <i class="mo-esq a"></i><i class="mo-esq b"></i><i class="mo-esq c"></i><i class="mo-esq d"></i>
          <div class="mo-pozo" style="left:${M}px;top:${M}px;width:${pozo}px;height:${pozo}px">
          ${S.tab.map((v, i) => (v === -1 ? `<div class="mo-hueco" style="${pos(i)}"></div>` : ficha(i, v))).join("")}
          <div class="mo-z" style="--g:${g - 1}px;left:${pad + off * cel - (g - 1) / 2}px;top:${pad + off * cel - (g - 1) / 2}px;width:${zona}px;height:${zona}px"></div>
          </div>
        </div>
        <div class="mn-info" aria-live="polite"><span>${S.movs} ${S.movs === 1 ? "movimiento" : "movimientos"}</span><span class="e" aria-label="3 estrellas por debajo de ${reloj(niv.obj)}">${starSVG(true)}${reloj(niv.obj)}</span></div>
        <div class="mn-bot"><button class="btn" id="mn-reini">${UI("revancha")} Reiniciar</button><button class="btn tomate" id="mn-niv">${UI("puzle")} Niveles</button></div>
      </div>
      ${S.fin ? `<div class="mn-fin"><div class="tarjeta col" style="gap:8px" role="status">
        <h2>¡Nivel ${niv.n} superado!</h2>
        <div class="mn-estr" role="img" aria-label="${S.fin.est} de 3 estrellas">${[0, 1, 2].map((i) => starSVG(i < S.fin.est)).join("")}</div>
        <p class="peq" style="margin:0">${reloj(S.fin.seg)} y ${S.movs} movimientos${S.fin.nuevo ? " · <b>¡récord nuevo!</b>" : ` · récord ${reloj(S.fin.rec)}`}</p>
        <div class="fila"><button class="btn crece" id="mn-rep">Repetir</button>${niv.n < ML.TOTAL ? `<button class="btn tomate crece" id="mn-sig">Nivel ${niv.n + 1}</button>` : `<button class="btn tomate crece" id="mn-niv2">Niveles</button>`}</div></div></div>` : ""}`;
      engancha(cel);
    }

    function engancha(cel) {
      const B = niv.B;
      const f0 = (id, fn) => { const b = el.querySelector(id); if (b) b.onclick = fn; };
      el.querySelectorAll(".mo-f").forEach((f) => {
        f.onclick = () => { if (Date.now() - ultimoGesto < 350) return; mueve(+f.dataset.i); };
        f.onkeydown = (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); const i = f.dataset.i; mueve(+i); const n = el.querySelector(`.mo-f[data-i="${i}"]`); if (n) n.focus(); } };
      });
      const tab = el.querySelector(".mo-tab");
      let ini = null;
      tab.onpointerdown = (ev) => { const f = ev.target.closest(".mo-f"); ini = f ? { i: +f.dataset.i, x: ev.clientX, y: ev.clientY } : null; };
      tab.onpointermove = (ev) => {
        if (!ini || S.fin) return;
        const dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < cel * 0.3) return;
        const h = S.tab.indexOf(-1), r = Math.floor(ini.i / B), c = ini.i % B, hr = Math.floor(h / B), hc = h % B;
        const horiz = Math.abs(dx) > Math.abs(dy);
        const bien = horiz ? r === hr && Math.sign(hc - c) === Math.sign(dx) : c === hc && Math.sign(hr - r) === Math.sign(dy);
        const i = ini.i; ini = null; ultimoGesto = Date.now();
        if (bien) mueve(i); else { ctx.sonido.mal(); if (S.tab[i] === -2) sacude(i); }
      };
      tab.onpointerup = tab.onpointercancel = () => { ini = null; };
      f0("#mn-reini", () => { cargar(niv.n); });
      f0("#mn-niv", selector); f0("#mn-niv2", selector);
      f0("#mn-rep", () => cargar(niv.n));
      f0("#mn-sig", () => cargar(niv.n + 1));
    }

    /* ---------- selector de niveles, por tramos de 50 ---------- */
    function selector() {
      if (selAbierto) return;
      P = prog();
      const v = document.createElement("div");
      selAbierto = v;
      v.className = "velo mn-niv"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Elegir nivel");
      let tramo = ML.tramoDe(niv.n);
      const cierra = () => { v.remove(); selAbierto = null; };
      const rejilla = () => {
        const [, a, z] = ML.TRAMOS[tramo];
        let h = "";
        for (let n = a; n <= z; n++) {
          const ab = n <= P.abierto, e = P.est[n] || 0;
          h += `<button data-n="${n}" class="${e ? "hecho" : ""} ${n === niv.n ? "aqui" : ""}" ${ab ? "" : "disabled"} aria-label="Nivel ${n}${ab ? (e ? `, ${e} estrellas` : "") : ", bloqueado"}">${n}<small>${ab ? (e ? [0, 1, 2].map((i) => starSVG(i < e)).join("") : "") : UI("candado")}</small></button>`;
        }
        return h;
      };
      const pinta = () => {
        const hechos = (a, z) => { let k = 0; for (let n = a; n <= z; n++) if (P.est[n]) k++; return k; };
        v.innerHTML = `<div class="tarjeta"><h2 style="margin:0">Niveles</h2>
          <div class="chips">${ML.TRAMOS.map(([t, a, z], i) => `<button class="chip" data-t="${i}" aria-pressed="${i === tramo}">${t} <small>${hechos(a, z)}/${z - a + 1}</small></button>`).join("")}</div>
          <div class="mn-grid">${rejilla()}</div>
          <button class="btn" id="mn-cierra">Cerrar</button></div>`;
        v.querySelectorAll("[data-t]").forEach((c) => (c.onclick = () => { tramo = +c.dataset.t; pinta(); const f = v.querySelector(`[data-t="${tramo}"]`); if (f) f.focus(); }));
        v.querySelectorAll("[data-n]").forEach((c) => (c.onclick = () => { cierra(); cargar(+c.dataset.n); }));
        v.querySelector("#mn-cierra").onclick = cierra;
      };
      v.addEventListener("click", (e) => { if (e.target === v) cierra(); });
      v.addEventListener("keydown", (e) => { if (e.key === "Escape") cierra(); });
      pinta();
      document.body.appendChild(v);
      const f = v.querySelector(".mn-grid .aqui") || v.querySelector(".mn-grid button:not([disabled])"); if (f) f.focus();
    }

    // cronómetro: cuenta solo desde el primer movimiento y con la pantalla visible
    tic = setInterval(() => {
      const ahora = Date.now(), dt = (ahora - ultTic) / 1000; ultTic = ahora;
      if (!vivo || !S || !S.ini || S.fin || document.visibilityState !== "visible") return;
      S.t += Math.min(dt, 1);
      const r = el.querySelector("#mn-rel"); if (r) r.textContent = reloj(S.t);
      if (Math.floor(S.t) % 5 === 0) guarda();
    }, 250);
    const rd = () => pintar();
    window.addEventListener("resize", rd);
    const e0 = ctx.estado && ctx.estado.modo === "niveles" ? ctx.estado : null;
    cargar(e0 ? e0.nivel : Math.min(P.ult || 1, P.abierto), e0);
    // pruebas: permite saltar de nivel y ver el estado
    window.MosaicoUI.debug = { cargar, estado: () => ({ S, niv, P: prog() }), mueve };
    return () => { vivo = false; clearInterval(tic); window.removeEventListener("resize", rd); if (selAbierto) selAbierto.remove(); };
  }

  window.MosaicoUI = Object.assign(window.MosaicoUI || {}, { niveles });
})();
