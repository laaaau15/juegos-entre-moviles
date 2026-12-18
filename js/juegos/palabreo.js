/* ============================================================
   Palabreo — fichas de letras sobre un tablero de 11×11. Diseño
   propio. 2 a 4 jugadores o solo contra la máquina.
   Diccionario: lista libre de palabras en español (datos/palabras.txt).
   ============================================================ */
(function () {
  "use strict";
  const N = 11, CEN = 5, MANO = 7;
  const VALOR = { a: 1, e: 1, i: 1, o: 1, s: 1, n: 1, r: 1, l: 1, u: 1, t: 1, d: 2, g: 2, c: 3, b: 3, m: 3, p: 3, h: 4, f: 4, v: 4, y: 4, q: 5, j: 8, x: 8, "ñ": 8, z: 10 };
  const CANT = { a: 14, e: 14, o: 10, i: 7, s: 7, n: 6, r: 6, d: 6, u: 6, l: 5, c: 5, t: 5, g: 3, b: 3, m: 3, p: 3, h: 2, f: 2, v: 2, y: 2, q: 1, j: 1, x: 1, "ñ": 1, z: 1 };
  // casillas de premio: P3 / P2 palabra x3 / x2, L3 / L2 letra x3 / x2
  const PREMIO = {};
  const pon = (t, l) => l.forEach(([r, c]) => (PREMIO[r * N + c] = t));
  pon("P3", [[0, 0], [0, 10], [10, 0], [10, 10], [0, 5], [5, 0], [5, 10], [10, 5]]);
  pon("P2", [[1, 1], [1, 9], [9, 1], [9, 9], [2, 2], [2, 8], [8, 2], [8, 8], [5, 5]]);
  pon("L3", [[1, 5], [5, 1], [5, 9], [9, 5], [3, 3], [3, 7], [7, 3], [7, 7]]);
  pon("L2", [[0, 3], [0, 7], [3, 0], [7, 0], [3, 10], [7, 10], [10, 3], [10, 7], [2, 5], [5, 2], [5, 8], [8, 5], [4, 4], [4, 6], [6, 4], [6, 6]]);
  const ETQ = { P3: "×3<i>PAL</i>", P2: "×2<i>PAL</i>", L3: "×3<i>LET</i>", L2: "×2<i>LET</i>" };

  App.util.css("palabreo", `
.pb{display:flex;flex-direction:column;gap:6px;width:100%;align-items:center}
.pb-tab{display:grid;gap:2px;background:var(--nogal);padding:4px;border-radius:12px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),var(--relieve);margin:0 -6px}
.pb-c{border-radius:5px;background:#e2c08c;box-shadow:inset 0 0 0 1px rgba(90,60,20,.35);position:relative;display:flex;align-items:center;justify-content:center;font-family:inherit;font-weight:800;padding:0;border:0;cursor:pointer;color:var(--tinta)}
.pb-c .q{position:absolute;display:flex;flex-direction:column;align-items:center;line-height:1;font-size:14px;color:#fff;font-weight:800;text-shadow:0 1px 0 rgba(0,0,0,.35)}
.pb-c .q i{font-style:normal;font-size:7.5px;letter-spacing:.04em;margin-top:1px}
.pb-c.P3{background:#b5281f}.pb-c.P2{background:#c2185b}.pb-c.L3{background:#1d4ea8}.pb-c.L2{background:#2b6cb0}
.pb-c.cen{background:#c2185b}.pb-c.cen::after{content:"★";position:absolute;color:#fff;font-size:1.35em;line-height:1;text-shadow:0 1px 0 rgba(0,0,0,.35)}
.pb-c.cen.lleno::after{content:none}
.pb-f{border-radius:6px;background:linear-gradient(160deg,#fffdf6,#f4e3b8);box-shadow:inset 0 0 0 1.5px #6b4a1e,inset 0 -3px 0 rgba(120,80,20,.3),0 2px 0 rgba(42,29,21,.55);display:flex;align-items:center;justify-content:center;position:relative;font-weight:800;color:#1a0f08;width:100%;height:100%}
.pb-f small{position:absolute;right:2px;bottom:0;font-size:max(10px,.46em);font-weight:800;color:#4a2f0c}
.pb-f.nueva{outline:3px solid #ff4f6d;animation:pbPon .3s cubic-bezier(.2,1.4,.5,1)}
.pb-f.ult{outline:3px solid #ffc93c}
@keyframes pbPon{from{transform:scale(.5)}}
.pb-atril{display:flex;gap:5px;justify-content:center;width:100%;border-radius:10px 10px 14px 14px;padding:8px 6px 12px;
  background:linear-gradient(180deg,#7a5234,var(--nogal) 45%,#3f2716);box-shadow:inset 0 2px 0 rgba(255,255,255,.18),inset 0 -6px 0 rgba(0,0,0,.35),0 4px 0 #2e1c10,0 8px 14px rgba(42,29,21,.3);
  background-image:repeating-linear-gradient(92deg,rgba(255,255,255,.05) 0 2px,transparent 2px 7px),linear-gradient(180deg,#7a5234,var(--nogal) 45%,#3f2716)}
.pb-atril .pb-fb{flex:1 1 44px;min-width:44px;max-width:54px;height:52px;border:0;background:none;padding:0;cursor:pointer;touch-action:none}
.pb-atril .pb-fb .pb-f{font-size:1.75rem}
.pb-arr{position:fixed;z-index:200;width:48px;height:52px;pointer-events:none;transform:translate(-50%,-70%) scale(1.1);filter:drop-shadow(0 8px 8px rgba(0,0,0,.35))}
.pb-arr .pb-f{font-size:1.75rem}
.pb-c.sobre{outline:3px solid var(--terracota);outline-offset:-1px}
.pb-atril .pb-fb.sel .pb-f{transform:translateY(-6px);outline:3px solid #ffc93c}
.pb-atril .pb-fb.usada{opacity:.35}
.pb-info{text-align:center;font-weight:800;font-size:.92rem;min-height:1.2em;line-height:1.15;color:var(--tinta);text-shadow:none;max-width:100%}
.pb-info.bad{color:var(--terracota-o)}
.pb-acc{display:flex;gap:6px;width:100%}
html.grande .pb-acc .btn{font-size:.74rem;padding:6px 4px;gap:2px}
.pb-acc{gap:5px}.pb-acc .btn{flex:1 1 auto;min-height:42px;font-size:.88rem;padding:6px 7px;white-space:nowrap;gap:4px}
@media (max-height:700px){.pb-info{min-height:1.4em}.pb-atril{padding:4px;gap:4px}}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const mezclar = (e, arr) => { const r = rng(e.seed); e.seed = Math.floor(r() * 4e9); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const rob = (e, s) => { while (e.atriles[s].length < MANO && e.bolsa.length) e.atriles[s].push(e.bolsa.pop()); };

  /* ---------- diccionario ---------- */
  // texto del diccionario compartido con otros juegos de palabras (se descarga una sola vez)
  let _dt = null;
  App.dicTexto = () => (_dt = _dt || fetch("datos/palabras.txt").then((r) => { if (!r.ok) throw new Error("diccionario"); return r.text(); }).catch((er) => { _dt = null; throw er; }));
  let DIC = null, DICP = null, cargando = null;
  function cargarDic() {
    if (DIC) return Promise.resolve();
    if (!cargando) cargando = App.dicTexto().then((t) => {
      const l = t.split("\n").filter(Boolean);
      DIC = new Set(l); DICP = l;
    }).catch((er) => { cargando = null; throw er; });
    return cargando;
  }

  /* ---------- reglas del tablero ---------- */
  /** Evalúa colocar `puestas` [{r,c,l}] en el tablero. Devuelve {ok, motivo, palabras:[{txt, pts}], pts} */
  function evalua(tab, puestas, primera) {
    if (!puestas.length) return { ok: false, motivo: "" };
    const mismaF = puestas.every((p) => p.r === puestas[0].r), mismaC = puestas.every((p) => p.c === puestas[0].c);
    if (!mismaF && !mismaC) return { ok: false, motivo: "Las fichas deben ir en una misma fila o columna" };
    for (const p of puestas) if (p.r < 0 || p.c < 0 || p.r >= N || p.c >= N || tab[p.r * N + p.c]) return { ok: false, motivo: "Casilla ocupada" };
    const T = tab.slice(); puestas.forEach((p) => (T[p.r * N + p.c] = p.l));
    const nuevas = new Set(puestas.map((p) => p.r * N + p.c));
    // sin huecos entre la primera y la última
    const r0 = Math.min(...puestas.map((p) => p.r)), r1 = Math.max(...puestas.map((p) => p.r));
    const c0 = Math.min(...puestas.map((p) => p.c)), c1 = Math.max(...puestas.map((p) => p.c));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (!T[r * N + c]) return { ok: false, motivo: "No puede haber huecos entre las fichas" };
    const vistas = new Set(), palabras = [];
    const corre = (r, c, dr, dc) => {
      while (r - dr >= 0 && c - dc >= 0 && T[(r - dr) * N + c - dc]) { r -= dr; c -= dc; }
      const clave = r * N + c + (dr ? "v" : "h"), cel = [];
      while (r < N && c < N && T[r * N + c]) { cel.push(r * N + c); r += dr; c += dc; }
      return { clave, cel };
    };
    for (const p of puestas) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const { clave, cel } = corre(p.r, p.c, dr, dc);
      if (cel.length < 2 || vistas.has(clave)) continue;
      vistas.add(clave);
      let suma = 0, mult = 1;
      cel.forEach((i) => {
        let v = VALOR[T[i]];
        if (nuevas.has(i)) { const pr = PREMIO[i]; if (pr === "L2") v *= 2; else if (pr === "L3") v *= 3; else if (pr === "P2") mult *= 2; else if (pr === "P3") mult *= 3; }
        suma += v;
      });
      palabras.push({ txt: cel.map((i) => T[i]).join(""), pts: suma * mult });
    }
    if (!palabras.length) return { ok: false, motivo: "Tienes que formar una palabra de 2 letras o más" };
    if (primera) { if (!nuevas.has(CEN * N + CEN)) return { ok: false, motivo: "La primera palabra pasa por la estrella ★ del centro" }; }
    else {
      const unida = puestas.some((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => { const r = p.r + dr, c = p.c + dc; return r >= 0 && c >= 0 && r < N && c < N && tab[r * N + c]; }));
      if (!unida) return { ok: false, motivo: "Tiene que tocar alguna letra que ya esté en el tablero" };
    }
    let pts = palabras.reduce((a, w) => a + w.pts, 0);
    const bingo = puestas.length === MANO;
    if (bingo) pts += 15;
    return { ok: true, palabras, pts, bingo };
  }
  const enDic = (txt) => DIC && DIC.has(txt);

  /* ---------- la máquina ---------- */
  function botPalabreo(e, q) {
    const tab = e.tab, atril = e.atril ? e.atril : e.atriles[q], primera = e.primera;
    const cnt = {}; atril.forEach((l) => (cnt[l] = (cnt[l] || 0) + 1));
    let mejor = null, mp = -1;
    const probar = (r, c, dr, dc, w) => {
      // coloca la palabra w empezando en (r,c)
      const L = w.length;
      if (dr ? r + L > N : c + L > N) return;
      if ((dr ? r > 0 && tab[(r - 1) * N + c] : c > 0 && tab[r * N + c - 1])) return;
      if ((dr ? r + L < N && tab[(r + L) * N + c] : c + L < N && tab[r * N + c + L])) return;
      const puestas = [], usado = {};
      for (let k = 0; k < L; k++) {
        const rr = r + dr * k, cc = c + dc * k, ex = tab[rr * N + cc];
        if (ex) { if (ex !== w[k]) return; continue; }
        usado[w[k]] = (usado[w[k]] || 0) + 1;
        if (usado[w[k]] > (cnt[w[k]] || 0)) return;
        puestas.push({ r: rr, c: cc, l: w[k] });
      }
      if (!puestas.length || puestas.length === L && !primera && false) return;
      const ev = evalua(tab, puestas, primera);
      if (!ev.ok || !ev.palabras.every((x) => DIC.has(x.txt))) return;
      const v = ev.pts * (0.45 + Math.random() * 0.55);
      if (v > mp) { mp = v; mejor = puestas; }
    };
    // letras de cada línea (tablero + atril) para descartar palabras imposibles
    const lineas = [];
    for (let k = 0; k < N; k++) {
      for (const dr of [0, 1]) {
        const cs = {}; for (let j = 0; j < N; j++) { const l = dr ? tab[j * N + k] : tab[k * N + j]; if (l) cs[l] = (cs[l] || 0) + 1; }
        lineas.push({ k, dr, cs });
      }
    }
    const hayFichas = tab.some(Boolean);
    for (const w of DICP) {
      const L = w.length;
      // letras de la palabra
      const pc = {}; for (let i = 0; i < L; i++) pc[w[i]] = (pc[w[i]] || 0) + 1;
      let falta = 0; for (const l in pc) falta += Math.max(0, pc[l] - (cnt[l] || 0));
      if (falta > 8) continue;
      for (const ln of lineas) {
        let f = 0; for (const l in pc) f += Math.max(0, pc[l] - (cnt[l] || 0) - (ln.cs[l] || 0));
        if (f > 0) continue;
        if (!hayFichas && primera && ln.k !== CEN) continue;
        for (let s = 0; s + L <= N; s++) {
          if (ln.dr) probar(s, ln.k, 1, 0, w); else probar(ln.k, s, 0, 1, w);
        }
      }
    }
    if (mejor) return { t: "j", p: mejor };
    return e.bolsa.length >= MANO && Math.random() < 0.7 ? { t: "c" } : { t: "p" };
  }

  App.registrar({
    id: "palabreo",
    solo: true,
    jugadores: [2, 4],
    nombre: "Palabreo",
    icono: "🔤",
    color: "linear-gradient(140deg,#b9722f,#f2b705)",
    desc: "Forma palabras con tus fichas sobre el tablero.",
    reglas: [
      "Cada jugador tiene <b>7 fichas</b> con letras. En tu turno colocas letras en el tablero formando una palabra en <b>fila o columna</b>, que toque alguna que ya esté puesta.",
      "La primera palabra tiene que pasar por la <b>estrella ★</b> del centro.",
      "Para poner una ficha: <b>toca la ficha</b> de tu atril y luego <b>la casilla</b>, o <b>arrástrala</b> con el dedo. Para quitarla, toca la ficha puesta. Cuando esté lista, pulsa «Jugar».",
      "Todas las palabras que se formen (también las cruzadas) tienen que existir en el diccionario. Sin acentos: la Ñ sí vale. Sin nombres propios ni abreviaturas.",
      "Cada letra vale puntos (A, E, O, S… 1; Z 10, Ñ 8…). Las casillas de colores dan premio: <b>L×2 / L×3</b> multiplican la letra y <b>P×2 / P×3</b> la palabra entera.",
      "Si colocas las <b>7 fichas</b> de golpe, ¡Palabreo! +15 puntos.",
      "Si no se te ocurre nada, puedes <b>pasar</b> o <b>cambiar tus fichas</b> (pierdes el turno).",
      "Acaba cuando se vacía la bolsa y alguien se queda sin fichas, o cuando todos pasan dos veces seguidas. Gana quien más puntos tenga.",
    ],
    preparar() { return { seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      let vivo = true, off = null, estado = "cargando";
      let sel = null, pend = new Map(); // pend: casilla -> índice del atril
      const arranca = () => {
        if (!vivo) return;
        off = App.turnos(ctx, cfg());
      };
      function cfg() {
        return {
          fichas: ["🔤", "🔤", "🔤", "🔤"],
          retardo: 900,
          textoTurno: () => "Te toca: forma una palabra",
          puntos: (e) => e.pts,
          bot: (e, q) => { try { return botPalabreo({ ...e, atril: e.atriles[q] }, q); } catch (er) { console.error(er); return { t: "p" }; } },
          inicial() {
            const np = ctx.jugadores.length;
            const e = { turno: 0, np, seed: ctx.config.seed, tab: Array(N * N).fill(null), bolsa: [], atriles: Array.from({ length: np }, () => []), pts: Array(np).fill(0), primera: true, pases: 0, ult: null };
            Object.keys(CANT).forEach((l) => { for (let i = 0; i < CANT[l]; i++) e.bolsa.push(l); });
            mezclar(e, e.bolsa);
            for (let s = 0; s < np; s++) rob(e, s);
            return e;
          },
          aplicar(e, mov, q) {
            if (e.turno !== q || e.acabada) return;
            const sig = () => { e.turno = (q + 1) % e.np; };
            if (mov.t === "p") { e.pases++; e.ult = { q, pasa: true }; sig(); }
            else if (mov.t === "c") {
              if (e.bolsa.length < MANO) return;
              e.bolsa.push(...e.atriles[q]); e.atriles[q] = []; mezclar(e, e.bolsa); rob(e, q);
              e.pases++; e.ult = { q, cambia: true }; sig();
            } else if (mov.t === "j") {
              const at = e.atriles[q].slice();
              for (const p of mov.p) { const i = at.indexOf(p.l); if (i < 0) return; at.splice(i, 1); }
              const ev = evalua(e.tab, mov.p, e.primera);
              if (!ev.ok) return;
              mov.p.forEach((p) => (e.tab[p.r * N + p.c] = p.l));
              e.atriles[q] = at; rob(e, q);
              e.pts[q] += ev.pts; e.primera = false; e.pases = 0;
              e.ult = { q, pts: ev.pts, pal: ev.palabras.map((w) => w.txt), celdas: mov.p.map((p) => p.r * N + p.c), bingo: ev.bingo };
              sig();
            } else return;
            const fuera = e.atriles.findIndex((a) => !a.length);
            if ((!e.bolsa.length && fuera >= 0) || e.pases >= e.np * 2) {
              e.acabada = true;
              const resto = e.atriles.map((a) => a.reduce((s, l) => s + VALOR[l], 0));
              e.pts = e.pts.map((p, s) => p - resto[s] + (fuera === s ? resto.reduce((a, b) => a + b, 0) - resto[s] : 0));
              e.resto = resto;
            }
          },
          fin(e) {
            if (!e.acabada) return null;
            const m = Math.max(...e.pts), g = e.pts.map((p, s) => (p === m ? s : -1)).filter((s) => s >= 0);
            const txt = e.pts.map((p, s) => `${p}`).join(" – ") + " puntos";
            return g.length > 1 ? { ganador: -1, empate: g.length === e.np, ganadores: g, texto: "Empate. " + txt } : { ganador: g[0], ganadores: g, texto: txt };
          },
          pintar(el, e, api) {
            if (!api.miTurno) { sel = null; pend = new Map(); }
            const yo = api.yo, at = e.atriles[yo];
            const arriba = el.getBoundingClientRect().top;
            // ancho del móvil casi entero (el tablero sobresale un poco del margen) sin pasarse del alto
            const ancho = Math.min(window.innerWidth - 10, (el.clientWidth || 360) + 12, 640);
            const lado = Math.floor(Math.max(23 * N, Math.min(ancho - 8, window.innerHeight - arriba - (window.innerHeight < 700 ? 158 : 184) - (document.documentElement.classList.contains("grande") ? 14 : 0))) / N) - 2;
            const fs = Math.max(13, Math.floor(lado * 0.55));
            const puestas = [...pend].map(([i, k]) => ({ r: Math.floor(i / N), c: i % N, l: at[k] }));
            let ev = null, msg = "";
            if (api.miTurno && puestas.length) {
              ev = evalua(e.tab, puestas, e.primera);
              if (!ev.ok) msg = ev.motivo;
              else if (!DIC) msg = "Cargando el diccionario…";
              else { const mal = ev.palabras.filter((w) => !enDic(w.txt)); msg = mal.length ? `«${mal.map((w) => w.txt.toUpperCase()).join(", ")}» no está en el diccionario` : `${ev.palabras.map((w) => w.txt.toUpperCase()).join(" + ")}: ${ev.pts} puntos`; }
            } else if (e.ult) {
              const quien = e.ult.q === yo ? "Has" : `${api.esc(api.nombre(e.ult.q))} ha`;
              msg = e.ult.pasa ? `${quien} pasado` : e.ult.cambia ? `${quien} cambiado fichas` : `${quien} hecho ${e.ult.pal.map((w) => w.toUpperCase()).join(" + ")} (+${e.ult.pts})${e.ult.bingo ? " ¡PALABREO!" : ""}`;
            } else msg = api.miTurno ? "Empieza: la palabra pasa por la ★" : "";
            const ok = ev && ev.ok && DIC && ev.palabras.every((w) => enDic(w.txt));
            const celdas = [];
            for (let i = 0; i < N * N; i++) {
              const r = Math.floor(i / N), c = i % N, l = e.tab[i], pk = pend.get(i), pr = PREMIO[i];
              const ficha = (x, cls) => `<span class="pb-f ${cls || ""}" style="font-size:${fs}px">${x.toUpperCase()}<small>${VALOR[x]}</small></span>`;
              const esCen = i === CEN * N + CEN;
              celdas.push(`<button class="pb-c ${l || pk != null ? "" : esCen ? "" : pr || ""} ${esCen ? "cen" : ""} ${l || pk != null ? "lleno" : ""}" data-i="${i}" aria-label="${l ? "Letra " + l : esCen ? "Casilla central, estrella" : "Casilla vacía"}" style="width:${lado}px;height:${lado}px">${l ? ficha(l, e.ult && e.ult.celdas && e.ult.celdas.includes(i) ? "ult" : "") : pk != null ? ficha(at[pk], "nueva") : pr && !esCen ? `<span class="q">${ETQ[pr]}</span>` : ""}</button>`);
            }
            el.innerHTML = `<div class="pb">
              <div class="pb-tab" style="grid-template-columns:repeat(${N},${lado}px)">${celdas.join("")}</div>
              <div class="pb-info ${msg && ev && !ok ? "bad" : ""}">${msg || "&nbsp;"}</div>
              <div class="pb-atril">${at.map((l, k) => `<button class="pb-fb ${sel === k ? "sel" : ""} ${[...pend.values()].includes(k) ? "usada" : ""}" data-k="${k}" aria-label="Ficha ${l.toUpperCase()}, ${VALOR[l]} punto${VALOR[l] > 1 ? "s" : ""}" aria-pressed="${sel === k}"><span class="pb-f">${l.toUpperCase()}<small>${VALOR[l]}</small></span></button>`).join("")}</div>
              ${api.miTurno ? `<div class="pb-acc"><button class="btn menta" id="pb-ya" ${ok ? "" : "disabled"}>✔ Jugar</button><button class="btn" id="pb-rec">↩ Recoger</button><button class="btn" id="pb-pasa">Pasar</button>${e.bolsa.length >= MANO ? `<button class="btn" id="pb-cambia">🔀 Cambiar</button>` : ""}</div>` : `<div class="pb-info" style="color:var(--tinta);text-shadow:none">Bolsa: ${e.bolsa.length} fichas</div>`}
            </div>`;
            let arr = null, trasArr = false;
            el.querySelectorAll(".pb-fb").forEach((b) => {
              b.onclick = () => {
                if (trasArr) { trasArr = false; return; }
                if (!api.miTurno) return;
                const k = +b.dataset.k; if ([...pend.values()].includes(k)) return;
                sel = sel === k ? null : k; api.sonido.toc(); api.refrescar();
              };
              // arrastrar la ficha del atril a una casilla
              b.onpointerdown = (ev) => {
                const k = +b.dataset.k;
                if (!api.miTurno || [...pend.values()].includes(k)) return;
                arr = { k, x: ev.clientX, y: ev.clientY, on: false, fant: null, sobre: null };
                try { b.setPointerCapture(ev.pointerId); } catch (er) {}
              };
              b.onpointermove = (ev) => {
                if (!arr) return;
                if (!arr.on) {
                  if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 8) return;
                  arr.on = true;
                  arr.fant = document.createElement("div"); arr.fant.className = "pb-arr"; arr.fant.innerHTML = b.innerHTML; document.body.appendChild(arr.fant);
                  b.style.opacity = ".35";
                }
                arr.fant.style.left = ev.clientX + "px"; arr.fant.style.top = ev.clientY + "px";
                const t = document.elementFromPoint(ev.clientX, ev.clientY - 30);
                const c = t && t.closest && t.closest(".pb-c");
                if (arr.sobre && arr.sobre !== c) arr.sobre.classList.remove("sobre");
                arr.sobre = c && !e.tab[+c.dataset.i] && !pend.has(+c.dataset.i) ? c : null;
                if (arr.sobre) arr.sobre.classList.add("sobre");
              };
              const fin = () => {
                if (!arr) return;
                const a = arr; arr = null;
                if (a.fant) a.fant.remove();
                if (!a.on) return;
                trasArr = true; setTimeout(() => (trasArr = false), 300);
                b.style.opacity = "";
                if (a.sobre) { sel = a.k; colocar(+a.sobre.dataset.i); } else api.refrescar();
              };
              b.onpointerup = fin;
              b.onpointercancel = fin;
            });
            const colocar = (i) => {
              if (e.tab[i] || pend.has(i)) return;
              if (sel == null) return api.aviso("Toca primero una ficha de tu atril");
              pend.set(i, sel); sel = null;
              const usadas = [...pend.values()]; const libre = at.findIndex((_, k) => !usadas.includes(k)); sel = libre >= 0 ? libre : null;
              api.sonido.toc(); api.refrescar();
            };
            el.querySelectorAll(".pb-c").forEach((b) => (b.onclick = () => {
              if (!api.miTurno) return;
              const i = +b.dataset.i;
              if (pend.has(i)) { pend.delete(i); api.sonido.toc(); return api.refrescar(); }
              if (e.tab[i]) return;
              colocar(i); // luego pasa sola a la siguiente ficha libre
            }));
            const q = (id, f) => { const b = el.querySelector(id); if (b) b.onclick = f; };
            q("#pb-rec", () => { pend = new Map(); sel = null; api.refrescar(); });
            q("#pb-ya", () => { const p = puestas.slice(); pend = new Map(); sel = null; api.sonido.bien(); api.vibrar(20); api.jugar({ t: "j", p }); });
            q("#pb-pasa", async () => { if (await ctx.confirmar("¿Pasar el turno?", "Pasar", "No")) { pend = new Map(); sel = null; api.jugar({ t: "p" }); } });
            q("#pb-cambia", async () => { if (await ctx.confirmar("¿Cambiar todas tus fichas? Pierdes el turno.", "Cambiar", "No")) { pend = new Map(); sel = null; api.jugar({ t: "c" }); } });
          },
        };
      }
      // el diccionario se carga a la vez; en solitario hay que esperarlo para que juegue la máquina
      const carga = cargarDic().then(() => { if (vivo && off) off.refrescar && 0; });
      if (ctx.solo) {
        ctx.el.innerHTML = `<p class="centro lema" style="margin-top:40px">📖 Preparando el diccionario…</p>`;
        carga.then(arranca).catch(() => { ctx.el.innerHTML = `<p class="centro lema">No se ha podido cargar el diccionario. Comprueba la conexión y vuelve a entrar.</p>`; });
      } else {
        arranca();
        carga.then(() => { if (vivo) window.dispatchEvent(new Event("resize")); }).catch(() => ctx.aviso("No se ha podido cargar el diccionario"));
      }
      return () => { vivo = false; if (off) off(); };
    },
  });
})();
