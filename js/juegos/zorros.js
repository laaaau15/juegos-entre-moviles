/* ============================================================
   Zorros en el bosque — puzle de lógica para un jugador.
   Un zorro por fila, por columna y por zona de color, y ningún
   par de zorros se toca (ni en diagonal). 500 niveles fijos
   (datos/zorros.js) con solución única; las reglas y las pistas
   están en js/juegos/zorros-logica.js.
   ============================================================ */
(function () {
  "use strict";
  const ZL = window.ZorrosLogica, NIV = window.ZORROS_NIVELES || [];
  if (!ZL || !NIV.length) return;
  const B = (window.Iconos && Iconos.bosque) || { zorro: () => "", equis: () => "", bellota: () => "", esquina: () => "" };
  const UI = (n, c) => (window.Iconos ? Iconos.ui(n, c || "") : "");
  // terracota suave, salvia, miel, azul cielo apagado, lavanda, crema, ocre, rosa palo, verde agua
  const COL = ["#e9785e", "#86b46e", "#efb846", "#6fa6d8", "#a98ad6", "#ecc89c", "#d99a4e", "#ec97a6", "#62bfae"];
  // tono oscuro de cada color (para la ✕ y la silueta de los mini-zorros)
  const OSC = ["#9c3a24", "#456b31", "#93670f", "#2c5d8c", "#5e3f8f", "#8f6534", "#82531a", "#9c4253", "#2a7568"];
  const NCOL = ["coral", "salvia", "miel", "azul cielo", "lavanda", "arena", "ocre", "rosa", "verde agua"];
  const TRAMOS = [["Fácil", 1, 15], ["Normal", 16, 35], ["Intermedio", 36, 60], ["Difícil", 61, 85], ["Experto", 86, 100], ["Sabio", 101, 200], ["Maestro", 201, 350], ["Leyenda", 351, 500]]
    .filter(([, a]) => a <= NIV.length).map(([t, a, z]) => [t, a, Math.min(z, NIV.length)]);
  const TRAMO = (n) => (TRAMOS.find(([, a, z]) => n >= a && n <= z) || TRAMOS[TRAMOS.length - 1])[0];
  const LSK = "jm_zorros";
  const prog = () => { try { return Object.assign({ abierto: 1, ult: 1, est: {}, rec: {} }, JSON.parse(localStorage.getItem(LSK)) || {}); } catch (e) { return { abierto: 1, ult: 1, est: {}, rec: {} }; } };
  const guardaProg = (p) => { try { localStorage.setItem(LSK, JSON.stringify(p)); } catch (e) {} };
  const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  App.util.css("zorros", `
.zr{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;user-select:none;-webkit-user-select:none}
.zr-cab{width:100%;display:flex;align-items:center;gap:10px;padding:8px 14px!important;box-sizing:border-box}
.zr-tit{flex:1;min-width:0;line-height:1.15}
.zr-tit b{font-family:var(--titulo);font-size:1.25rem;display:block}
.zr-tit span{font-size:.86rem;font-weight:700;color:#5b4636}
.zr-vidas{display:flex;gap:2px}
.zr-vidas svg{width:28px;height:28px;display:block}
.zr-vidas .cae{animation:zrCae .6s ease-in}
@keyframes zrCae{0%{transform:scale(1.4) rotate(-15deg)}100%{transform:none}}
.zr-reloj{font-weight:800;font-variant-numeric:tabular-nums;font-size:.92rem;min-width:3.2em;text-align:right;color:#5b4636}
.zr-marco{position:relative;box-sizing:border-box;padding:9px;border-radius:16px;border:6px solid transparent;
  background:linear-gradient(#f6efe4,#f6efe4) padding-box,repeating-linear-gradient(96deg,rgba(255,255,255,.08) 0 3px,transparent 3px 9px) border-box,linear-gradient(135deg,#a8743f,#d1a06a 30%,#9c6a3a 60%,#c38f58 85%,#8a5a30) border-box;
  box-shadow:inset 0 2px 5px rgba(42,29,21,.12),0 4px 0 #8a5a30,0 9px 16px rgba(42,29,21,.22)}
.zr-esq{position:absolute;width:26px;height:26px;pointer-events:none;z-index:3}
.zr-esq.a{left:-9px;top:-9px}.zr-esq.b{right:-9px;top:-9px;transform:scaleX(-1)}.zr-esq.c{left:-9px;bottom:-9px;transform:scaleY(-1)}.zr-esq.d{right:-9px;bottom:-9px;transform:scale(-1)}
.zr-tab{position:relative;width:100%;height:100%}
.zr-rej{display:grid;width:100%;height:100%;touch-action:none;gap:var(--gap,5px)}
.zr-c{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer;border-radius:var(--rad,8px);
  background-image:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 55%,rgba(42,29,21,.06));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -1px 0 rgba(42,29,21,.12),0 3px 0 rgba(42,29,21,.22);transition:transform .08s}
.zr-c:active{transform:translateY(1px)}
.zr-c svg{width:84%;height:84%;pointer-events:none}
.zr-c .zx{width:56%;height:56%;opacity:.78}
.zr-c .zz{animation:zrPon .42s cubic-bezier(.2,1.6,.45,1)}
@keyframes zrPon{0%{transform:scale(.2) translateY(30%)}55%{transform:scale(1.15) translateY(-12%)}100%{transform:none}}
.zr-c:focus-visible{outline:3px solid #2a1d15;outline-offset:1px;z-index:2}
.zr-c.foco::after{content:"";position:absolute;inset:0;border-radius:inherit;background:rgba(255,240,170,.55);pointer-events:none}
.zr-c.obj{z-index:2;animation:zrObj .7s ease-in-out infinite alternate}
@keyframes zrObj{from{box-shadow:0 0 0 3px #b4502a,0 3px 0 rgba(42,29,21,.22)}to{box-shadow:0 0 0 5px #b4502a,0 3px 0 rgba(42,29,21,.22)}}
.zr-c.mal{animation:zrMal .45s}
@keyframes zrMal{0%,100%{transform:none}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
.zr-minis{display:flex;justify-content:center;gap:var(--mg,6px);width:100%}
.zr-minis svg{width:var(--ms,34px);height:var(--ms,34px);display:block}
@media (max-height:700px){.zr{gap:6px}.zr-cab{padding:5px 12px!important}.zr-tit b{font-size:1.12rem}.zr-vidas svg{width:24px;height:24px}
  .zr-minis svg{width:calc(var(--ms,34px) - 8px);height:calc(var(--ms,34px) - 8px)}.zr-marco{padding:6px;border-width:5px}
  .zr-modo button{min-height:36px;padding:4px 14px}.zr-bot .btn{min-height:42px}.zr-pie .btn{min-height:40px}.zr-info{min-height:2.3em;font-size:.84rem}}
.zr-minis .si svg{animation:zrPon .42s cubic-bezier(.2,1.6,.45,1)}
.zr-info{margin:0;min-height:2.5em;width:100%;text-align:center;font-weight:700;font-size:.9rem;line-height:1.25;color:var(--tinta);display:flex;align-items:center;justify-content:center}
.zr-modo{display:flex;background:#c9a77e;border-radius:999px;padding:4px;gap:4px;box-shadow:inset 0 2px 4px rgba(42,29,21,.3)}
.zr-modo button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;padding:6px 16px;min-height:40px;border-radius:999px;font-weight:800;cursor:pointer;color:var(--tinta)}
.zr-modo button svg{width:24px;height:24px}
.zr-modo button[aria-pressed=true]{background:var(--marfil);box-shadow:0 3px 0 var(--canto)}
.zr-modo button:focus-visible{outline:3px solid #2a1d15}
.zr-bot{display:flex;gap:8px;width:100%}
.zr-bot .btn{flex:1;min-height:44px;padding:6px 6px;font-size:.9rem;display:inline-flex;align-items:center;justify-content:center;gap:5px}
.zr-bot .btn svg{width:18px;height:18px;flex:none}
.zr-pie{display:flex;gap:8px;width:100%;align-items:center}
.zr-pie .btn{min-height:42px;padding:6px 12px;font-size:.9rem}
.zr-pie .zr-sel{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.zr-pie .btn svg{width:18px;height:18px}
.zr-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.zr-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.zr-fin h2{margin:0}
.zr-estr{display:flex;justify-content:center;gap:4px}.zr-estr svg{width:40px;height:40px}
.zr-niv .tarjeta{max-width:440px;width:calc(100% - 20px);max-height:88vh;display:flex;flex-direction:column;gap:10px;box-sizing:border-box}
.zr-niv .chips{justify-content:center;gap:6px;flex:none}
.zr-niv .chip{padding:7px 11px;font-size:.88rem}
.zr-grid{display:grid;min-height:0;flex:1;grid-template-columns:repeat(5,1fr);gap:7px;overflow:auto;padding:4px 2px 6px}
.zr-grid button{all:unset;box-sizing:border-box;min-height:52px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--marco),0 3px 0 var(--canto);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:1.05rem;cursor:pointer;color:var(--tinta)}
.zr-grid button.hecho{background:#e4efd9}
.zr-grid button.aqui{box-shadow:inset 0 0 0 3px #b4502a,0 3px 0 var(--canto)}
.zr-grid button[disabled]{cursor:default;background:#ece3d6;color:#6d5a49}
.zr-grid button:focus-visible{outline:3px solid #2a1d15}
.zr-grid small{display:flex;gap:1px;height:12px}
.zr-grid small svg{width:12px;height:12px}
@media (prefers-reduced-motion:reduce){.zr-c.obj,.zr-c.mal,.zr-c .zz,.zr-vidas .cae,.zr-minis .si svg{animation:none}.zr-c.obj{box-shadow:0 0 0 4px #b4502a}}
`);

  App.registrar({
    id: "zorros",
    solo: true,
    sinRival: true,
    jugadores: [1, 1],
    nombre: "Zorros en el bosque",
    icono: "Z",
    desc: "Puzle de lógica: un zorro por fila, columna y color.",
    reglas: [
      "Coloca <b>un zorro en cada fila, en cada columna y en cada zona de color</b>.",
      "Dos zorros <b>nunca pueden tocarse</b>: ni de lado, ni arriba o abajo, ni en diagonal.",
      "<b>Un toque</b> (o arrastrar el dedo) pone una ✕ para descartar casillas. <b>Doble toque</b> pone o quita un zorro. Si lo prefieres, cambia abajo al modo «Zorro» y bastará un toque.",
      "Tienes <b>3 bellotas</b>: pierdes una cada vez que pones un zorro donde no puede ir.",
      "«Pista» te señala una deducción; si la vuelves a pulsar, la aplica. Hay <b>500 niveles</b>, de 5×5 a 9×9, y cada uno tiene una sola solución.",
    ],
    preparar() { return {}; },
    iniciar(ctx) {
      let P = prog();
      let S = null, N = 5, reg = "", sol = new Set();
      let hist = [], pista = null, vivo = true, msg = "", modo = localStorage.getItem("jm_zorros_modo") === "z" ? "z" : "x";
      let ult = { k: -1, t: 0, cambio: false }, arr = null, tic = null, cayo = -1;
      const el = ctx.el;

      function cargar(n, estado) {
        n = Math.max(1, Math.min(NIV.length, n | 0));
        [N, reg] = NIV[n - 1];
        sol = new Set(ZL.contar(N, reg, 2).sol);
        S = estado && estado.nivel === n && estado.m && estado.m.length === N * N ? estado
          : { nivel: n, m: new Array(N * N).fill(0), vidas: 3, errores: 0, pistas: 0, t: 0, fin: null };
        hist = []; pista = null; cayo = -1;
        msg = S.fin ? "" : n === 1 && !S.m.some(Boolean) ? "Un toque marca ✕. Doble toque pone un zorro." : "";
        P.ult = n; guardaProg(P);
        guarda(); pintar();
      }
      const guarda = () => ctx.guardar(S);
      const zorros = () => S.m.reduce((a, v, k) => (v === 2 ? a.concat(k) : a), []);
      const etiqueta = (k) => `Fila ${((k / N) | 0) + 1}, columna ${(k % N) + 1}, ${NCOL[+reg[k]]}: ${S.m[k] === 2 ? "zorro" : S.m[k] === 1 ? "descartada" : "vacía"}`;
      const equis = (k) => `<svg class="zx" viewBox="0 0 40 40" aria-hidden="true"><path d="M11 11l18 18M29 11L11 29" stroke="${OSC[+reg[k]]}" stroke-width="4.2" stroke-linecap="round"/></svg>`;
      const dentro = (k) => (S.m[k] === 2 ? B.zorro("zz") : S.m[k] === 1 ? equis(k) : "");
      const celda = (k) => `<button class="zr-c" data-k="${k}" data-z="${S.m[k] === 2 ? 1 : ""}" style="background-color:${COL[+reg[k]]}" aria-label="${etiqueta(k)}">${dentro(k)}</button>`;
      // mini-zorros: uno por color; silueta del color si falta, carita si ya tiene su zorro
      const SILUETA = "M5.5 13L9 2.5l8 7q3-.9 6 0l8-7L34.5 13q3 7-1.5 13.5Q27.5 33.5 20 35.5 12.5 33.5 7 26.5 2.5 20 5.5 13z";
      const mini = (z, ok) => ok ? `<span class="si">${B.zorro()}</span>` : `<span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${SILUETA}" fill="${COL[z]}" stroke="${OSC[z]}" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/></svg></span>`;
      function minis() {
        const hay = new Set(zorros().map((k) => +reg[k]));
        return Array.from({ length: N }, (_, z) => mini(z, hay.has(z))).join("");
      }
      function refrescaMinis() { const m = el.querySelector(".zr-minis"); if (m) { m.innerHTML = minis(); m.setAttribute("aria-label", `${zorros().length} de ${N} colores con zorro`); } }
      function pintar() {
        if (!vivo) return;
        const n = S.nivel;
        el.innerHTML = `<div class="zr">
          <div class="zr-cab tarjeta">
            <div class="zr-tit"><b>Nivel ${n} <span>/ ${NIV.length}</span></b><span>${TRAMO(n)} · ${N}×${N}</span></div>
            <div class="zr-vidas" role="img" aria-label="Te quedan ${S.vidas} de 3 bellotas">${[0, 1, 2].map((i) => `<span class="${i === cayo ? "cae" : ""}">${B.bellota(i < S.vidas)}</span>`).join("")}</div>
            <span class="zr-reloj" aria-label="Tiempo">${reloj(S.t)}</span>
          </div>
          <div class="zr-minis" role="img" aria-label="${zorros().length} de ${N} colores con zorro" style="--ms:${N >= 8 ? 30 : 34}px;--mg:${N >= 9 ? 4 : 6}px">${minis()}</div>
          <div class="zr-marco">${["a", "b", "c", "d"].map((x) => B.esquina("zr-esq " + x)).join("")}
            <div class="zr-tab"><div class="zr-rej" role="group" aria-label="Bosque de ${N} por ${N}" style="grid-template-columns:repeat(${N},1fr);grid-template-rows:repeat(${N},1fr);--gap:${N >= 8 ? 4 : 5}px;--rad:${N >= 8 ? 6 : 8}px">${S.m.map((_, k) => celda(k)).join("")}</div></div>
          </div>
          <p class="zr-info" aria-live="polite"><span>${msg}</span></p>
          <div class="zr-modo" role="group" aria-label="Qué pone un toque">
            <button id="zr-mx" aria-pressed="${modo === "x"}">${B.equis()} Marcar</button><button id="zr-mz" aria-pressed="${modo === "z"}">${B.zorro()} Zorro</button>
          </div>
          <div class="zr-bot">
            <button class="btn" id="zr-und" ${hist.length && !S.fin ? "" : "disabled"}>${UI("revancha")} Deshacer</button>
            <button class="btn mostaza" id="zr-pis" ${S.fin ? "disabled" : ""}>${UI("ayuda")} Pista</button>
            <button class="btn" id="zr-rei">${UI("x")} Reiniciar</button>
          </div>
          <div class="zr-pie">
            <button class="btn" id="zr-ant" aria-label="Nivel anterior" ${n > 1 ? "" : "disabled"}>${UI("atras")}</button>
            <button class="btn zr-sel" id="zr-sel">${UI("tablero")} Niveles · ${n} / ${NIV.length}</button>
            <button class="btn" id="zr-sig" aria-label="Nivel siguiente" ${n < P.abierto ? "" : "disabled"}><span style="display:inline-flex;transform:scaleX(-1)">${UI("atras")}</span></button>
          </div>
        </div>${finHTML()}`;
        cayo = -1;
        ajustar();
        enlazar();
        marcarPista();
      }
      function ajustar() {
        const z = el.querySelector(".zr"), m = el.querySelector(".zr-marco");
        if (!z || !m) return;
        m.style.width = m.style.height = "100px";
        const top = z.getBoundingClientRect().top + window.scrollY;
        const resto = z.offsetHeight - 100;
        const W = Math.max(240, z.clientWidth);
        const lado = Math.floor(Math.max(230, Math.min(W, 560, window.innerHeight - top - resto - 12)));
        m.style.width = m.style.height = lado + "px";
      }
      function refrescar(k) {
        const c = el.querySelector(`.zr-c[data-k="${k}"]`);
        if (!c) return;
        c.innerHTML = dentro(k);
        if (S.m[k] === 2 || c.dataset.z === "1") refrescaMinis();
        c.dataset.z = S.m[k] === 2 ? "1" : "";
        c.setAttribute("aria-label", etiqueta(k));
      }
      function info(t) { msg = t; const p = el.querySelector(".zr-info"); if (p) p.innerHTML = `<span>${t}</span>`; }
      function botones() {
        const u = el.querySelector("#zr-und"); if (u) u.disabled = !hist.length || !!S.fin;
      }
      const foto = () => { hist.push(S.m.join("")); if (hist.length > 200) hist.shift(); botones(); };
      function quitaPista() { if (pista) { pista = null; marcarPista(); } }
      function marcarPista() {
        el.querySelectorAll(".zr-c.foco,.zr-c.obj").forEach((c) => c.classList.remove("foco", "obj"));
        if (!pista) return;
        pista.foco.forEach((k) => { const c = el.querySelector(`.zr-c[data-k="${k}"]`); if (c) c.classList.add("foco"); });
        pista.celdas.forEach((k) => { const c = el.querySelector(`.zr-c[data-k="${k}"]`); if (c) c.classList.add("obj"); });
      }

      /* ---------- jugadas ---------- */
      function ponX(k, v) {
        if (S.m[k] === 2 || S.m[k] === v) return false;
        S.m[k] = v; refrescar(k); return true;
      }
      function zorro(k) {
        if (S.fin) return;
        quitaPista();
        if (S.m[k] === 2) { foto(); S.m[k] = 0; refrescar(k); ctx.sonido.toc(); guarda(); return; }
        if (sol.has(k)) {
          foto(); S.m[k] = 2; refrescar(k); ctx.sonido.bien(); ctx.vibrar(12);
          const hay = zorros().length;
          info(hay === N ? "" : `${hay} de ${N} zorros`);
          guarda();
          if (hay === N) gana();
          return;
        }
        // no puede ir: se pierde una bellota y la casilla queda descartada
        const f = zorros().find((z) => ZL.choca(N, reg, z, k));
        let por = "Ahí no cabe: dejaría a otra fila, columna o color sin sitio.";
        if (f != null) {
          por = ((f / N) | 0) === ((k / N) | 0) ? "Ya hay un zorro en esa fila." : f % N === k % N ? "Ya hay un zorro en esa columna."
            : reg[f] === reg[k] ? "Ya hay un zorro en ese color." : "Ahí tocaría a otro zorro.";
        }
        S.vidas--; S.errores++; cayo = S.vidas;
        S.m[k] = 1;
        ctx.sonido.mal(); ctx.vibrar([40, 40, 40]);
        if (S.vidas <= 0) { S.fin = "pierde"; guarda(); msg = por; pintar(); return; }
        msg = `${por} Pierdes una bellota.`;
        guarda(); pintar();
        const c = el.querySelector(`.zr-c[data-k="${k}"]`); if (c) c.classList.add("mal");
      }
      function gana() {
        clearInterval(tic);
        const n = S.nivel, estrellas = Math.max(1, 3 - S.errores - (S.pistas ? 1 : 0));
        S.fin = "gana"; S.estrellas = estrellas;
        P = prog();
        S.mejor = !P.rec[n] || S.t < P.rec[n];
        P.est[n] = Math.max(P.est[n] || 0, estrellas);
        if (S.mejor) P.rec[n] = S.t;
        P.abierto = Math.max(P.abierto, Math.min(NIV.length, n + 1));
        guardaProg(P); guarda();
        ctx.sonido.gana(); ctx.vibrar([60, 40, 60]);
        setTimeout(pintar, 450);
      }
      function finHTML() {
        if (!S.fin) return "";
        const n = S.nivel;
        if (S.fin === "pierde") return `<div class="zr-fin"><div class="tarjeta col" style="gap:8px"><h2>Se acabaron las bellotas</h2><p class="peq" style="margin:0">El bosque se queda para otro intento. ¡Tú puedes!</p><div class="fila"><button class="btn crece" id="zr-niv2">Niveles</button><button class="btn tomate crece" id="zr-otra">Reintentar</button></div></div></div>`;
        return `<div class="zr-fin"><div class="tarjeta col" style="gap:8px"><h2>¡Bosque en orden!</h2>
          <div class="zr-estr" role="img" aria-label="${S.estrellas} de 3 estrellas">${[0, 1, 2].map((i) => starSVG(i < S.estrellas)).join("")}</div>
          <p class="peq" style="margin:0">Nivel ${n} en ${reloj(S.t)}${S.mejor ? " · ¡nuevo récord!" : ` · récord ${reloj(P.rec[n] || S.t)}`}${S.errores ? ` · ${S.errores} ${S.errores === 1 ? "fallo" : "fallos"}` : ""}${S.pistas ? ` · ${S.pistas} ${S.pistas === 1 ? "pista" : "pistas"}` : ""}</p>
          <div class="fila"><button class="btn crece" id="zr-otra">Repetir</button>${n < NIV.length ? `<button class="btn tomate crece" id="zr-sig2">Nivel ${n + 1}</button>` : `<button class="btn tomate crece" id="zr-niv2">Niveles</button>`}</div></div></div>`;
      }
      const starSVG = (si) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${si ? "#e8a83a" : "#e6d9c6"}" stroke="${si ? "#8f6428" : "#b8a68e"}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

      /* ---------- pista: la siguiente deducción que aún no está en el tablero ---------- */
      function buscaPista() {
        const malX = [...sol].find((k) => S.m[k] === 1);
        if (malX != null) return { k: "libera", celdas: [malX], foco: [], msg: "Esta ✕ sobra: aquí sí puede ir un zorro." };
        const est = { zorro: new Set(zorros()), cand: new Array(N * N).fill(true) };
        for (let i = 0; i < 400; i++) {
          const p = ZL.paso(N, reg, est);
          if (!p) break;
          if (p.k === "zorro" && S.m[p.celdas[0]] !== 2) return p;
          if (p.k === "quita") { const q = p.celdas.filter((k) => S.m[k] !== 1); if (q.length) return Object.assign({}, p, { celdas: q }); }
          ZL.aplica(est, p);
        }
        const k = [...sol].find((x) => S.m[x] !== 2);
        return k == null ? null : { k: "zorro", celdas: [k], foco: [], msg: "Prueba con un zorro aquí." };
      }
      function usaPista() {
        if (S.fin) return;
        if (pista) { // segunda vez: aplicarla
          const p = pista; pista = null;
          foto();
          if (p.k === "libera") p.celdas.forEach((k) => { S.m[k] = 0; refrescar(k); });
          else if (p.k === "quita") p.celdas.forEach((k) => ponX(k, 1));
          marcarPista(); guarda();
          if (p.k === "zorro") { hist.pop(); botones(); zorro(p.celdas[0]); }
          else info("");
          return;
        }
        pista = buscaPista();
        if (!pista) return;
        S.pistas++; guarda();
        info(pista.msg + " <span style='opacity:.75'>(Pista otra vez para aplicarla)</span>");
        marcarPista(); ctx.sonido.toc();
      }

      /* ---------- toques ---------- */
      function enlazar() {
        const rej = el.querySelector(".zr-rej");
        const kDe = (x, y) => { const c = document.elementFromPoint(x, y); const b = c && c.closest && c.closest(".zr-c"); return b && rej.contains(b) ? +b.dataset.k : -1; };
        rej.addEventListener("pointerdown", (e) => {
          if (S.fin) return;
          const k = kDe(e.clientX, e.clientY);
          if (k < 0) return;
          e.preventDefault();
          try { rej.setPointerCapture(e.pointerId); } catch (er) {}
          const ahora = Date.now();
          if (modo === "z") { arr = null; zorro(k); ult = { k, t: ahora, cambio: false }; return; }
          if (k === ult.k && ahora - ult.t < 380) { // doble toque: deshace la ✕ del primer toque y pone/quita el zorro
            if (ult.cambio && hist.length) { S.m = hist.pop().split("").map(Number); refrescar(k); botones(); }
            arr = null; ult = { k: -1, t: 0, cambio: false };
            zorro(k); return;
          }
          quitaPista();
          if (S.m[k] === 2) { arr = null; ult = { k, t: ahora, cambio: false }; info("Doble toque para quitar el zorro."); return; }
          foto();
          const v = S.m[k] === 1 ? 0 : 1;
          ponX(k, v); ctx.sonido.toc();
          arr = { v, ultima: k, movido: false };
          ult = { k, t: ahora, cambio: true };
          guarda();
        });
        rej.addEventListener("pointermove", (e) => {
          if (!arr) return;
          const k = kDe(e.clientX, e.clientY);
          if (k < 0 || k === arr.ultima) return;
          arr.ultima = k; arr.movido = true; ult.k = -1;
          if (ponX(k, arr.v)) guarda();
        });
        const suelta = () => { arr = null; };
        rej.addEventListener("pointerup", suelta);
        rej.addEventListener("pointercancel", suelta);
        // teclado (Enter/Espacio): un toque según el modo; con el modo Marcar, si ya hay ✕ el toque pone zorro
        rej.addEventListener("click", (e) => {
          if (e.detail !== 0 || S.fin) return;
          const b = e.target.closest(".zr-c"); if (!b) return;
          const k = +b.dataset.k;
          if (modo === "z" || S.m[k] === 1 || S.m[k] === 2) { if (modo === "x" && S.m[k] === 1) { foto(); ponX(k, 0); } zorro(k); }
          else { foto(); ponX(k, 1); guarda(); }
          const c = el.querySelector(`.zr-c[data-k="${k}"]`); if (c) c.focus();
        });
        rej.addEventListener("contextmenu", (e) => e.preventDefault());
        const b = (id, f) => { const x = el.querySelector(id); if (x) x.onclick = f; };
        const pon = (m) => { modo = m; try { localStorage.setItem("jm_zorros_modo", m); } catch (er) {} el.querySelector("#zr-mx").setAttribute("aria-pressed", m === "x"); el.querySelector("#zr-mz").setAttribute("aria-pressed", m === "z"); info(m === "x" ? "Un toque marca ✕. Doble toque pone un zorro." : "Un toque pone o quita un zorro."); };
        b("#zr-mx", () => pon("x"));
        b("#zr-mz", () => pon("z"));
        b("#zr-und", () => { if (!hist.length || S.fin) return; S.m = hist.pop().split("").map(Number); pista = null; for (let k = 0; k < N * N; k++) refrescar(k); marcarPista(); botones(); info(""); guarda(); });
        b("#zr-pis", usaPista);
        b("#zr-rei", async () => {
          if (!S.fin && S.m.some(Boolean) && !(await ctx.confirmar("¿Empezar este nivel de nuevo?", "Sí, de nuevo", "No"))) return;
          cargar(S.nivel, null); arrancaReloj();
        });
        b("#zr-ant", () => { cargar(S.nivel - 1); arrancaReloj(); });
        b("#zr-sig", () => { cargar(S.nivel + 1); arrancaReloj(); });
        b("#zr-sig2", () => { cargar(S.nivel + 1); arrancaReloj(); });
        b("#zr-otra", () => { cargar(S.nivel, null); arrancaReloj(); });
        b("#zr-sel", selector);
        b("#zr-niv2", selector);
      }

      /* ---------- selector de niveles ---------- */
      function selector() {
        P = prog();
        const v = document.createElement("div");
        v.className = "velo zr-niv"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Elegir nivel");
        let tramo = TRAMOS.findIndex(([, a, z]) => S.nivel >= a && S.nivel <= z);
        const rejilla = () => {
          const [, a, z] = TRAMOS[tramo];
          let h = "";
          for (let n = a; n <= z; n++) {
            const ab = n <= P.abierto, e = P.est[n] || 0;
            h += `<button data-n="${n}" class="${e ? "hecho" : ""} ${n === S.nivel ? "aqui" : ""}" ${ab ? "" : "disabled"} aria-label="Nivel ${n}${ab ? (e ? `, ${e} estrellas` : "") : ", bloqueado"}">${n}<small>${ab ? (e ? [0, 1, 2].map((i) => starSVG(i < e)).join("") : "") : UI("candado")}</small></button>`;
          }
          return h;
        };
        const pinta = () => {
          v.innerHTML = `<div class="tarjeta"><h3 style="margin:0">Niveles</h3>
            <div class="chips">${TRAMOS.map(([t, a, z], i) => `<button class="chip" data-t="${i}" aria-pressed="${i === tramo}">${t} <small>${a}–${z}</small></button>`).join("")}</div>
            <div class="zr-grid">${rejilla()}</div>
            <button class="btn" id="zr-cierra">Cerrar</button></div>`;
          v.querySelectorAll("[data-t]").forEach((c) => (c.onclick = () => { tramo = +c.dataset.t; pinta(); const f = v.querySelector(`[data-t="${tramo}"]`); if (f) f.focus(); }));
          v.querySelectorAll("[data-n]").forEach((c) => (c.onclick = () => { v.remove(); cargar(+c.dataset.n); arrancaReloj(); }));
          v.querySelector("#zr-cierra").onclick = () => v.remove();
        };
        v.addEventListener("click", (e) => { if (e.target === v) v.remove(); });
        v.addEventListener("keydown", (e) => { if (e.key === "Escape") v.remove(); });
        pinta();
        document.body.appendChild(v);
        const f = v.querySelector(".zr-grid .aqui") || v.querySelector(".zr-grid button:not([disabled])"); if (f) f.focus();
      }

      function arrancaReloj() {
        clearInterval(tic);
        tic = setInterval(() => {
          if (!vivo || !S || S.fin || document.visibilityState !== "visible") return;
          S.t++;
          const r = el.querySelector(".zr-reloj"); if (r) r.textContent = reloj(S.t);
          if (S.t % 5 === 0) guarda();
        }, 1000);
      }
      const rd = () => ajustar();
      window.addEventListener("resize", rd);
      const e0 = ctx.estado;
      cargar(e0 && e0.nivel ? e0.nivel : Math.min(P.ult || 1, P.abierto), e0);
      arrancaReloj();
      return () => { vivo = false; clearInterval(tic); window.removeEventListener("resize", rd); document.querySelectorAll(".zr-niv").forEach((x) => x.remove()); };
    },
  });
})();
