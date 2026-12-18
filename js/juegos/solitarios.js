/* ============================================================
   Solitarios: Klondike (el solitario de siempre) y Spider.
   Un solo jugador. Se juega tocando: toca la carta (o la fila de
   cartas) que quieres mover y luego el sitio al que va.
   ============================================================ */
(function () {
  "use strict";
  const PALO = ["\u2660\uFE0E", "\u2665\uFE0E", "\u2666\uFE0E", "\u2663\uFE0E"]; // picas, corazones, diamantes, tréboles
  const ROJO = (s) => s === 1 || s === 2;
  const RK = (r) => (r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r));
  App.util.css("solitarios", `
.so{position:relative;width:100%;border-width:6px;border-radius:16px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.so-c{touch-action:none;position:absolute;border-radius:6px;background:linear-gradient(160deg,#fffdf6,#f3ead3);box-shadow:0 1.5px 0 rgba(42,29,21,.45),inset 0 -2px 0 rgba(120,80,20,.12);font-weight:800;overflow:hidden;transition:left .18s,top .18s}
.so-c .a{position:absolute;left:2px;top:1px;line-height:1.0;font-weight:800}
.so-c .m{position:absolute;right:0;left:0;bottom:2px;text-align:center;line-height:1}
.so-c.r{color:#d6293f}.so-c.n{color:var(--tinta)}
.so-c.dorso{background:radial-gradient(circle at 50% 50%,transparent 38%,rgba(0,0,0,.18) 100%),repeating-linear-gradient(45deg,rgba(255,236,214,.35) 0 1.5px,transparent 1.5px 6px),repeating-linear-gradient(-45deg,rgba(255,236,214,.35) 0 1.5px,transparent 1.5px 6px),#9a2f2a;border:2.5px solid #fffdf6;box-shadow:inset 0 0 0 1.5px #9a2f2a,inset 0 0 0 2.5px rgba(255,236,214,.7),0 1.5px 0 rgba(0,0,0,.45)}
.so-c.sel{box-shadow:0 0 0 3px #e7b53c,0 1.5px 0 rgba(42,29,21,.45);z-index:50}
.so-h{position:absolute;border-radius:6px;border:2px dashed rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.75);font-weight:800}
.so-c.arr{transition:none;z-index:80;box-shadow:0 0 0 3px #e7b53c,0 10px 16px rgba(0,0,0,.45)}
.so-c.pista,.so-h.pista{outline:4px solid #ff4f6d;z-index:60;animation:soPista .6s ease-in-out infinite alternate}
@keyframes soPista{to{outline-color:#ffc93c}}
.so-h.p{border-color:rgba(255,201,60,.95)}
.so-barra{display:flex;gap:6px;margin-top:8px;align-items:center}
.so-barra .btn{flex:1;min-height:40px;font-size:.86rem;padding:6px 8px}
.so-info{text-align:center;font-weight:800;font-size:.8rem;color:var(--tinta);text-shadow:none;height:22px;line-height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.so-barra .info{flex:1.2;text-align:center;font-weight:800;font-size:.8rem;color:#fff;text-shadow:0 2px 0 rgba(42,29,21,.3)}
.so-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.so-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const barajar = (arr, seed) => { const r = rng(seed); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const copia = (x) => JSON.parse(JSON.stringify(x));

  /** Motor común: pintado por posiciones absolutas y gestión de toques. */
  function montar(ctx, motor) {
    let S = ctx.estado && ctx.estado.juego === motor.id ? ctx.estado : motor.nuevo(ctx.config);
    let sel = null, vivo = true, aviso = "", hint = null, th = null;
    const guarda = () => ctx.guardar(S);
    const hist = [];
    const push = () => { hist.push(JSON.stringify(S)); if (hist.length > 300) hist.shift(); };
    guarda();

    function pintar() {
      if (!vivo) return;
      const el = ctx.el;
      const W = Math.min(window.innerWidth, Math.max(280, (el.clientWidth || 360) + 16)), g = motor.sep;
      const MB = 12; // grosor del marco de madera (6px por lado)
      const N = motor.cols, cw = Math.floor((W - MB - 6 - (N - 1) * g) / N), ch = Math.floor(cw * (motor.proporcion || 1.5));
      const top = el.getBoundingClientRect().top + window.scrollY;
      const H = Math.max(300, window.innerHeight - top - 116);
      const peq = cw < 40, fs = Math.max(12, Math.floor(cw * (peq ? 0.58 : 0.5)));
      const cartas = []; // html
      const pos = (i) => 3 + i * (cw + g);
      const ph = (z, idx) => (hint && hint.marks.some((m) => m[0] === z && m[1] === idx) ? " pista" : "");
      const carta = (c, x, y, extra0, z, idx) => (extra0 = (extra0 || "") + ph(z, idx), c.u ? 0 : 0, true) && c.u
        ? `<div class="so-c ${ROJO(c.s) ? "r" : "n"} ${extra0 || ""}" data-z="${z}" data-i="${idx}" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;font-size:${fs}px"><span class="a">${peq ? `${RK(c.r)}<br>${PALO[c.s]}` : `${RK(c.r)}${PALO[c.s]}`}</span>${peq ? "" : `<span class="m" style="font-size:${Math.floor(cw * 0.62)}px">${PALO[c.s]}</span>`}</div>`
        : `<div class="so-c dorso ${extra0 || ""}" data-z="${z}" data-i="${idx}" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px"></div>`;
      const hueco = (x, y, z, txt, cls) => `<div class="so-h ${cls || ""}${ph(z, -1)}" data-z="${z}" data-i="-1" style="left:${x}px;top:${y}px;width:${cw}px;height:${ch}px;font-size:${fs}px">${txt || ""}</div>`;
      const alto = motor.pintarCartas(S, { cartas, pos, carta, hueco, cw, ch, H: H - MB, sel, g });
      const hTot = H;
      const hayDeshacer = hist.length > 0;
      el.innerHTML = `<div class="so marco-madera tapete" id="so-m" style="height:${hTot}px;width:${W}px;margin-left:-8px">${cartas.join("")}</div>
        <div class="so-info">${aviso || (hint && hint.txt) || motor.info(S)}</div><div class="so-barra" style="margin-top:0"><button class="btn" id="so-und" ${hayDeshacer ? "" : "disabled"}>Deshacer</button><button class="btn mostaza" id="so-pis">Pista</button>${motor.auto ? `<button class="btn menta" id="so-auto">Subir</button>` : ""}${motor.reparte ? `<button class="btn menta" id="so-rep">Repartir</button>` : ""}<button class="btn" id="so-nueva">Nueva</button></div>
        ${motor.gana(S) ? `<div class="so-fin"><div class="tarjeta col" style="gap:8px"><h2>¡Has ganado!</h2><p class="peq" style="margin:0">En ${S.movs} movimientos.</p><div class="fila"><button class="btn crece" id="so-menu">Otro juego</button><button class="btn tomate crece" id="so-otra">Otra partida</button></div></div></div>` : ""}`;
      const mesa = el.querySelector("#so-m");
      mesa.onclick = (ev) => {
        if (trasArrastre) { trasArrastre = false; return; }
        const t = ev.target.closest("[data-z]"); if (!t) { sel = null; pintar(); return; }
        toca(t.dataset.z, +t.dataset.i);
      };
      if (motor.arrastre) arrastrable(mesa, cw, g);
      const b = (id, f) => { const x = el.querySelector(id); if (x) x.onclick = f; };
      b("#so-pis", () => { sel = null; hint = motor.pista(S); clearTimeout(th); th = setTimeout(() => { hint = null; pintar(); }, 6000); ctx.sonido.toc(); pintar(); });
      b("#so-und", () => { hint = null; if (hist.length) { S = JSON.parse(hist.pop()); sel = null; aviso = ""; guarda(); pintar(); } });
      b("#so-nueva", async () => { if (motor.gana(S) || (await ctx.confirmar("¿Empezar otra partida?", "Sí, otra", "No"))) ctx.otraVez(); });
      b("#so-otra", () => ctx.otraVez());
      b("#so-menu", () => ctx.menu());
      b("#so-rep", () => { hint = null; const h = { push, deshaz: () => hist.pop(), aviso: (t) => (aviso = t) }; if (motor.reparte(S, h)) { sel = null; ctx.sonido.toc(); } else ctx.sonido.mal(); guarda(); pintar(); });
      b("#so-auto", () => { hint = null; push(); const n = motor.auto(S); if (!n) { hist.pop(); aviso = "No hay cartas que subir"; } else { aviso = ""; ctx.sonido.bien(); } sel = null; guarda(); pintar(); });
    }

    /** Arrastrar con el dedo: se levanta la carta (y las de encima) y se suelta en otra columna */
    let trasArrastre = false;
    function arrastrable(mesa, cw, g) {
      let ini = null;
      mesa.onpointerdown = (ev) => {
        const t = ev.target.closest(".so-c[data-z^='t']"); if (!t) return;
        ini = { z: t.dataset.z, i: +t.dataset.i, x: ev.clientX, y: ev.clientY, on: false, els: [] };
      };
      mesa.onpointermove = (ev) => {
        if (!ini) return;
        const dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
        if (!ini.on) {
          if (Math.hypot(dx, dy) < 10) return;
          const r = motor.toque(S, null, ini.z, ini.i, { push() {}, deshaz() {}, aviso() {}, soloMirar: true });
          if (!r || !r.sel) { ini = null; return; }
          ini.on = true; hint = null;
          ini.els = [...mesa.querySelectorAll(`.so-c[data-z="${ini.z}"]`)].filter((c) => +c.dataset.i >= ini.i);
          ini.els.forEach((c) => c.classList.add("arr"));
          try { mesa.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        ev.preventDefault();
        ini.els.forEach((c) => (c.style.transform = `translate(${dx}px,${dy}px)`));
      };
      const suelta = (ev) => {
        if (!ini) return;
        const a = ini; ini = null;
        if (!a.on) return;
        trasArrastre = true; setTimeout(() => (trasArrastre = false), 350);
        const r = mesa.getBoundingClientRect();
        const c = Math.floor((ev.clientX - r.left - 6 - 3 + g / 2) / (cw + g));
        const col = motor.cols && S.tab[c];
        if (!col || "t" + c === a.z) { pintar(); return; }
        sel = { z: a.z, i: a.i };
        toca("t" + c, col.length - 1);
      };
      mesa.onpointerup = suelta;
      mesa.onpointercancel = () => { if (ini && ini.on) pintar(); ini = null; };
    }

    function toca(z, i) {
      aviso = ""; hint = null;
      const r = motor.toque(S, sel, z, i, { push, deshaz: () => hist.pop(), aviso: (t) => (aviso = t) });
      if (r && r.movido) { sel = null; ctx.sonido.toc(); if (motor.gana(S)) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); } }
      else if (r && r.sel !== undefined) { sel = r.sel; if (r.sel) ctx.sonido.toc(); }
      else if (r && r.mal) { ctx.sonido.mal(); }
      S.movs = S.movs || 0;
      guarda(); pintar();
    }
    const rd = () => pintar();
    window.addEventListener("resize", rd);
    pintar();
    return () => { vivo = false; clearTimeout(th); window.removeEventListener("resize", rd); };
  }

  /* ======================= KLONDIKE ======================= */
  const K = {
    id: "klondike", cols: 7, sep: 4,
    nuevo(cfg) {
      const d = [];
      for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ s, r, u: false });
      barajar(d, cfg.seed);
      const tab = [];
      for (let c = 0; c < 7; c++) { const col = d.splice(0, c + 1); col[col.length - 1].u = true; tab.push(col); }
      return { juego: "klondike", tres: cfg.tres, stock: d, waste: [], found: [[], [], [], []], tab, movs: 0 };
    },
    gana: (S) => S.found.every((f) => f.length === 13),
    info: (S) => `${S.movs} movimientos`,
    pintarCartas(S, o) {
      const { carta, hueco, pos, cw, ch, H, sel, cartas } = o;
      // fila de arriba: mazo, descarte (abanico) y 4 montones
      cartas.push(S.stock.length ? carta({ u: false }, pos(0), 4, "", "stock", S.stock.length - 1) : hueco(pos(0), 4, "stock", "↺"));
      const w = S.waste, ver = w.slice(-(S.tres ? 3 : 1));
      if (!w.length) cartas.push(hueco(pos(1), 4, "waste", ""));
      ver.forEach((c, k) => cartas.push(carta({ ...c, u: true }, pos(1) + k * Math.floor(cw * 0.3), 4, sel && sel.z === "waste" && k === ver.length - 1 ? "sel" : "", "waste", w.length - ver.length + k)));
      for (let f = 0; f < 4; f++) {
        const p = S.found[f];
        cartas.push(p.length ? carta({ ...p[p.length - 1], u: true }, pos(3 + f), 4, "", "f" + f, p.length - 1) : hueco(pos(3 + f), 4, "f" + f, PALO[f]));
      }
      // tablero
      const y0 = ch + 14, disp = H - y0 - 4;
      let maxY = y0 + ch;
      S.tab.forEach((col, c) => {
        if (!col.length) { cartas.push(hueco(pos(c), y0, "t" + c, "K")); return; }
        const sd = ch * 0.14, su = ch * 0.4;
        const dn = col.filter((x) => !x.u).length, up = col.length - dn;
        const necesario = dn * sd + Math.max(0, up - 1) * su + ch;
        const esc = Math.min(1, disp / necesario);
        let y = y0;
        col.forEach((x, i) => {
          const s = sel && sel.z === "t" + c && i >= sel.i;
          cartas.push(carta(x, pos(c), Math.round(y), s ? "sel" : "", "t" + c, i));
          y += (x.u ? su : sd) * esc;
        });
        maxY = Math.max(maxY, y - (col[col.length - 1].u ? su : sd) * esc + ch);
      });
      return maxY;
    },
    toque(S, sel, z, i, h) {
      const encaja = (c, destino) => !destino ? c.r === 13 : destino.u && ROJO(c.s) !== ROJO(destino.s) && destino.r === c.r + 1;
      const flip = (col) => { if (col.length && !col[col.length - 1].u) col[col.length - 1].u = true; };
      if (z === "stock") {
        h.push();
        if (S.stock.length) { const n = Math.min(S.tres ? 3 : 1, S.stock.length); for (let k = 0; k < n; k++) { const c = S.stock.pop(); c.u = true; S.waste.push(c); } }
        else if (S.waste.length) { S.stock = S.waste.reverse().map((c) => ({ ...c, u: false })); S.waste = []; }
        else { h.deshaz(); return { sel: null }; }
        S.movs++; return { movido: true };
      }
      // origen de lo que hay seleccionado
      const toma = (s) => (s.z === "waste" ? [S.waste[S.waste.length - 1]] : s.z[0] === "t" ? S.tab[+s.z.slice(1)].slice(s.i) : []);
      const quita = (s) => { if (s.z === "waste") S.waste.pop(); else { const col = S.tab[+s.z.slice(1)]; col.splice(s.i); flip(col); } };
      if (sel) {
        const mov = toma(sel);
        if (mov.length && mov[0]) {
          if (z[0] === "f") {
            const f = +z.slice(1), p = S.found[f];
            if (mov.length === 1 && mov[0].s === f && mov[0].r === p.length + 1) { h.push(); quita(sel); p.push({ ...mov[0], u: true }); S.movs++; return { movido: true }; }
          } else if (z[0] === "t") {
            const c = +z.slice(1), col = S.tab[c];
            if (!(sel.z === z) && encaja(mov[0], col[col.length - 1])) { h.push(); quita(sel); col.push(...mov); S.movs++; return { movido: true }; }
          }
          // el mismo otra vez: intenta subirlo a su montón
          if (sel.z === z && (z === "waste" || i === S.tab[+z.slice(1)].length - 1) && mov.length === 1) {
            const p = S.found[mov[0].s];
            if (mov[0].r === p.length + 1) { h.push(); quita(sel); p.push({ ...mov[0], u: true }); S.movs++; return { movido: true }; }
            return { sel: null };
          }
        }
      }
      // nueva selección
      if (z === "waste" && S.waste.length) return { sel: { z, i: S.waste.length - 1 } };
      if (z[0] === "t" && i >= 0) { const col = S.tab[+z.slice(1)]; if (col[i] && col[i].u) return { sel: { z, i } }; }
      if (sel) { h.aviso("Ese movimiento no se puede"); return { mal: true, sel: null }; }
      return { sel: null };
    },
    pista(S) {
      const encaja = (c, d) => (!d ? c.r === 13 : d.u && ROJO(c.s) !== ROJO(d.s) && d.r === c.r + 1);
      const tops = [{ z: "waste", i: S.waste.length - 1, c: S.waste[S.waste.length - 1] }, ...S.tab.map((col, k) => ({ z: "t" + k, i: col.length - 1, c: col[col.length - 1] }))];
      for (const t of tops) if (t.c && t.c.u && t.c.r === S.found[t.c.s].length + 1) return { txt: "Sube esta carta a su montón", marks: [[t.z, t.i], ["f" + t.c.s, S.found[t.c.s].length - 1]] };
      let mejor = null, ms = -1;
      S.tab.forEach((col, k) => col.forEach((c, i) => {
        if (!c.u) return;
        S.tab.forEach((d, j) => {
          if (j === k || !encaja(c, d[d.length - 1])) return;
          if (!d.length && i === 0) return; // pasar un Rey de una columna vacía a otra no sirve
          const sc = (i > 0 && !col[i - 1].u ? 3 : 0) + (i === 0 ? 1 : 0) + (!d.length ? 0.5 : 0);
          if (sc > ms) { ms = sc; mejor = { txt: i > 0 && !col[i - 1].u ? "Mueve esta carta: destapas una nueva" : "Puedes mover esta carta aquí", marks: [["t" + k, i], ["t" + j, d.length ? d.length - 1 : -1]] }; }
        });
      }));
      const w = S.waste[S.waste.length - 1];
      if (w) S.tab.forEach((d, j) => { if (encaja(w, d[d.length - 1]) && ms < 3) { ms = 3; mejor = { txt: "Pon la carta del descarte aquí", marks: [["waste", S.waste.length - 1], ["t" + j, d.length ? d.length - 1 : -1]] }; } });
      if (mejor) return mejor;
      if (S.stock.length || S.waste.length) return { txt: "Roba una carta del mazo", marks: [["stock", S.stock.length ? S.stock.length - 1 : -1]] };
      return { txt: "No veo más movimientos. Prueba Deshacer", marks: [] };
    },
    auto(S) {
      let n = 0, hubo = true;
      while (hubo) {
        hubo = false;
        const srcs = [...S.tab.map((c, k) => ({ lista: c, k })), { lista: S.waste, k: -1 }];
        for (const o of srcs) {
          const c = o.lista[o.lista.length - 1];
          if (c && c.u && c.r === S.found[c.s].length + 1) { S.found[c.s].push(o.lista.pop()); if (o.k >= 0 && o.lista.length) o.lista[o.lista.length - 1].u = true; S.movs++; n++; hubo = true; }
        }
      }
      return n;
    },
  };

  /* ======================= SPIDER ======================= */
  /** Mejor columna para llevar la fila que empieza en (k, i), o -1. Prefiere el mismo palo y no vacía columnas a lo tonto. */
  function destinoSP(S, k, i) {
    const col = S.tab[k], c = col[i];
    let mejor = -1, ms = -1;
    S.tab.forEach((d, j) => {
      if (j === k) return;
      const u = d[d.length - 1];
      if (u && !(u.u && u.r === c.r + 1)) return;
      if (!u && i === 0) return; // mover una columna entera a otra vacía no sirve de nada
      const sc = u ? (u.s === c.s ? 10 : 5) + (i > 0 && !col[i - 1].u ? 2 : 0) : 1;
      if (sc > ms) { ms = sc; mejor = j; }
    });
    return mejor;
  }
  const SP = {
    id: "spider", cols: 10, sep: 1, proporcion: 1.62, arrastre: true,
    nuevo(cfg) {
      const d = [], ps = cfg.palos;
      for (let k = 0; k < 8; k++) for (let r = 1; r <= 13; r++) d.push({ s: k % ps, r, u: false });
      barajar(d, cfg.seed);
      const tab = [];
      for (let c = 0; c < 10; c++) { const col = d.splice(0, c < 4 ? 6 : 5); col[col.length - 1].u = true; tab.push(col); }
      return { juego: "spider", palos: ps, stock: d, tab, hechos: 0, movs: 0 };
    },
    gana: (S) => S.hechos === 8,
    info: (S) => `${S.hechos}/8 · ${S.stock.length / 10} repartos`,
    pintarCartas(S, o) {
      const { carta, hueco, pos, cw, ch, H, sel, cartas } = o;
      const y0 = 4, disp = H - 8;
      let maxY = y0 + ch;
      S.tab.forEach((col, c) => {
        if (!col.length) { cartas.push(hueco(pos(c), y0, "t" + c, "")); return; }
        const sd = ch * 0.16, su = ch * 0.62;
        const dn = col.filter((x) => !x.u).length, up = col.length - dn;
        const necesario = dn * sd + Math.max(0, up - 1) * su + ch;
        const esc = Math.min(1, disp / necesario);
        let y = y0;
        col.forEach((x, i) => {
          cartas.push(carta(x, pos(c), Math.round(y), sel && sel.z === "t" + c && i >= sel.i ? "sel" : "", "t" + c, i));
          y += (x.u ? su : sd) * esc;
        });
        maxY = Math.max(maxY, y - (col[col.length - 1].u ? su : sd) * esc + ch);
      });
      return Math.max(maxY, H * 0.9);
    },
    toque(S, sel, z, i, h) {
      const flip = (col) => { if (col.length && !col[col.length - 1].u) col[col.length - 1].u = true; };
      const completa = (col) => {
        if (col.length < 13) return false;
        const f = col.slice(-13);
        if (!f.every((c, k) => c.u && c.s === f[0].s && c.r === 13 - k)) return false;
        col.splice(-13); flip(col); S.hechos++; return true;
      };
      const secuencia = (col, i) => { for (let k = i; k < col.length - 1; k++) if (!(col[k].u && col[k + 1].s === col[k].s && col[k + 1].r === col[k].r - 1)) return false; return col[i].u; };
      if (z === "stock") return null;
      if (sel && z[0] === "t") {
        const a = S.tab[+sel.z.slice(1)], c = S.tab[+z.slice(1)];
        const mov = a.slice(sel.i);
        if (sel.z !== z && mov.length && (!c.length || (c[c.length - 1].u && c[c.length - 1].r === mov[0].r + 1))) {
          h.push(); a.splice(sel.i); c.push(...mov); flip(a); completa(c); S.movs++; return { movido: true };
        }
      }
      if (z[0] === "t" && i >= 0) {
        const col = S.tab[+z.slice(1)];
        if (col[i] && secuencia(col, i)) {
          if (sel && sel.z === z && sel.i === i) return { sel: null };
          if (!sel && !h.soloMirar) {
            // movimiento rápido: con un toque va al mejor sitio posible
            const j = destinoSP(S, +z.slice(1), i);
            if (j >= 0) { const c = S.tab[j], mov = col.splice(i); h.push(); c.push(...mov); flip(col); completa(c); S.movs++; return { movido: true }; }
          }
          return { sel: { z, i } };
        }
        if (col[i] && !col[i].u) { h.aviso("Esa carta está boca abajo"); }
        else if (col[i]) h.aviso("Solo se mueven cartas seguidas del mismo palo");
      }
      if (sel) { if (z[0] === "t") h.aviso("Ahí no cabe: tiene que ser la carta justo mayor"); return { mal: true, sel: null }; }
      return { sel: null };
    },
    pista(S) {
      const seq = (col, i) => { for (let k = i; k < col.length - 1; k++) if (!(col[k].u && col[k + 1].s === col[k].s && col[k + 1].r === col[k].r - 1)) return false; return col[i].u; };
      let mejor = null, ms = -1;
      S.tab.forEach((col, k) => col.forEach((c, i) => {
        if (!seq(col, i)) return;
        S.tab.forEach((d, j) => {
          if (j === k) return;
          const u = d[d.length - 1];
          if (u ? !(u.u && u.r === c.r + 1) : i === 0) return;
          if (i > 0 && col[i - 1].u && col[i - 1].s === c.s && col[i - 1].r === c.r + 1 && (!u || u.s !== c.s)) return; // rompería una escalera
          const sc = (u && u.s === c.s ? 4 : 0) + (i > 0 && !col[i - 1].u ? 3 : 0) + (i === 0 ? 1 : 0) + (col.length - i) * 0.1;
          if (sc > ms) { ms = sc; mejor = { txt: u && u.s === c.s ? "Mueve esta carta: sigue la escalera del mismo palo" : "Puedes mover esta carta aquí", marks: [["t" + k, i], ["t" + j, d.length ? d.length - 1 : -1]] }; }
        });
      }));
      if (mejor) return mejor;
      if (S.stock.length) return { txt: S.tab.some((c) => !c.length) ? "Llena las columnas vacías y reparte" : "Sin movimientos: pulsa Repartir", marks: [] };
      return { txt: "No veo más movimientos. Prueba Deshacer", marks: [] };
    },
    reparte(S, h) {
      if (!S.stock.length) { h.aviso("Ya no quedan cartas por repartir"); return false; }
      if (S.tab.some((c) => !c.length)) { h.aviso("Rellena las columnas vacías antes de repartir"); return false; }
      h.push();
      S.tab.forEach((col) => { const c = S.stock.pop(); c.u = true; col.push(c); });
      S.tab.forEach((col) => {
        if (col.length >= 13) { const f = col.slice(-13); if (f.every((c, k) => c.s === f[0].s && c.r === 13 - k)) { col.splice(-13); if (col.length) col[col.length - 1].u = true; S.hechos++; } }
      });
      S.movs++; return true;
    },
  };
  App.registrar({
    id: "klondike", solo: true, sinRival: true, jugadores: [1, 1],
    nombre: "Solitario", icono: "\u2660\uFE0E", color: "linear-gradient(140deg,#6e5230,#c98f00)",
    desc: "El solitario de siempre: ordena las cartas en cuatro montones.",
    reglas: [
      "Objetivo: llevar las 52 cartas a los <b>cuatro montones de arriba a la derecha</b>, uno por palo, de la A a la K.",
      "En las 7 columnas se apilan cartas <b>en orden descendente y alternando color</b> (un 6 rojo sobre un 7 negro).",
      "Toca una carta (o el principio de una fila de cartas) y luego la columna a la que quieres llevarla. Solo la K puede ir a una columna vacía.",
      "Toca el mazo de arriba a la izquierda para <b>robar</b>. Si se acaba, tócalo otra vez para darle la vuelta.",
      "Para subir una carta a su montón, tócala dos veces o pulsa «Subir» para subir todas las que puedas.",
      "Si te equivocas, pulsa «Deshacer».",
    ],
    opciones: [{ id: "tres", nombre: "Cartas al robar", valores: [[0, "1 carta (más fácil)"], [1, "3 cartas (clásico)"]] }],
    preparar(op) { return { tres: +op.tres === 1, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) { return montar(ctx, K); },
  });

  App.registrar({
    id: "spider", solo: true, sinRival: true, jugadores: [1, 1],
    nombre: "Spider", icono: "\u2663\uFE0E", color: "linear-gradient(140deg,#2a1d15,#7a4fdb)",
    desc: "Solitario de 10 columnas: forma escaleras completas de K a A.",
    reglas: [
      "Objetivo: formar <b>8 escaleras completas del mismo palo, de K a A</b>. Cada vez que completas una, se retira sola.",
      "Se puede poner una carta (o una fila de cartas) sobre otra <b>de un número mayor</b>, del palo que sea. Pero solo se pueden <b>mover juntas</b> las cartas seguidas del mismo palo.",
      "Toca una carta y va sola al mejor sitio. También puedes arrastrarla con el dedo, o tocarla y luego tocar la columna a la que va. Una columna vacía admite cualquier carta.",
      "Cuando no tengas más movimientos, <b>reparte</b> una carta nueva en cada columna con el mazo (es el botón «Repartir»). Antes no puede haber columnas vacías.",
      "Empieza con 1 palo, que es lo más fácil; con 2 o 4 palos es mucho más difícil.",
      "Si te equivocas, pulsa «Deshacer».",
    ],
    opciones: [{ id: "palos", nombre: "Palos", valores: [[1, "1 palo (fácil)"], [2, "2 palos"], [4, "4 palos (experto)"]] }],
    preparar(op) { return { palos: +op.palos || 1, seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) { return montar(ctx, SP); },
  });
})();
