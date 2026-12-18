/* ============================================================
   Pagoda — solitario de fichas apiladas (de la familia del
   "mahjong solitario"). Quita las fichas de dos en dos, siempre
   parejas iguales y libres. Diseño y dibujos propios. Un jugador.
   La colocación siempre tiene solución al empezar.
   ============================================================ */
(function () {
  "use strict";
  const GLIFOS = ["\u25CF", "\u25A0", "\u25B2", "\u25C6", "\u2605", "\u271A"]; // ● ■ ▲ ◆ ★ ✚
  const COLORES = ["#d6293f", "#2f6fe0", "#1f8f5b", "#c98f00"];
  const NCARAS = 23;
  App.util.css("pagoda", `
.pg{position:relative;width:100%;background:linear-gradient(160deg,#2f9e6e,#1f7a55);border-radius:18px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.2),0 5px 0 rgba(42,27,61,.25);user-select:none;touch-action:manipulation;overflow:hidden}
.pg-t{position:absolute;border-radius:7px;background:linear-gradient(150deg,#fffdf4,#efe3c2);display:flex;align-items:center;justify-content:center;font-weight:800;cursor:pointer;transition:filter .15s,transform .15s,opacity .25s}
.pg-t.bloq{filter:brightness(.8) saturate(.8)}
.pg-t.sel{box-shadow:0 0 0 3px #ffc93c,3px 3px 0 #9a8452 !important;transform:translateY(-3px)}
.pg-t.pista{animation:pgPista .5s ease-in-out infinite alternate}
@keyframes pgPista{to{box-shadow:0 0 0 3px #ff4f6d,3px 3px 0 #9a8452;transform:translateY(-3px)}}
.pg-barra{display:flex;gap:6px;margin-top:8px}
.pg-barra .btn{flex:1;min-height:40px;font-size:.84rem;padding:6px 8px}
.pg-info{text-align:center;font-weight:800;font-size:.8rem;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);height:22px;line-height:22px;margin-top:6px}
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
      "Hay <b>92 fichas apiladas</b> en tres pisos. Tienes que quitarlas todas, <b>de dos en dos</b>.",
      "Solo puedes quitar parejas de fichas <b>iguales</b> (mismo dibujo y mismo color) y que estén <b>libres</b>.",
      "Una ficha está libre si <b>no tiene ninguna encima</b> y puede deslizarse hacia la izquierda o hacia la derecha (al menos uno de sus dos lados está vacío). Las fichas libres se ven más claras.",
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
      const cara = (f) => ({ g: GLIFOS[f % 6], c: COLORES[Math.floor(f / 6)] });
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
        const u = Math.floor(Math.min((W - 16) / 19, (window.innerHeight - top - 130) / 13.5));
        const tw = 2 * u, th = Math.round(2.5 * u), uy = th / 2;
        const ancho = 19 * u + 12, alto = Math.round(13 * uy + 14);
        const lib = new Set(libres(S.vivas));
        const orden = S.vivas.slice().sort((a, b) => POS[a].z - POS[b].z || POS[a].y - POS[b].y || POS[a].x - POS[b].x);
        const hay = parejas().length;
        const ganado = !S.vivas.length;
        const fs = Math.floor(tw * 0.62), ox = Math.floor((W - 18 * u) / 2);
        el.innerHTML = `<div class="pg" style="height:${alto}px">${orden.map((i) => {
          const p = POS[i], k = cara(S.cara[i]), l = lib.has(i);
          const x = ox + p.x * u - p.z * 4, y = 8 + p.y * uy - p.z * 5;
          return `<div class="pg-t ${l ? "" : "bloq"} ${sel === i ? "sel" : ""} ${pista && pista.includes(i) ? "pista" : ""}" data-i="${i}" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px;color:${k.c};font-size:${fs}px;box-shadow:${p.z ? "4px 5px 0 #8a7240," : "3px 3px 0 #9a8452,"}inset 0 0 0 1.5px rgba(120,90,30,.35)">${k.g}</div>`;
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
