/* ============================================================
   demo.js — «Ver cómo se juega»: mini vídeo animado de cada juego.
   No hay ficheros de vídeo: cada demo es una lista de pasos con
   texto corto y fotogramas que mueven fichas, cartas y un dedo
   sobre un escenario. Las piezas con la misma clave se deslizan de
   un sitio a otro (transiciones CSS), así que parece un vídeo.

   Demo.def("id", (h) => ({ ar, fondo, pasos: [{ t, f: [ ... ] }] }))
     ar    = ancho/alto del escenario (1 = cuadrado)
     fondo = HTML fijo del fondo (tablero), coordenadas en %
     t     = texto del paso (admite <b>)
     f     = fotogramas: { clave: props | null, _ms: espera }
     props = { x, y (centro, % del escenario), w (% del ancho),
               ar (ancho/alto de la pieza), cl, html, bg, z, o, r, s, tap }
   ============================================================ */
(function () {
  "use strict";
  const DEF = {};
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SVG = (d, extra) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="currentColor" ${extra || ""}>${d}</svg>`;
  const IC = {
    play: SVG('<path d="M7 4.5v15l12.5-7.5z"/>'),
    pausa: SVG('<rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/>'),
    atras: SVG('<path d="M15.5 4.5 7 12l8.5 7.5z"/>'),
    alante: SVG('<path d="M8.5 4.5 17 12l-8.5 7.5z"/>'),
    otra: SVG('<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M3.5 3.5v6h6z"/>'),
  };

  /* ---------- piezas de uso común ---------- */
  const PALOS = [["Oros", "#a87400"], ["Copas", "#c41f36"], ["Espadas", "#2457b8"], ["Bastos", "#1c7a4d"]];
  const nomN = (n) => ({ 10: "S", 11: "C", 12: "R", 1: "1" }[n] || String(n));
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const h = {
    /** ficha redonda */
    ficha: (x, y, bg, o = {}) => ({ x, y, w: o.w || 9, cl: "vd-ficha " + (o.cl || ""), bg, html: o.t || "", z: o.z || 3, o: 1 }),
    /** naipe de la baraja española: n 1..7, 10 S, 11 C, 12 R; palo 0 oros 1 copas 2 espadas 3 bastos */
    naipe: (x, y, n, palo, o = {}) => ({ x, y, w: o.w || 14, ar: 0.68, cl: "vd-carta " + (o.cl || ""), z: o.z || 4, o: 1,
      html: `<span class="n" style="color:${PALOS[palo][1]}">${nomN(n)}</span>${window.Iconos ? Iconos.palo(palo, "p") : ""}<span class="e" style="color:${PALOS[palo][1]}">${PALOS[palo][0]}</span>` }),
    /** carta francesa: v "7", p "♥" */
    francesa: (x, y, v, p, o = {}) => ({ x, y, w: o.w || 12, ar: 0.7, cl: "vd-carta fr " + (o.cl || ""), z: o.z || 4, o: 1,
      html: `<span class="cab" style="color:${"♥♦".includes(p) ? "#c41f36" : "#241b15"}">${v}${p}</span><span class="pf" style="color:${"♥♦".includes(p) ? "#c41f36" : "#241b15"}">${p}</span>` }),
    /** carta boca abajo */
    dorso: (x, y, o = {}) => ({ x, y, w: o.w || 14, ar: o.ar || 0.68, cl: "vd-carta dorso " + (o.cl || ""), html: "", z: o.z || 4, o: 1 }),
    dado: (x, y, v, o = {}) => ({ x, y, w: o.w || 11, cl: "vd-dado " + (o.cl || ""), z: o.z || 4, o: 1, r: o.r || 0,
      html: Array.from({ length: 9 }, (_, i) => `<i${(PIPS[v] || []).includes(i) ? ' class="si"' : ""}></i>`).join("") }),
    /** etiqueta o bocadillo de texto */
    txt: (x, y, t, o = {}) => ({ x, y, w: o.w || null, cl: "vd-txt " + (o.cl || ""), html: t, z: o.z || 8, o: 1 }),
    /** aro que resalta una casilla */
    luz: (x, y, w, o = {}) => ({ x, y, w: w || 10, ar: o.ar || 1, cl: "vd-luz " + (o.cl || ""), z: o.z || 2, o: 1, html: "" }),
    caja: (x, y, w, bg, o = {}) => ({ x, y, w, ar: o.ar || 1, cl: "vd-caja " + (o.cl || ""), bg, z: o.z || 2, o: 1, html: o.t || "", r: o.r || 0 }),
    /** el dedo que toca la pantalla */
    dedo: (x, y, tap) => ({ x, y, w: 9, cl: "vd-dedo", z: 20, o: 1, html: "", tap: tap ? 1 : 0 }),
    /** rejilla: devuelve el centro de cada casilla y el HTML del fondo */
    rejilla(c, f, x0, y0, ancho, alto, color, extra) {
      const cw = ancho / c, ch = alto / f;
      let html = "";
      for (let j = 0; j < f; j++) for (let i = 0; i < c; i++) {
        const col = typeof color === "function" ? color(i, j) : color;
        if (col) html += `<div class="vd-cel ${extra || ""}" style="left:${x0 + i * cw}%;top:${y0 + j * ch}%;width:${cw}%;height:${ch}%;background:${col}"></div>`;
      }
      return { html, p: (i, j) => [x0 + (i + 0.5) * cw, y0 + (j + 0.5) * ch], cw, ch };
    },
    rect: (x, y, w, alto, bg, extra) => `<div class="vd-cel ${extra || ""}" style="left:${x}%;top:${y}%;width:${w}%;height:${alto}%;background:${bg}"></div>`,
    rotulo: (x, y, t, extra) => `<div class="vd-rot ${extra || ""}" style="left:${x}%;top:${y}%">${t}</div>`,
    PALOS,
    COL: { rojo: "#c8432b", azul: "#2f5f9e", verde: "#2e7d4a", amarillo: "#e0a92e", negro: "#2a1d15", blanco: "#fbf7ef", lila: "#7a5a86" },
  };

  /* ---------- estilos ---------- */
  function estilos() {
    if (document.getElementById("css-demo")) return;
    const st = document.createElement("style"); st.id = "css-demo";
    st.textContent = `
.vd .tarjeta{padding:16px 16px 14px}
.vd h3{margin:0 0 8px;font-size:1.15rem;display:flex;gap:8px;align-items:center}
.vd h3 .ic{width:1.6em;height:1.6em;flex:none}
.vd-esc{position:relative;width:100%;margin:0 auto;border-radius:14px;overflow:hidden;container-type:size;
  background:#ecd9bd;box-shadow:inset 0 0 0 2px #c9ae8c,inset 0 2px 10px rgba(42,29,21,.18)}
.vd-esc.sin *{transition:none!important}
.vd-fondo{position:absolute;inset:0}
.vd-cel{position:absolute;box-sizing:border-box}
.vd-cel.borde{box-shadow:inset 0 0 0 .5px rgba(42,29,21,.35)}
.vd-rot{position:absolute;transform:translate(-50%,-50%);font:700 4.2cqw/1.1 "Jakarta",system-ui,sans-serif;color:#2a1d15;white-space:nowrap;text-align:center}
.vd-el{position:absolute;box-sizing:border-box;transform:translate(-50%,-50%) rotate(var(--r,0deg)) scale(var(--s,1));
  transition:left .55s cubic-bezier(.4,.1,.25,1),top .55s cubic-bezier(.4,.1,.25,1),width .4s,opacity .35s,transform .45s,background-color .35s,box-shadow .35s;
  display:flex;align-items:center;justify-content:center;text-align:center}
.vd-ficha{border-radius:50%;aspect-ratio:1;box-shadow:inset 0 -.6cqw 0 rgba(0,0,0,.25),inset 0 .5cqw 0 rgba(255,255,255,.35),0 .5cqw .8cqw rgba(42,29,21,.35);
  color:#fff;font:800 4cqw/1 "Jakarta",system-ui,sans-serif;border:.4cqw solid rgba(0,0,0,.25)}
.vd-ficha.claro{color:#2a1d15}
.vd-carta{background:#fbf7ef;border-radius:1.4cqw;box-shadow:inset 0 0 0 .5cqw #fbf7ef,inset 0 0 0 .8cqw #d8cbb8,0 .6cqw 0 #b89f82,0 1cqw 1.6cqw rgba(42,29,21,.3);
  flex-direction:column;gap:0;padding:.6cqw}
.vd-carta .n{font:800 5.2cqw/1 var(--titulo,Georgia),serif}
.vd-carta .p{width:52%;height:auto}
.vd-carta .e{font:700 2.2cqw/1 "Jakarta",system-ui,sans-serif;opacity:.85}
.vd-carta.fr{justify-content:flex-start;padding-top:1.4cqw}.vd-carta.fr .cab{font:800 3.6cqw/1 var(--titulo,Georgia),serif;letter-spacing:-.02em}.vd-carta.fr .pf{font-size:6.4cqw;line-height:1;margin-top:1.4cqw}
.vd-carta.dorso{background:repeating-linear-gradient(45deg,#b4502a 0 1.2cqw,#9a4122 1.2cqw 2.4cqw);box-shadow:inset 0 0 0 .8cqw #fbf7ef,inset 0 0 0 1.1cqw #d8cbb8,0 .6cqw 0 #7f3418,0 1cqw 1.6cqw rgba(42,29,21,.3)}
.vd-carta.sel,.vd-ficha.sel,.vd-dado.sel{box-shadow:0 0 0 1cqw #f2c14e,0 1cqw 1.6cqw rgba(42,29,21,.35)}
.vd-dado{aspect-ratio:1;background:#fbf7ef;border-radius:2cqw;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:1.3cqw;gap:.3cqw;
  box-shadow:inset 0 0 0 .5cqw #d8cbb8,0 .6cqw 0 #b89f82,0 1cqw 1.4cqw rgba(42,29,21,.3)}
.vd-dado i{display:block;border-radius:50%;margin:12%;aspect-ratio:1;align-self:center}.vd-dado i.si{background:#2a1d15}
.vd-dado.rojo{background:#c8432b}.vd-dado.rojo i.si{background:#fff}
.vd-txt{background:#fbf7ef;color:#2a1d15;font:700 3.9cqw/1.15 "Jakarta",system-ui,sans-serif;padding:1.4cqw 2.4cqw;border-radius:2.4cqw;white-space:nowrap;
  box-shadow:inset 0 0 0 .4cqw #d8cbb8,0 .6cqw 0 #b89f82}
.vd-txt.habla{border-bottom-left-radius:.4cqw}
.vd-txt.oscuro{background:#2a1d15;color:#fbf7ef;box-shadow:0 .6cqw 0 #000}
.vd-txt.bien{background:#2e6f40;color:#fff;box-shadow:0 .6cqw 0 #1d4a2a}
.vd-txt.mal{background:#b4502a;color:#fff;box-shadow:0 .6cqw 0 #7f3418}
.vd-txt.grande{font-size:5.6cqw}
.vd-txt.plano{background:none;box-shadow:none;padding:0}
.vd-txt.multi{white-space:normal}
.vd-luz{border-radius:22%;aspect-ratio:1;box-shadow:0 0 0 .8cqw #f2c14e,0 0 2.4cqw #f2c14e;background:rgba(242,193,78,.25)}
.vd-luz.red{border-radius:50%}
.vd-luz.mal{box-shadow:0 0 0 .8cqw #c8432b,0 0 2.4cqw #c8432b;background:rgba(200,67,43,.25)}
.vd-caja{border-radius:1.2cqw;color:#fff;font:800 4cqw/1 "Jakarta",system-ui,sans-serif}
.vd-dedo{aspect-ratio:1;border-radius:50%;background:rgba(42,29,21,.32);box-shadow:0 0 0 .6cqw rgba(251,247,239,.95),0 .6cqw 1.6cqw rgba(42,29,21,.4);pointer-events:none}
.vd-dedo::after{content:"";position:absolute;inset:-60%;border-radius:50%;border:.8cqw solid rgba(42,29,21,.5);opacity:0;transform:scale(.4)}
.vd-dedo.pulsa{--s:.82}
.vd-dedo.pulsa::after{animation:dmonda .6s ease-out}
@keyframes dmonda{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(1.15)}}
.vd-pie{display:flex;flex-direction:column;gap:10px;margin-top:10px}
.vd-texto{min-height:3.9em;font-size:.98rem;line-height:1.3;margin:0;color:var(--carbon,#241b15)}
.vd-ctl{display:flex;gap:8px;align-items:center;justify-content:space-between}
.vd-ctl .btn{min-height:44px;min-width:48px;padding:8px 12px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.vd-puntos{display:flex;gap:6px;justify-content:center;flex:1}
.vd-puntos i{width:9px;height:9px;border-radius:50%;background:#d8cbb8;transition:background .3s,transform .3s}
.vd-puntos i.ya{background:#b89f82}.vd-puntos i.aqui{background:#b4502a;transform:scale(1.3)}
.vd-pieza{font:400 8.6cqw/1 "DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols 2",serif;background:none}
.vd-pieza.bl{color:#fbf7ef;text-shadow:0 0 .5cqw #2a1d15,0 0 .5cqw #2a1d15,0 .4cqw 0 #2a1d15}
.vd-pieza.ne{color:#2a1d15;text-shadow:0 .3cqw 0 rgba(255,255,255,.4)}
.vd-ficha.vd-peq{border-width:.3cqw}
.btn-demo{display:inline-flex;align-items:center;gap:8px}
.btn-demo svg{width:18px;height:18px}
@media (prefers-reduced-motion:reduce){.vd-dedo.pulsa::after{animation:none}}
`;
    document.head.appendChild(st);
  }

  /* ---------- reproductor ---------- */
  function ver(id, nombre, icono) {
    const fn = DEF[id];
    if (!fn) return Promise.resolve();
    estilos();
    const def = fn(h);
    const pasos = def.pasos;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return new Promise((res) => {
      const v = document.createElement("div");
      v.className = "velo vd"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Así se juega a " + (nombre || ""));
      v.innerHTML = `<div class="tarjeta">
        <h3>${icono || ""} Así se juega${nombre ? ": " + esc(nombre) : ""}</h3>
        ${def.css ? `<style>${def.css}</style>` : ""}<div class="vd-esc" style="aspect-ratio:${def.ar || 1}" role="img"><div class="vd-fondo">${def.fondo || ""}</div></div>
        <div class="vd-pie">
          <p class="vd-texto" aria-live="polite"></p>
          <div class="vd-ctl">
            <button class="btn" data-a="atras" aria-label="Paso anterior">${IC.atras}</button>
            <div class="vd-puntos" aria-hidden="true">${pasos.map(() => "<i></i>").join("")}</div>
            <button class="btn" data-a="pausa" aria-label="Pausa">${IC.pausa}</button>
            <button class="btn" data-a="alante" aria-label="Paso siguiente">${IC.alante}</button>
          </div>
          <button class="btn tomate" data-a="cerrar">¡Entendido!</button>
        </div></div>`;
      document.body.appendChild(v);
      const esc_ = v.querySelector(".vd-esc"), texto = v.querySelector(".vd-texto"), puntos = [...v.querySelectorAll(".vd-puntos i")];
      const bPausa = v.querySelector('[data-a="pausa"]');
      // en pantallas bajitas, el escenario no puede pasar de cierta altura
      const ajusta = () => { const alto = Math.max(180, innerHeight - 300); esc_.style.maxWidth = Math.round(alto * (def.ar || 1)) + "px"; };
      ajusta(); addEventListener("resize", ajusta);
      let paso = 0, timer = null, pausado = false, fin = false, cola = [], est = {};

      const aplicar = (pt) => {
        for (const k in pt) {
          if (k[0] === "_") continue;
          if (pt[k] === null) delete est[k];
          else est[k] = Object.assign({}, est[k] || {}, pt[k]);
        }
      };
      const pintar = (taps) => {
        const vistos = new Set();
        for (const k in est) {
          const p = est[k]; vistos.add(k);
          let el = esc_.querySelector(`.vd-el[data-k="${k}"]`), nuevo = false;
          if (!el) { el = document.createElement("div"); el.dataset.k = k; nuevo = true; el.style.opacity = 0; esc_.appendChild(el); }
          const cl = "vd-el " + (p.cl || "");
          if (el._cl !== cl) { el.className = cl; el._cl = cl; }
          if (el._html !== p.html) { el.innerHTML = p.html || ""; el._html = p.html; }
          el.style.left = p.x + "%"; el.style.top = p.y + "%";
          el.style.width = p.w == null ? "auto" : p.w + "%";
          el.style.aspectRatio = p.ar ? String(p.ar) : "";
          el.style.zIndex = p.z || 3;
          el.style.backgroundColor = p.bg || "";
          el.style.setProperty("--r", (p.r || 0) + "deg");
          el.style.setProperty("--s", p.s == null ? "" : p.s);
          if (nuevo) { void el.offsetWidth; }
          el.style.opacity = p.o == null ? 1 : p.o;
          if (taps && taps[k]) { el.classList.remove("pulsa"); void el.offsetWidth; el.classList.add("pulsa"); setTimeout(() => el.classList.remove("pulsa"), 420); }
        }
        esc_.querySelectorAll(".vd-el").forEach((el) => {
          if (!vistos.has(el.dataset.k) && !el._fuera) { el._fuera = true; el.style.opacity = 0; setTimeout(() => el.remove(), 400); }
        });
      };
      const marca = () => {
        puntos.forEach((p, i) => p.className = i < paso ? "ya" : i === paso ? "aqui" : "");
        texto.innerHTML = pasos[paso].t;
        esc_.setAttribute("aria-label", texto.textContent);
        v.querySelector('[data-a="atras"]').disabled = paso === 0;
      };
      const ponPausa = (p) => {
        pausado = p;
        bPausa.innerHTML = p || fin ? (fin ? IC.otra : IC.play) : IC.pausa;
        bPausa.setAttribute("aria-label", fin ? "Ver otra vez" : p ? "Seguir" : "Pausa");
      };
      // dibuja al instante cómo queda todo antes del paso i
      const montarHasta = (i) => {
        clearTimeout(timer); est = {};
        esc_.querySelectorAll(".vd-el").forEach((e) => e.remove());
        for (let s = 0; s < i; s++) (pasos[s].f || []).forEach(aplicar);
        delete est.dedo; // el dedo no se queda puesto entre pasos
        esc_.classList.add("sin"); pintar(); void esc_.offsetWidth; esc_.classList.remove("sin");
        paso = i; cola = (pasos[i].f || []).slice(); fin = false; marca();
      };
      const lee = (t) => Math.max(2600, String(t).replace(/<[^>]+>/g, "").length * 55);
      const sigue = () => {
        clearTimeout(timer);
        if (pausado) return;
        if (cola.length) {
          const fr = cola.shift(); aplicar(fr);
          const taps = {}; for (const k in fr) if (fr[k] && fr[k].tap) taps[k] = 1;
          pintar(taps);
          timer = setTimeout(sigue, fr._ms != null ? fr._ms : quieto ? 1100 : 800);
          return;
        }
        // fin de los fotogramas del paso: el dedo se aparta y se espera a que dé tiempo a leer
        if (est.dedo && est.dedo.o !== 0) { est.dedo.o = 0; pintar(); }
        const t0 = pasos[paso]._t0 || 0, falta = Math.max(1200, lee(pasos[paso].t) - (Date.now() - t0));
        timer = setTimeout(() => {
          if (paso + 1 < pasos.length) { irA(paso + 1); }
          else { fin = true; ponPausa(true); }
        }, falta);
      };
      const irA = (i) => { montarHasta(i); pasos[i]._t0 = Date.now(); ponPausa(false); timer = setTimeout(sigue, 450); };
      const cerrar = () => { clearTimeout(timer); removeEventListener("resize", ajusta); document.removeEventListener("keydown", tecla); v.remove(); res(); };
      const tecla = (e) => { if (e.key === "Escape") cerrar(); };
      document.addEventListener("keydown", tecla);
      v.addEventListener("click", (e) => {
        const b = e.target.closest("[data-a]"); if (!b) return;
        const a = b.dataset.a;
        if (a === "cerrar") cerrar();
        else if (a === "atras" && paso > 0) irA(paso - 1);
        else if (a === "alante") { if (paso + 1 < pasos.length) irA(paso + 1); else { montarHasta(paso); cola.forEach(aplicar); cola = []; pintar(); fin = true; ponPausa(true); } }
        else if (a === "pausa") {
          if (fin) irA(0);
          else if (pausado) { ponPausa(false); sigue(); }
          else { ponPausa(true); clearTimeout(timer); }
        }
      });
      irA(0);
      v.querySelector('[data-a="pausa"]').focus();
    });
  }

  window.Demo = {
    def: (id, fn) => (DEF[id] = fn),
    hay: (id) => !!DEF[id],
    ver,
    icono: IC.play,
    h,
  };
})();
