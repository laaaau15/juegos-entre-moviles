/* ============================================================
   El Caso del Relojero — deducción lógica al estilo «Murdle».
   Cada caso trae unas pistas en español y una matriz cruzada
   Sospechosos × Lugares × Objetos; hay una única solución y se
   llega a ella solo con lógica. 250 casos fijos (datos/relojero.js,
   generados con tools/gen-relojero.js y verificados con el solver
   de js/juegos/relojero-logica.js). Solo, o carrera de 2 a 4 móviles
   con el mismo caso.
   ============================================================ */
(function () {
  "use strict";
  const RL = window.RelojeroLogica, CASOS = window.RELOJERO_CASOS || [];
  const IR = window.Iconos && Iconos.relojero;
  if (!RL || !CASOS.length || !IR) return;
  const TOT = CASOS.length;
  const UI = (n, c) => (window.Iconos ? Iconos.ui(n, c || "") : "");
  const BQ = window.Iconos && Iconos.bosque;

  // [artículo, nombre, nombre corto para las cabeceras]
  const SOS = [["la", "Condesa"], ["el", "Mayor"], ["el", "Chef"], ["el", "Jardinero", "Jardin."], ["la", "Doctora"], ["el", "Mayordomo", "Mayord."], ["la", "Pintora"], ["el", "Notario"]];
  const LUG = [["la", "Biblioteca", "Biblio.", "Biblio."], ["el", "Jardín", "Jardín", "Jardín"], ["el", "Estudio", "Estudio", "Estud."], ["la", "Cocina", "Cocina", "Cocina"], ["la", "Bodega", "Bodega", "Bodega"], ["el", "Invernadero", "Inverna.", "Inver."], ["el", "Salón", "Salón", "Salón"], ["el", "Taller", "Taller", "Taller"]];
  const OBJ = [["la", "Llave", "Llave", "Llave"], ["el", "Candelabro", "Candel.", "Cand."], ["la", "Carta", "Carta", "Carta"], ["el", "Reloj", "Reloj", "Reloj"], ["el", "Maletín", "Maletín", "Malet."], ["el", "Paraguas", "Paragu.", "Parag."], ["el", "Frasco", "Frasco", "Frasco"], ["la", "Brújula", "Brújula", "Brúj."]];
  const ICO = { S: (i, c) => IR.sos(i, c), L: (i, c) => IR.lug(i, c), O: (i, c) => IR.obj(i, c) };
  const TRAMOS = [["Aprendiz", 1, 63, "3×3"], ["Detective", 64, 163, "4×4"], ["Inspector", 164, TOT, "4–5"]].filter((t) => t[1] <= TOT).map((t) => [t[0], t[1], Math.min(t[2], TOT), t[3]]);
  const LSK = "jm_relojero";
  const prog = () => { try { return Object.assign({ ult: 1, est: {}, rec: {}, marks: {} }, JSON.parse(localStorage.getItem(LSK)) || {}); } catch (e) { return { ult: 1, est: {}, rec: {}, marks: {} }; } };
  const guardaProg = (p) => { try { localStorage.setItem(LSK, JSON.stringify(p)); } catch (e) {} };
  const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  /** datos de un caso, ya con los nombres */
  function cargaCaso(num) {
    const [S, L, O, lug, obj, tipo, idx, pistas] = CASOS[num - 1];
    const e = (pool, i) => ({ a: pool[i][0], n: pool[i][1], c: pool[i][2] || pool[i][1], t: pool[i][3] || pool[i][2] || pool[i][1], i });
    const c = { num, k: S.length, S: S.map((i) => e(SOS, i)), L: L.map((i) => e(LUG, i)), O: O.map((i) => e(OBJ, i)), lug, obj, tipo, idx, pistas };
    c.culpable = tipo === 0 ? lug.indexOf(idx) : obj.indexOf(idx);
    return c;
  }

  App.util.css("relojero", `
.rj{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;user-select:none;-webkit-user-select:none}
.rj-cab{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;font-family:var(--titulo);font-weight:700;font-size:1.15rem;color:var(--tinta)}
.rj-cab svg{width:1.2em;height:1.2em}
.barra .rj-caso{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:4px 12px;border-radius:999px;cursor:pointer;font-family:var(--titulo);font-weight:700;font-size:1.08rem;color:var(--tinta);white-space:nowrap}
.barra .rj-caso:focus-visible{outline:3px solid var(--tinta)}
.barra .rj-caso svg{width:1.25em;height:1.25em;flex:none}
.barra .rj-caso .ch{width:.9em;height:.9em;opacity:.7}
.rj-notas{position:relative;margin-top:8px;width:100%;box-sizing:border-box;padding:12px 16px 10px;border-radius:10px;isolation:isolate;
  background:linear-gradient(#fffbf2,#f8f0e0);box-shadow:inset 0 0 0 4px #fffbf2,inset 0 0 0 5.5px #d8cbb8,0 3px 0 #cdbb9d,0 8px 14px rgba(42,29,21,.2)}
.rj-notas::before,.rj-notas::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:10px;background:#f3e8d3;box-shadow:0 3px 0 #cdbb9d}
.rj-notas::before{transform:rotate(-1.3deg) translateY(3px)}
.rj-notas::after{transform:rotate(1deg) translateY(1px);background:#f7eddb}
.rj-clip{position:absolute;left:14px;top:-11px;width:22px;height:46px;pointer-events:none;filter:drop-shadow(0 2px 1px rgba(42,29,21,.3))}
.rj-notas h3{margin:0 0 6px;text-align:center;font-family:var(--titulo);font-size:1.02rem;letter-spacing:.07em;color:var(--tinta);display:flex;align-items:center;justify-content:center;gap:7px;padding-bottom:5px;border-bottom:1px solid #d8cbb8}
.rj-notas h3 svg{width:1.15em;height:1.15em;color:#5b3a22}
.rj-lista{margin:0;padding:0;list-style:none;overflow:auto;max-height:var(--lmax,none)}
.rj-lista:focus-visible{outline:3px solid var(--tinta);outline-offset:2px}
.rj-lista li{display:flex;gap:8px;align-items:center;padding:3px 0;font-size:.88rem;line-height:1.28;font-weight:600;color:var(--tinta)}
.rj-lista li::before{content:"";flex:none;width:5px;height:5px;border-radius:50%;background:#6b4a30}
.rj-ics{display:inline-flex;flex:none;gap:1px;align-items:center}
.rj-ics svg{width:20px;height:20px;display:block}
.rj-ics.m svg{width:17px;height:17px}
.rj-obj{margin:5px 0 0;padding-top:5px;border-top:1px dashed #cdbb9d;font-size:.86rem;font-weight:800;color:#7f3418;display:flex;gap:8px;align-items:center}
.rj-obj svg{width:20px;height:20px;flex:none}
.rj-marco{position:relative;box-sizing:border-box;padding:var(--pm,7px);border:5px solid transparent;border-radius:14px;
  background:linear-gradient(#f6efe4,#f6efe4) padding-box,repeating-linear-gradient(96deg,rgba(255,255,255,.07) 0 3px,transparent 3px 9px) border-box,linear-gradient(135deg,#6b4423,#8a5a30 30%,#5e3a1f 60%,#7a4e29 85%,#4f321b) border-box;
  box-shadow:inset 0 2px 5px rgba(42,29,21,.14),0 4px 0 #4a2e18,0 9px 16px rgba(42,29,21,.25)}
.rj-esq{position:absolute;width:24px;height:24px;pointer-events:none;z-index:3}
.rj-esq.a{left:-8px;top:-8px}.rj-esq.b{right:-8px;top:-8px;transform:scaleX(-1)}.rj-esq.c{left:-8px;bottom:-8px;transform:scaleY(-1)}.rj-esq.d{right:-8px;bottom:-8px;transform:scale(-1)}
.rj-grid{display:grid;gap:var(--g,2px);grid-template-columns:var(--hw) repeat(var(--k),var(--c)) var(--sep) repeat(var(--k),var(--c));grid-template-rows:var(--hh) repeat(var(--k),var(--c)) var(--sep) repeat(var(--k),var(--c))}
.rj-h{display:flex;align-items:center;justify-content:center;flex-direction:column;min-width:0;min-height:0;font-size:var(--fh,8.6px);font-weight:800;line-height:1;color:var(--tinta);text-align:center;white-space:nowrap;gap:1px}
.rj-h svg{width:var(--ic);height:var(--ic);flex:none}
.rj-h.f{justify-content:flex-end}
.rj-sv{background:linear-gradient(90deg,transparent calc(50% - 1px),#a8946f 0 calc(50% + 1px),transparent 0)}
.rj-sh{background:linear-gradient(180deg,transparent calc(50% - 1px),#a8946f 0 calc(50% + 1px),transparent 0)}
.rj-c{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:var(--rad,7px);
  background:linear-gradient(180deg,#fffdf8,#f1e7d6);box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(42,29,21,.1),0 2px 0 #c9b79a;touch-action:manipulation}
.rj-c:active{transform:translateY(1px)}
.rj-c:focus-visible{outline:3px solid var(--tinta);outline-offset:1px;z-index:2}
.rj-c svg{width:78%;height:78%;pointer-events:none}
.rj-c .x path{stroke:#6b3f22;stroke-width:3;stroke-linecap:round;fill:none}
.rj-c .v path{stroke:#2e6f40;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;fill:none}
.rj-c.der .x{opacity:.5}
.rj-c.ok{background:linear-gradient(180deg,#f4fbea,#dcebc9)}
.rj-c.muerta{cursor:default;box-shadow:none;background:repeating-linear-gradient(135deg,#eadfca 0 4px,#e2d5bb 4px 8px);opacity:.7}
.rj-bot{display:flex;gap:8px;width:100%}
.rj-bot .btn{flex:1;min-height:46px;padding:6px 8px;font-size:.95rem;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.rj-bot .btn.acusa{flex:1.35;font-size:1.02rem}
.rj-bot .btn svg{width:19px;height:19px;flex:none}
.rj-bot .btn[disabled]{opacity:.6}
.rj-tip{margin:0;min-height:1.4em;width:100%;text-align:center;font-size:.8rem;font-weight:700;color:var(--tinta);display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap}
.rj-tip svg{width:13px;height:13px;vertical-align:-2px}
.rj-tip .x path{stroke:#6b3f22;stroke-width:3.4;stroke-linecap:round;fill:none}.rj-tip .v path{stroke:#2e6f40;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;fill:none}
.rj-tip.mal{color:#7f3418}
.rj-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.rj-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.rj-fin h2{margin:0}
.rj-res{display:flex;justify-content:center;gap:2px;align-items:center}
.rj-res svg{width:38px;height:38px}
.rj-estr{display:flex;justify-content:center;gap:4px}.rj-estr svg{width:36px;height:36px}
.rj-ac .tarjeta{max-width:420px;width:calc(100% - 20px);display:flex;flex-direction:column;gap:8px}
.rj-ac h3{margin:0;display:flex;align-items:center;gap:8px}
.rj-ac h3 svg{width:1.2em;height:1.2em}
.rj-ac fieldset{border:0;margin:0;padding:0;min-width:0}
.rj-ac legend{font-weight:800;font-size:.9rem;padding:0 0 4px;color:var(--tinta)}
.rj-opc{display:grid;grid-template-columns:repeat(var(--k),1fr);gap:5px}
.rj-opc button{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:58px;padding:4px 1px;border-radius:10px;cursor:pointer;background:#fffdf8;box-shadow:inset 0 0 0 1.5px var(--marco),0 3px 0 var(--canto);font-size:.62rem;font-weight:800;color:var(--tinta)}
.rj-opc button svg{width:30px;height:30px}
.rj-opc button[aria-pressed=true]{background:#f3dccd;box-shadow:inset 0 0 0 2.5px var(--terracota),0 3px 0 var(--canto)}
.rj-opc button:focus-visible{outline:3px solid var(--tinta);outline-offset:1px}
.rj-ac .fila .btn{flex:1}
.rj-niv .tarjeta{max-width:440px;width:calc(100% - 20px);max-height:88vh;display:flex;flex-direction:column;gap:10px}
.rj-niv .chips{justify-content:center;gap:6px;flex:none}
.rj-niv .chip{padding:7px 11px;font-size:.88rem}
.rj-ng{display:grid;min-height:0;flex:1;grid-template-columns:repeat(5,1fr);gap:7px;overflow:auto;padding:4px 2px 6px}
.rj-ng button{all:unset;box-sizing:border-box;min-height:52px;border-radius:12px;background:#fffdf8;box-shadow:inset 0 0 0 1.5px var(--marco),0 3px 0 var(--canto);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:1.05rem;cursor:pointer;color:var(--tinta)}
.rj-ng button.hecho{background:#e4efd9}
.rj-ng button.aqui{box-shadow:inset 0 0 0 3px var(--terracota),0 3px 0 var(--canto)}
.rj-ng button:focus-visible{outline:3px solid var(--tinta)}
.rj-ng small{display:flex;gap:1px;height:12px}.rj-ng small svg{width:12px;height:12px}
@media (max-height:700px){.rj{gap:6px}.rj-notas{padding:9px 14px 7px}.rj-lista li{padding:2px 0;font-size:.84rem}.rj-bot .btn{min-height:42px}.rj-tip{font-size:.76rem;min-height:1.2em}}
@media (prefers-reduced-motion:reduce){.rj-fin{animation:none}}
`);

  const MARCA_X = `<svg class="x" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>`;
  const MARCA_V = `<svg class="v" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.6l4.8 4.8L19 7.4"/></svg>`;
  const CLIP = `<svg class="rj-clip" viewBox="0 0 22 46" aria-hidden="true" focusable="false"><defs><linearGradient id="rjclip" x1="0" x2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".45" stop-color="#e3e7ea"/><stop offset="1" stop-color="#7d848c"/></linearGradient></defs><path d="M6 36V10.5Q6 3 11 3t5 7.5V38Q16 43 11 43T6 38V15" fill="none" stroke="#5c636b" stroke-width="3.4" stroke-linecap="round"/><path d="M6 36V10.5Q6 3 11 3t5 7.5V38Q16 43 11 43T6 38V15" fill="none" stroke="url(#rjclip)" stroke-width="2" stroke-linecap="round"/></svg>`;
  const starSVG = (si) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${si ? "#e8a83a" : "#e6d9c6"}" stroke="${si ? "#8f6428" : "#b8a68e"}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

  const JUEGO = {
    id: "relojero",
    solo: true,
    sinRival: true,
    jugadores: [1, 4],
    nombre: "El Caso del Relojero",
    icono: "R",
    desc: "Deducción lógica: descubre quién, dónde y con qué.",
    reglas: [
      "Han encontrado sin vida al relojero. Cada caso trae unas <b>pistas</b> y una <b>matriz</b> que cruza sospechosos, lugares y objetos. Cada sospechoso estuvo en <b>un lugar distinto</b> y llevaba <b>un objeto distinto</b>.",
      "<b>Un toque</b> en una casilla pone una ✕ (descartado). <b>Dos toques</b>, una ✓ (confirmado): el resto de su fila y columna, dentro de ese bloque, se tacha solo. <b>Tres toques</b> la borran.",
      "Cuando lo tengas claro, pulsa <b>Acusar</b> y elige culpable, lugar y objeto. Si fallas, anotas un fallo.",
      "Hay <b>250 casos</b>: del 1 al 63 con 3 sospechosos, hasta el 163 con 4, y después con 4 o 5 y pistas más retorcidas (negaciones, «si… entonces…», «o… o…»). Todos tienen una sola solución que sale por pura lógica, sin adivinar.",
      "Con varios móviles, <b>todos reciben el mismo caso</b>: gana quien acuse bien primero. Cada fallo te deja <b>bloqueado unos segundos</b>, así que más vale pensar antes de acusar.",
    ],
    preparar() { return { nivel: Math.max(1, Math.min(TOT, prog().ult | 0 || 1)) }; },
    iniciar(ctx) {
      let P = prog();
      const yoId = ctx.yo.id, jug = ctx.jugadores, solo = ctx.solo || jug.length < 2;
      const el = ctx.el;
      let C = null, k = 3, M = [], S = null, hist = [], vivo = true, msg = "", malMsg = false, tic = null, bloqHasta = 0, tbloq = null;
      const rivales = jug.filter((p) => p.id !== yoId);
      const nombreDe = (id) => (jug.find((p) => p.id === id) || {}).nombre || "Rival";
      const guarda = () => ctx.guardar(S);
      const idx = (b, r, c) => b * k * k + r * k + c;

      /* ---------- carga de un caso ---------- */
      function cargar(num, estado) {
        num = Math.max(1, Math.min(TOT, num | 0));
        C = cargaCaso(num); k = C.k;
        const previo = estado && estado.nivel === num ? estado : null;
        const guardado = (P.marks[num] || "").split("").map(Number);
        const m = previo && previo.m && previo.m.length === 3 * k * k ? previo.m : guardado.length === 3 * k * k ? guardado : new Array(3 * k * k).fill(0);
        M = m.slice();
        S = previo && previo.m ? Object.assign({ fin: null, fallos: 0, t: 0 }, previo, { m: M }) : { nivel: num, m: M, fallos: 0, t: 0, fin: null };
        hist = []; msg = ""; malMsg = false; bloqHasta = 0;
        if (solo) { P.ult = num; guardaProg(P); }
        guarda(); pintar();
        if (solo) { JUEGO.barraHTML = barraHTML; App.util.refrescarBarra(); }
      }
      const barraHTML = () => `<button type="button" class="rj-caso" id="rj-casos" aria-label="Elegir caso. Estás en el caso ${C.num} de ${TOT}">${IR.lupa()}<span>Caso ${C.num} / ${TOT}</span><svg class="ch" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>`;

      /* ---------- marcas ---------- */
      function derivada(b, r, c) {
        for (let q = 0; q < k; q++) { if (q !== c && M[idx(b, r, q)] === 2) return true; if (q !== r && M[idx(b, q, c)] === 2) return true; }
        return false;
      }
      const valor = (b, r, c) => M[idx(b, r, c)] || (derivada(b, r, c) ? 1 : 0);
      const nombresBloque = (b, r, c) => {
        const f = b === 2 ? C.L[r] : C.S[r], col = b === 0 ? C.L[c] : C.O[c];
        return [f.n, col.n];
      };
      function etiqueta(b, r, c) {
        const [f, col] = nombresBloque(b, r, c), v = valor(b, r, c);
        return `${f} con ${col}: ${v === 2 ? "confirmado" : v === 1 ? "descartado" : "vacío"}`;
      }
      function pintaCelda(b, r, c) {
        const btn = el.querySelector(`.rj-c[data-b="${b}"][data-r="${r}"][data-c="${c}"]`);
        if (!btn) return;
        const v = valor(b, r, c), ex = M[idx(b, r, c)];
        btn.innerHTML = v === 2 ? MARCA_V : v === 1 ? MARCA_X : "";
        btn.classList.toggle("ok", v === 2);
        btn.classList.toggle("der", v === 1 && !ex);
        btn.setAttribute("aria-label", etiqueta(b, r, c));
      }
      function repinta() { for (const b of [0, 1, 2]) for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) pintaCelda(b, r, c); botones(); }
      function foto() { hist.push(M.join("")); if (hist.length > 300) hist.shift(); }
      function guardaMarcas() { P = prog(); P.marks[C.num] = M.join(""); if (solo) P.ult = C.num; guardaProg(P); guarda(); }
      function toca(b, r, c) {
        if (S.fin) return;
        const i = idx(b, r, c), v = M[i];
        foto();
        M[i] = v === 0 ? (derivada(b, r, c) ? 2 : 1) : v === 1 ? 2 : 0;
        ctx.sonido.toc();
        repinta(); guardaMarcas();
      }
      function botones() {
        const u = el.querySelector("#rj-und"); if (u) u.disabled = !hist.length || !!S.fin;
        const a = el.querySelector("#rj-acu");
        if (a) {
          const falta = Math.ceil((bloqHasta - Date.now()) / 1000);
          a.disabled = !!S.fin || falta > 0;
          a.innerHTML = `${IR.lupa()} ${falta > 0 ? `Espera ${falta} s` : "Acusar"}`;
        }
      }

      /* ---------- pintado ---------- */
      const ics = (c) => {
        const es = RL.entidades(c).slice(0, 2);
        return `<span class="rj-ics" aria-hidden="true">${es.map(([t, i]) => ICO[t]((t === "S" ? C.S : t === "L" ? C.L : C.O)[i].i)).join("")}</span>`;
      };
      const datos = () => ({ S: C.S, L: C.L, O: C.O });
      const objetivo = () => {
        const cul = C.culpable;
        return C.tipo === 0
          ? `Acusa a quien estuvo en ${C.L[C.idx].a} ${C.L[C.idx].n}.`
          : `Acusa a quien llevaba ${C.O[C.idx].a} ${C.O[C.idx].n}.`;
      };
      const objetivoIcono = () => (C.tipo === 0 ? ICO.L(C.L[C.idx].i) : ICO.O(C.O[C.idx].i));
      function gridHTML() {
        const hdrCol = (t, i) => { const e = t === "L" ? C.L[i] : C.O[i]; return `<div class="rj-h f">${ICO[t](e.i)}<span class="nc" data-c="${e.c}" data-t="${e.t}">${e.c}</span></div>`; };
        const hdrFil = (t, i) => { const e = t === "S" ? C.S[i] : C.L[i]; return `<div class="rj-h">${ICO[t](e.i)}<span>${e.c}</span></div>`; };
        const cel = (b, r, c) => `<button type="button" class="rj-c" data-b="${b}" data-r="${r}" data-c="${c}"></button>`;
        let h = `<span></span>`;
        for (let i = 0; i < k; i++) h += hdrCol("L", i);
        h += `<span class="rj-sv"></span>`;
        for (let i = 0; i < k; i++) h += hdrCol("O", i);
        for (let r = 0; r < k; r++) {
          h += hdrFil("S", r);
          for (let c = 0; c < k; c++) h += cel(0, r, c);
          h += `<span class="rj-sv"></span>`;
          for (let c = 0; c < k; c++) h += cel(1, r, c);
        }
        h += `<span class="rj-sh"></span>`;
        for (let c = 0; c < 2 * k + 1; c++) h += `<span class="${c === k ? "rj-sh rj-sv" : "rj-sh"}"></span>`;
        for (let r = 0; r < k; r++) {
          h += hdrFil("L", r);
          for (let c = 0; c < k; c++) h += `<span class="rj-c muerta" aria-hidden="true"></span>`;
          h += `<span class="rj-sv"></span>`;
          for (let c = 0; c < k; c++) h += cel(2, r, c);
        }
        return h;
      }
      function pintar() {
        if (!vivo) return;
        el.innerHTML = `<div class="rj">
          ${solo ? "" : `<div class="rj-cab">${IR.lupa()} Caso ${C.num} · mismo caso para todos</div>`}
          <section class="rj-notas" aria-label="Pistas del caso">${CLIP}
            <h3>${IR.lupa()} PISTAS DEL CASO</h3>
            <ul class="rj-lista" tabindex="0" aria-label="Lista de pistas">${C.pistas.map((c) => `<li>${ics(c)}<span>${RL.texto(datos(), c)}</span></li>`).join("")}</ul>
            <p class="rj-obj">${objetivoIcono()}<span>${objetivo()}</span></p>
          </section>
          <div class="rj-marco">${["a", "b", "c", "d"].map((x) => (BQ ? BQ.esquina("rj-esq " + x) : "")).join("")}
            <div class="rj-grid" role="group" aria-label="Matriz de deducción: sospechosos, lugares y objetos" style="--k:${k}">${gridHTML()}</div>
          </div>
          <div class="rj-bot">
            <button class="btn" id="rj-und" type="button">${UI("atras")} Deshacer</button>
            <button class="btn" id="rj-rei" type="button">${UI("revancha")} Reiniciar</button>
            <button class="btn tomate acusa" id="rj-acu" type="button">${IR.lupa()} Acusar</button>
          </div>
          <p class="rj-tip ${malMsg ? "mal" : ""}" id="rj-tip" aria-live="polite">${tip()}</p>
        </div>${finHTML()}`;
        repinta(); ajustar(); enlazar();
      }
      function tip() {
        if (msg) return msg;
        const f = S.fallos ? ` · ${S.fallos} ${S.fallos === 1 ? "fallo" : "fallos"}` : "";
        return `1 toque = ${MARCA_X} · 2 toques = ${MARCA_V} · 3 = borrar${f}`;
      }
      function info(t, mal) { msg = t; malMsg = !!mal; const p = el.querySelector("#rj-tip"); if (p) { p.className = "rj-tip" + (mal ? " mal" : ""); p.innerHTML = tip(); } }

      /* tamaño de las casillas: lo que sobra de pantalla */
      function ajustar() {
        const z = el.querySelector(".rj"), g = el.querySelector(".rj-grid"), m = el.querySelector(".rj-marco"), lista = el.querySelector(".rj-lista");
        if (!z || !g) return;
        const gap = k >= 5 ? 1.5 : 2, sep = k >= 5 ? 6 : 7, hw = k === 3 ? 50 : k === 4 ? 42 : 36;
        const bw = k >= 5 ? 4 : 5, pm = k >= 5 ? 4 : 7;
        m.style.borderWidth = bw + "px"; m.style.padding = pm + "px";
        const W = z.clientWidth - 2 * (bw + pm) - 2;
        const cW = Math.floor((W - hw - sep - gap * (2 * k + 1)) / (2 * k));
        const dim = (c) => {
          const ic = Math.max(14, Math.min(30, Math.round(c * 0.72))), hh = ic + 11;
          const set = (n, v) => g.style.setProperty(n, v);
          set("--c", c + "px"); set("--hw", hw + "px"); set("--sep", sep + "px"); set("--g", gap + "px");
          set("--ic", Math.max(13, Math.min(c - 12, 28)) + "px"); set("--hh", hh + "px");
          set("--fh", (c < 28 ? 7.4 : 8.8) + "px"); set("--rad", (c < 30 ? 6 : 8) + "px");
          g.querySelectorAll(".rj-h.f svg").forEach((s) => { s.style.width = s.style.height = ic + "px"; });
          g.querySelectorAll(".nc").forEach((n) => { n.textContent = c < 32 ? n.dataset.t : n.dataset.c; });
        };
        let c = Math.max(20, Math.min(cW, 52));
        dim(c);
        lista.style.setProperty("--lmax", "none");
        const top = z.getBoundingClientRect().top + window.scrollY;
        const libre = window.innerHeight - top - 16 - 20;
        const alto = () => z.offsetHeight;
        const minC = k >= 5 ? 24 : 29, nat = lista.scrollHeight;
        const limita = (h) => lista.style.setProperty("--lmax", Math.max(48, Math.round(h)) + "px");
        let sobra = alto() - libre;
        // 1) la lista de pistas cede hasta ~4 líneas; 2) las casillas hasta su mínimo; 3) la lista cede lo que haga falta
        if (sobra > 0) { const h = Math.max(122, nat - sobra); if (h < nat) { limita(h); sobra = alto() - libre; } }
        while (sobra > 0 && c > Math.min(cW, minC)) { c--; dim(c); sobra = alto() - libre; }
        if (sobra > 0) { const l = lista.clientHeight; limita(l - sobra); }
      }

      /* ---------- final ---------- */
      function finHTML() {
        if (!S.fin) return "";
        const cul = C.culpable, l = C.lug[cul], o = C.obj[cul];
        const res = `<div class="rj-res" role="img" aria-label="Culpable: ${C.S[cul].n}, en ${C.L[l].a} ${C.L[l].n}, con ${C.O[o].a} ${C.O[o].n}">${ICO.S(C.S[cul].i)}${ICO.L(C.L[l].i)}${ICO.O(C.O[o].i)}</div>
          <p class="peq" style="margin:0"><b>${C.S[cul].a === "la" ? "La" : "El"} ${C.S[cul].n}</b> en ${C.L[l].a} ${C.L[l].n}, con ${C.O[o].a} ${C.O[o].n}.</p>`;
        if (S.fin.ganador && S.fin.ganador !== yoId) {
          return `<div class="rj-fin"><div class="tarjeta col" style="gap:8px"><h2>Gana ${ctx.esc(nombreDe(S.fin.ganador))}</h2>${res}
            ${S.fin.marcador ? `<p class="peq" style="margin:0">${marcador()}</p>` : ""}
            <div class="fila"><button class="btn crece" id="rj-menu" type="button">Otro juego</button><button class="btn tomate crece" id="rj-otra" type="button">Otro caso</button></div></div></div>`;
        }
        if (!solo) return `<div class="rj-fin"><div class="tarjeta col" style="gap:8px"><h2>¡Caso resuelto, ganas tú!</h2>${res}
          <p class="peq" style="margin:0">${S.fallos ? `Con ${S.fallos} ${S.fallos === 1 ? "fallo" : "fallos"}.` : "Sin ningún fallo."} ${S.fin.marcador ? marcador() : ""}</p>
          <div class="fila"><button class="btn crece" id="rj-menu" type="button">Otro juego</button><button class="btn tomate crece" id="rj-otra" type="button">Otro caso</button></div></div></div>`;
        const n = C.num;
        return `<div class="rj-fin"><div class="tarjeta col" style="gap:8px"><h2>¡Caso resuelto!</h2>
          <div class="rj-estr" role="img" aria-label="${S.estrellas} de 3 estrellas">${[0, 1, 2].map((i) => starSVG(i < S.estrellas)).join("")}</div>${res}
          <p class="peq" style="margin:0">Caso ${n} en ${reloj(S.t)}${S.mejor ? " · ¡nuevo récord!" : ` · récord ${reloj(P.rec[n] || S.t)}`}${S.fallos ? ` · ${S.fallos} ${S.fallos === 1 ? "fallo" : "fallos"}` : " · sin fallos"}</p>
          <div class="fila"><button class="btn crece" id="rj-sel2" type="button">Casos</button>${n < TOT ? `<button class="btn tomate crece" id="rj-sig" type="button">Caso ${n + 1}</button>` : ""}</div></div></div>`;
      }
      const marcador = () => {
        const m = S.fin.marcador; if (!m) return "";
        return jug.length === 2 ? `Marcador: tú ${m.yo} · ${ctx.esc(rivales[0].nombre)} ${m.el}` : "Marcador: " + jug.map((p) => `${p.id === yoId ? "tú" : ctx.esc(p.nombre)} ${m[p.id] || 0}`).join(" · ");
      };
      function resuelve() {
        clearInterval(tic);
        S.fin = { ganador: yoId };
        if (solo) {
          P = prog(); const n = C.num;
          S.estrellas = Math.max(1, 3 - S.fallos);
          S.mejor = !P.rec[n] || S.t < P.rec[n];
          P.est[n] = Math.max(P.est[n] || 0, S.estrellas);
          if (S.mejor) P.rec[n] = S.t;
          delete P.marks[n];
          guardaProg(P);
        } else {
          ctx.enviar({ t: "fin" });
          S.fin.marcador = jug.length === 2 ? ctx.marcador(true) : ctx.marcadorN([yoId]);
        }
        guarda(); ctx.sonido.gana(); ctx.vibrar([60, 40, 60]);
        setTimeout(pintar, 350);
      }
      ctx.alRecibir((m, de) => {
        if (m.t === "fin" && !S.fin) {
          clearInterval(tic);
          S.fin = { ganador: de };
          S.fin.marcador = jug.length === 2 ? ctx.marcador(false) : ctx.marcadorN([de]);
          guarda(); ctx.sonido.pierde(); pintar();
        }
      });

      /* ---------- acusar ---------- */
      function acusar() {
        if (S.fin || Date.now() < bloqHasta) return;
        const v = document.createElement("div");
        v.className = "velo rj-ac"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Acusar");
        const sel = { S: -1, L: -1, O: -1 };
        const grupo = (t, tit, lista) => `<fieldset><legend>${tit}</legend><div class="rj-opc" style="--k:${k}">${lista.map((e, i) => `<button type="button" data-t="${t}" data-i="${i}" aria-pressed="false" aria-label="${tit}: ${e.n}">${ICO[t](e.i)}<span>${e.c}</span></button>`).join("")}</div></fieldset>`;
        v.innerHTML = `<div class="tarjeta"><h3>${IR.lupa()} Acusar</h3>${grupo("S", "Culpable", C.S)}${grupo("L", "Lugar", C.L)}${grupo("O", "Objeto", C.O)}
          <div class="fila"><button class="btn" id="rj-no" type="button">Cancelar</button><button class="btn tomate" id="rj-si" type="button" disabled>Acusar</button></div></div>`;
        v.addEventListener("click", (e) => {
          if (e.target === v) return v.remove();
          const b = e.target.closest("button[data-t]");
          if (b) {
            sel[b.dataset.t] = +b.dataset.i;
            v.querySelectorAll(`button[data-t="${b.dataset.t}"]`).forEach((x) => x.setAttribute("aria-pressed", x === b));
            v.querySelector("#rj-si").disabled = Object.values(sel).some((q) => q < 0);
            ctx.sonido.toc();
          }
        });
        v.addEventListener("keydown", (e) => { if (e.key === "Escape") v.remove(); });
        v.querySelector("#rj-no").onclick = () => v.remove();
        v.querySelector("#rj-si").onclick = () => {
          v.remove();
          const cul = C.culpable;
          if (sel.S === cul && sel.L === C.lug[cul] && sel.O === C.obj[cul]) return resuelve();
          S.fallos++; guarda();
          const parte = [sel.S === cul ? "" : "el culpable", sel.L === C.lug[cul] ? "" : "el lugar", sel.O === C.obj[cul] ? "" : "el objeto"].filter(Boolean);
          ctx.sonido.mal(); ctx.vibrar([40, 40, 40]);
          if (!solo) bloqHasta = Date.now() + 8000 * S.fallos;
          else bloqHasta = 0;
          info(`No es esa acusación (fallo ${S.fallos}). Revisa las pistas.`, true);
          botones();
          if (!solo) { clearInterval(tbloq); tbloq = setInterval(() => { botones(); if (Date.now() >= bloqHasta) { clearInterval(tbloq); info(""); } }, 500); }
        };
        document.body.appendChild(v);
        const f = v.querySelector("button[data-t]"); if (f) f.focus();
      }

      /* ---------- selector de casos ---------- */
      function selector() {
        P = prog();
        const v = document.createElement("div");
        v.className = "velo rj-niv"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Elegir caso");
        let tramo = Math.max(0, TRAMOS.findIndex(([, a, z]) => C.num >= a && C.num <= z));
        const rejilla = () => {
          const [, a, z] = TRAMOS[tramo]; let h = "";
          for (let n = a; n <= z; n++) { const e = P.est[n] || 0; h += `<button type="button" data-n="${n}" class="${e ? "hecho" : ""} ${n === C.num ? "aqui" : ""}" aria-label="Caso ${n}${e ? `, resuelto, ${e} estrellas` : ""}">${n}<small>${e ? [0, 1, 2].map((i) => starSVG(i < e)).join("") : ""}</small></button>`; }
          return h;
        };
        const pinta = () => {
          v.innerHTML = `<div class="tarjeta"><h3 style="margin:0">Casos</h3>
            <div class="chips">${TRAMOS.map(([t, a, z, d], i) => `<button type="button" class="chip" data-t="${i}" aria-pressed="${i === tramo}">${t} <small>${a}–${z}</small></button>`).join("")}</div>
            <div class="rj-ng">${rejilla()}</div><button class="btn" id="rj-cierra" type="button">Cerrar</button></div>`;
          v.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tramo = +b.dataset.t; pinta(); const f = v.querySelector(`[data-t="${tramo}"]`); if (f) f.focus(); }));
          v.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { v.remove(); clearInterval(tbloq); cargar(+b.dataset.n); arrancaReloj(); }));
          v.querySelector("#rj-cierra").onclick = () => v.remove();
        };
        v.addEventListener("click", (e) => { if (e.target === v) v.remove(); });
        v.addEventListener("keydown", (e) => { if (e.key === "Escape") v.remove(); });
        pinta(); document.body.appendChild(v);
        const f = v.querySelector(".rj-ng .aqui") || v.querySelector(".rj-ng button"); if (f) { f.focus(); f.scrollIntoView({ block: "center" }); }
      }

      /* ---------- eventos ---------- */
      function enlazar() {
        const g = el.querySelector(".rj-grid");
        g.addEventListener("click", (e) => { const b = e.target.closest(".rj-c[data-b]"); if (b) { toca(+b.dataset.b, +b.dataset.r, +b.dataset.c); const n = el.querySelector(`.rj-c[data-b="${b.dataset.b}"][data-r="${b.dataset.r}"][data-c="${b.dataset.c}"]`); if (n && e.detail === 0) n.focus(); } });
        g.addEventListener("contextmenu", (e) => e.preventDefault());
        const b = (id, f) => { const x = el.querySelector(id); if (x) x.onclick = f; };
        b("#rj-und", () => { if (!hist.length || S.fin) return; M.splice(0, M.length, ...hist.pop().split("").map(Number)); repinta(); guardaMarcas(); });
        b("#rj-rei", async () => {
          if (!S.fin && M.some(Boolean) && !(await ctx.confirmar("¿Borrar todas las marcas de este caso?", "Sí, borrar", "No"))) return;
          M.fill(0); hist = []; S.fallos = S.fin ? 0 : S.fallos; repinta(); guardaMarcas();
          if (S.fin) { cargar(C.num, null); arrancaReloj(); }
        });
        b("#rj-acu", acusar);
        b("#rj-sig", () => { cargar(C.num + 1, null); arrancaReloj(); });
        b("#rj-sel2", selector);
        b("#rj-otra", () => ctx.otraVez());
        b("#rj-menu", () => ctx.menu());
        botones();
      }
      const clic = (e) => { if (e.target.closest && e.target.closest("#rj-casos")) selector(); };
      document.addEventListener("click", clic);
      function arrancaReloj() {
        clearInterval(tic);
        tic = setInterval(() => { if (!vivo || !S || S.fin || document.visibilityState !== "visible") return; S.t++; if (S.t % 5 === 0) guarda(); }, 1000);
      }
      const rd = () => { ajustar(); };
      window.addEventListener("resize", rd);

      const e0 = ctx.estado;
      const num = solo ? (e0 && e0.nivel ? e0.nivel : Math.min(P.ult || 1, TOT)) : Math.max(1, Math.min(TOT, (ctx.config && ctx.config.nivel) | 0 || 1));
      cargar(num, e0);
      arrancaReloj();
      return () => {
        vivo = false; clearInterval(tic); clearInterval(tbloq);
        document.removeEventListener("click", clic); window.removeEventListener("resize", rd);
        delete JUEGO.barraHTML;
        document.querySelectorAll(".rj-niv,.rj-ac").forEach((x) => x.remove());
      };
    },
  };
  App.registrar(JUEGO);
})();
