/* ============================================================
   Código de colores — uno esconde un código de 4 colores y el otro
   tiene 10 intentos para adivinarlo con pistas. Luego se cambian
   los papeles: gana quien lo adivine en menos intentos.
   El móvil de quien esconde el código es el que da las pistas, así
   que el código nunca viaja hasta que termina la ronda.
   ============================================================ */
(function () {
  "use strict";
  /* Colores de las clavijas y un símbolo dentro de cada uno (para daltónicos) */
  const COL = ["#d93b3b", "#f2c12e", "#2e9e4e", "#2f6bd1", "#8b55c8", "#ef7f22"];
  const OSC = ["#8e1f1f", "#a87a0c", "#17602c", "#173f86", "#542c84", "#a24a0c"];
  const NOM = ["Rojo (círculo)", "Amarillo (triángulo)", "Verde (cuadrado)", "Azul (estrella)", "Morado (rombo)", "Naranja (cruz)"];
  const estrella = (() => { let d = ""; for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.9 : 6.9, a = -Math.PI / 2 + i * Math.PI / 5; d += (i ? "L" : "M") + (10 + r * Math.cos(a)).toFixed(2) + " " + (10.6 + r * Math.sin(a)).toFixed(2); } return d + "Z"; })();
  const FORMA = [
    '<circle cx="10" cy="10" r="5.3"/>',
    '<path d="M10 3.6 16.6 15.2H3.4Z"/>',
    '<rect x="4.7" y="4.7" width="10.6" height="10.6" rx="1.2"/>',
    `<path d="${estrella}"/>`,
    '<path d="M10 2.8 17.2 10 10 17.2 2.8 10Z"/>',
    '<path d="M7.9 3.4h4.2v4.5h4.5v4.2h-4.5v4.5H7.9v-4.5H3.4V7.9h4.5Z"/>',
  ];
  const simbolo = (c) => `<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">${FORMA[c]}</svg>`;
  const MAX = 10;
  App.util.css("colores", `
.cc{width:100%;display:flex;flex-direction:column;gap:8px;align-items:center}
.cc-tit{align-self:stretch;display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--tinta);font-weight:800;text-shadow:none}
.cc-tit span:last-child{text-align:right}
/* clavija en 3D: brillo arriba a la izquierda y sombra abajo */
.cc-peg{--c:#999;--o:#555;position:relative;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;flex:none;
  background:radial-gradient(circle at 33% 27%,rgba(255,255,255,.9) 0 7%,rgba(255,255,255,.35) 18%,rgba(255,255,255,0) 36%),radial-gradient(circle at 50% 42%,var(--c) 48%,var(--o) 100%);
  box-shadow:inset 0 -2px 3px rgba(0,0,0,.28),0 2px 1px rgba(0,0,0,.35),0 4px 7px rgba(0,0,0,.4)}
.cc-peg svg{width:58%;height:58%;fill:#fff;stroke:rgba(30,15,5,.6);stroke-width:1.3;paint-order:stroke;stroke-linejoin:round;filter:drop-shadow(0 .5px 0 rgba(0,0,0,.35))}
/* tablero de nogal con cantoneras de latón */
.cc-tab{--f:34px;--h:calc(var(--f)*.74);--g:calc(var(--f)*.2);position:relative;margin:0 auto;width:min(100%,calc(var(--f)*6 + 44px));border-radius:18px;padding:calc(var(--f)*.28) calc(var(--f)*.3) calc(var(--f)*.32);
  background:
    repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 7px,rgba(0,0,0,.07) 8px,rgba(0,0,0,0) 10px,rgba(255,255,255,.03) 15px,rgba(0,0,0,0) 19px),
    radial-gradient(ellipse 60% 18% at 30% 40%,rgba(0,0,0,.14),transparent),
    radial-gradient(ellipse 50% 14% at 72% 72%,rgba(255,220,180,.06),transparent),
    linear-gradient(100deg,#5b3a22,#4c2f1b 40%,#5a3922 70%,#47291a);
  box-shadow:inset 0 0 0 1.5px rgba(255,220,170,.18),inset 0 2px 0 rgba(255,230,190,.18),0 6px 0 #2f1c10,0 12px 20px rgba(42,29,21,.35)}
.cc-tab::before,.cc-tab::after{content:"";position:absolute;inset:7px;border-radius:12px;pointer-events:none;
  --l:#c9a24e;background:
    linear-gradient(var(--l),var(--l)) top left/16px 2px,linear-gradient(var(--l),var(--l)) top left/2px 16px,
    linear-gradient(var(--l),var(--l)) top right/16px 2px,linear-gradient(var(--l),var(--l)) top right/2px 16px,
    linear-gradient(var(--l),var(--l)) bottom left/16px 2px,linear-gradient(var(--l),var(--l)) bottom left/2px 16px,
    linear-gradient(var(--l),var(--l)) bottom right/16px 2px,linear-gradient(var(--l),var(--l)) bottom right/2px 16px;background-repeat:no-repeat}
.cc-tab::after{display:none}
/* tapa que tapa el código secreto */
.cc-tapa{position:relative;margin:0 auto calc(var(--f)*.22);width:calc(var(--h)*4 + var(--g)*3 + var(--f)*.7);padding:calc(var(--f)*.24) calc(var(--f)*.3) calc(var(--f)*.18);border-radius:8px;
  display:flex;justify-content:space-between;align-items:center;
  background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 9px,rgba(0,0,0,.08) 10px,rgba(0,0,0,0) 13px),linear-gradient(#6a462b,#4e3120);
  box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,230,190,.25),0 3px 0 #b08a3e,0 4px 0 #6d5222,0 6px 8px rgba(0,0,0,.4)}
.cc-tapa::before{content:"";position:absolute;left:12%;right:12%;top:-4px;height:6px;border-radius:3px;
  background:linear-gradient(90deg,#9c7a33,#e8cb7c 30%,#b8913f 31%,#b8913f 69%,#e8cb7c 70%,#9c7a33);box-shadow:0 1px 1px rgba(0,0,0,.4)}
.cc-tapa .cc-q{width:var(--h);height:var(--h);border-radius:50%;display:flex;align-items:center;justify-content:center;
  font:800 calc(var(--h)*.62)/1 var(--titulo,Georgia),serif;color:#f0dcae;box-shadow:inset 0 0 0 2px rgba(240,220,174,.55),inset 0 2px 4px rgba(0,0,0,.45)}
.cc-tapa.abierta{background:linear-gradient(#3a2414,#2c1a0e)}
.cc-tapa .cc-peg{width:var(--h);height:var(--h)}
.cc-filas{display:flex;flex-direction:column;gap:calc(var(--f)*.06)}
.cc-f{position:relative;display:flex;align-items:center;height:calc(var(--f)*.94);padding:0 calc(var(--f)*.16);border-radius:10px;gap:var(--g)}
.cc-f+.cc-f::before{content:"";position:absolute;left:8px;right:8px;top:calc(var(--f)*-.03 - .5px);height:1px;background:rgba(0,0,0,.28);box-shadow:0 1px 0 rgba(255,220,170,.08)}
.cc-n{width:calc(var(--f)*.5);font:800 calc(var(--f)*.4)/1 var(--titulo,Georgia),serif;color:#efdcb4;text-align:center;flex:none}
.cc-hs{display:flex;gap:var(--g);flex:none}
.cc-h{width:var(--h);height:var(--h);border-radius:50%;flex:none;padding:0;border:0;display:inline-flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 50% 35%,#1c100a,#2b1a10 70%,#3b2617);box-shadow:inset 0 3px 5px rgba(0,0,0,.85),inset 0 -1px 1px rgba(255,220,170,.12),0 1px 0 rgba(255,225,180,.22)}
.cc-h .cc-peg{width:calc(var(--h) + 2px);height:calc(var(--h) + 2px)}
button.cc-h{cursor:pointer}
button.cc-h:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}
.cc-sep{width:3px;height:calc(var(--f)*.6);margin:0 auto;border-radius:2px;background:linear-gradient(90deg,#8d6c2c,#e6c87a,#8d6c2c);flex:none}
.cc-p{display:grid;grid-template-columns:repeat(2,calc(var(--f)*.25));gap:calc(var(--f)*.09);flex:none}
.cc-p i{width:calc(var(--f)*.25);height:calc(var(--f)*.25);border-radius:50%;background:#1d120b;transform:scale(.7);box-shadow:inset 0 2px 2px rgba(0,0,0,.9),0 1px 0 rgba(255,225,180,.18)}
.cc-p i.n{transform:none;background:radial-gradient(circle at 35% 30%,#8a8a8a 0 12%,#2a2a2a 45%,#050505);box-shadow:0 0 0 1.5px #e0bd6a,0 1px 2px rgba(0,0,0,.6)}
.cc-p i.bl{transform:none;background:radial-gradient(circle at 35% 30%,#fff 0 15%,#f3ead6 45%,#c9b896);box-shadow:0 1px 2px rgba(0,0,0,.6)}
/* fila activa: marco cálido y luminoso */
.cc-f.act{background:rgba(255,214,140,.1);box-shadow:inset 0 0 0 2px #e8c070,0 0 10px 2px rgba(255,196,90,.45),inset 0 0 12px rgba(255,200,110,.25)}
.cc-f.act::before,.cc-f.act+.cc-f::before{display:none}
.cc-pal{display:flex;gap:clamp(6px,2.2vw,12px);justify-content:center;flex-wrap:wrap}
.cc-pal button{width:var(--pz,48px);height:var(--pz,48px);border-radius:50%;border:0;padding:4px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 50% 40%,#4a2e1a,#2e1b0f);box-shadow:inset 0 2px 3px rgba(0,0,0,.6),0 2px 0 #b89f82,0 3px 6px rgba(42,29,21,.3)}
.cc-pal button .cc-peg{width:100%;height:100%}
.cc-pal button:active .cc-peg{transform:translateY(2px) scale(.96)}
.cc-pal button:focus-visible{outline:3px solid var(--tinta);outline-offset:2px}
.cc-pal button:disabled{cursor:default}
.cc-pal button:disabled .cc-peg{filter:saturate(.5) brightness(.85)}
.cc-sec{display:flex;gap:10px;justify-content:center;padding:10px 14px;border-radius:14px;align-self:center;
  background:linear-gradient(100deg,#5b3a22,#4c2f1b 45%,#47291a);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.35),0 4px 0 #2f1c10}
.cc-sec .cc-h{--h:40px}
.cc-sec .cc-h .cc-peg{width:42px;height:42px}
.cc-aviso{margin:0;text-align:center;font-weight:700;color:var(--tinta)}
.cc-ok{align-self:stretch}
`);

  function pistas(sec, g) {
    let n = 0, b = 0;
    const cs = Array(6).fill(0), cg = Array(6).fill(0);
    for (let i = 0; i < 4; i++) { if (sec[i] === g[i]) n++; else { cs[sec[i]]++; cg[g[i]]++; } }
    for (let c = 0; c < 6; c++) b += Math.min(cs[c], cg[c]);
    return { n, b };
  }
  const peg = (c) => `<span class="cc-peg" style="--c:${COL[c]};--o:${OSC[c]}">${simbolo(c)}</span>`;
  /** Hueco del tablero. Con k es un botón (fila que se está rellenando): tocarlo quita la clavija */
  const bola = (c, k) => k != null
    ? `<button type="button" class="cc-h slot" data-k="${k}" aria-label="Hueco ${k + 1}: ${c != null ? NOM[c] + ". Toca para quitarla" : "vacío"}">${c != null ? peg(c) : ""}</button>`
    : `<span class="cc-h">${c != null ? peg(c) : ""}</span>`;
  const pegs = (n, b) => `<span class="cc-p" aria-hidden="true">${Array.from({ length: 4 }, (_, i) => `<i class="${i < n ? "n" : i < n + b ? "bl" : ""}"></i>`).join("")}</span>`;
  const dichoPistas = (n, b) => `${n} en su sitio, ${b} en otro sitio`;

  /** Rival virtual para jugar en solitario: esconde códigos y adivina los tuyos */
  function parColores(ctx) {
    const codigos = {}, cuenta = {};
    let cand = [], ultimo = null, rr = 0, activo = false;
    const todos = [];
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) for (let d = 0; d < 6; d++) todos.push([a, b, c, d]);
    const adivina = () => {
      if (!activo) return;
      setTimeout(() => {
        if (!activo) return;
        ultimo = cand.length === todos.length ? [0, 0, 1, 1] : App.ia.azar(cand);
        ctx.emite({ t: "intento", g: ultimo, r: rr });
      }, 1000);
    };
    // rondas en las que esconde la máquina: la 1 si empiezas tú... al revés: si empiezas tú, esconde ella en la 2
    const miRonda = ctx.empiezoYo ? 2 : 1;
    codigos[miRonda] = [0, 0, 0, 0].map(() => Math.floor(Math.random() * 6));
    setTimeout(() => ctx.emite({ t: "listo", r: miRonda }), 500);
    return {
      recibe(m) {
        if (m.t === "intento" && codigos[m.r]) {
          const p = pistas(codigos[m.r], m.g);
          cuenta[m.r] = (cuenta[m.r] || 0) + 1;
          ctx.emite({ t: "pistas", g: m.g, n: p.n, b: p.b, r: m.r });
          if (p.n === 4 || cuenta[m.r] >= MAX) ctx.emite({ t: "fin", n: p.n === 4 ? cuenta[m.r] : MAX + 1, codigo: codigos[m.r], r: m.r });
        } else if (m.t === "listo") {
          // tú has escondido tu código: la máquina intenta adivinarlo
          rr = m.r; cand = todos.slice(); activo = true; adivina();
        } else if (m.t === "pistas" && activo) {
          if (m.n === 4) { activo = false; return; }
          cand = cand.filter((c) => { const q = pistas(c, m.g); return q.n === m.n && q.b === m.b; });
          if (!cand.length) { activo = false; return; }
          adivina();
        } else if (m.t === "fin") activo = false;
      },
    };
  }

  App.registrar({
    id: "colores",
    solo: true,
    par: parColores,
    nombre: "Código de colores",
    icono: "🎨",
    color: "linear-gradient(140deg,#a77bff,#ff8fc7)",
    desc: "Esconde un código de 4 colores y adivina el del otro.",
    reglas: [
      "Se juegan 2 rondas. En cada una, uno <b>esconde un código</b> de 4 colores (se pueden repetir) y el otro lo <b>adivina</b>.",
      "Quien adivina tiene <b>10 intentos</b>. En cada uno pones 4 colores y recibes pistas automáticas.",
      "● Bolita <b>negra</b>: un color bien puesto <b>en su sitio</b>.",
      "○ Bolita <b>blanca</b>: un color que está en el código pero <b>en otro sitio</b>.",
      "Las bolitas no dicen qué color es cada una, solo cuántos hay. ¡A deducir!",
      "En la segunda ronda se cambian los papeles. <b>Gana quien necesite menos intentos.</b>",
    ],
    iniciar(ctx) {
      const esc = ctx.esc, rival = ctx.rival.nombre || "Tu rival";
      let S = ctx.estado || { ronda: 1, fase: null, res: [null, null], codigo: null, intentos: [], actual: [], listo: {}, rev: null, fin: null };
      const guardar = () => ctx.guardar(S);
      const soySetter = () => (S.ronda === 1) === ctx.empiezoYo;
      let vivo = true;

      function entrar() {
        S.intentos = []; S.actual = []; S.codigo = null; S.rev = null; S.esperando = false;
        S.fase = soySetter() ? "elegir" : S.listo[S.ronda] ? "adivinar" : "espera";
        guardar();
      }
      if (!S.fase) entrar();

      function resultado(r) { return r == null ? "—" : r > MAX ? "no lo adivinó" : `${r} intento${r > 1 ? "s" : ""}`; }

      function paleta(off) {
        return `<div class="cc-pal" role="group" aria-label="Clavijas">${COL.map((_, i) => `<button type="button" data-c="${i}" aria-label="Poner ${NOM[i]}" ${off ? "disabled" : ""}>${peg(i)}</button>`).join("")}</div>`;
      }
      /** Tablero de nogal: tapa con el código (abierta solo para quien lo esconde) y 10 filas */
      function tablero(conActual) {
        const tapa = S.codigo
          ? `<div class="cc-tapa abierta" role="img" aria-label="Tu código secreto: ${S.codigo.map((c) => NOM[c]).join(", ")}">${S.codigo.map((c) => peg(c)).join("")}</div>`
          : `<div class="cc-tapa" role="img" aria-label="Código secreto tapado">${"<span class=\"cc-q\" aria-hidden=\"true\">?</span>".repeat(4)}</div>`;
        let h = "";
        for (let i = 0; i < MAX; i++) {
          const it = S.intentos[i];
          const esAct = conActual && i === S.intentos.length;
          const et = it ? `Intento ${i + 1}: ${it.g.map((c) => NOM[c]).join(", ")}. Pistas: ${dichoPistas(it.n, it.b)}`
            : esAct ? `Intento ${i + 1}, el que estás poniendo` : `Intento ${i + 1}, vacío`;
          h += `<div class="cc-f ${esAct ? "act" : ""}" role="group" aria-label="${et}"><span class="cc-n" aria-hidden="true">${i + 1}</span><span class="cc-hs">${
            it ? it.g.map((c) => bola(c)).join("")
            : esAct ? Array.from({ length: 4 }, (_, k) => bola(S.actual[k], k)).join("")
            : Array.from({ length: 4 }, () => bola(null)).join("")}</span><span class="cc-sep" aria-hidden="true"></span>${it ? pegs(it.n, it.b) : pegs(0, 0)}</div>`;
        }
        return `<div class="cc-tab" id="cc-tab">${tapa}<div class="cc-filas">${h}</div></div>`;
      }
      /** Ajusta el tamaño de las filas para que todo quepa en una pantalla sin bajar */
      let tamF = null;
      function ajustar() {
        ctx.el.querySelectorAll(".cc-pal").forEach((p) => {
          const gap = parseFloat(getComputedStyle(p).columnGap) || 8;
          p.style.setProperty("--pz", Math.max(36, Math.min(54, Math.floor((p.clientWidth - 5 * gap) / 6))) + "px");
        });
        const tab = ctx.el.querySelector("#cc-tab"); if (!tab) return;
        const cc = ctx.el.querySelector(".cc"), doc = document.documentElement;
        for (let v = 0; v < 3; v++) {
          const f = tamF || 34;
          tab.style.setProperty("--f", f + "px");
          const otros = doc.scrollHeight - ctx.el.offsetHeight;
          const libre = window.innerHeight - otros - cc.offsetHeight;
          const n = Math.max(26, Math.min(52, Math.floor((f + libre / 11.9) * 10) / 10));
          if (Math.abs(n - f) < 0.3) break;
          tamF = n;
        }
        tab.style.setProperty("--f", (tamF || 34) + "px");
      }
      const alRedimensionar = () => { tamF = null; ajustar(); };
      window.addEventListener("resize", alRedimensionar);

      function pintar() {
        if (!vivo) return;
        if (S.fase === "final") return pintarFinal();
        const ro = `Ronda ${S.ronda} de 2`;
        if (S.fase === "elegir") {
          const lleno = S.actual.filter((x) => x != null).length === 4;
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Tú escondes el código</span></div>
            <div class="tarjeta col" style="gap:12px;align-self:stretch"><h2 style="margin:0;font-size:1.15rem">Elige tus 4 colores</h2><div class="cc-sec" id="cc-sec">${Array.from({ length: 4 }, (_, k) => bola(S.actual[k], k)).join("")}</div>${paleta(lleno)}
            <button class="btn grande tomate" id="cc-ok" ${lleno ? "" : "disabled"}>Esconder código</button></div>
            <p class="lema centro">Toca un color para ponerlo. Toca un hueco de arriba para quitarlo.</p></div>`;
          enlazarPaleta();
          ajustar();
          ctx.el.querySelector("#cc-ok").onclick = () => {
            S.codigo = S.actual.slice(0, 4); S.actual = []; S.fase = "observar"; guardar();
            ctx.enviar({ t: "listo", r: S.ronda }); ctx.sonido.bien(); pintar();
          };
        } else if (S.fase === "observar") {
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>${esc(rival)} adivina</span></div>
            ${tablero(false)}<p class="cc-aviso">Tu código está a la vista solo en tu móvil.</p></div>`;
          ajustar();
        } else if (S.fase === "espera") {
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Tú adivinas</span></div>
            ${tablero(false)}<p class="cc-aviso" role="status"><span class="espera">${esc(rival)} está escondiendo el código…</span></p></div>`;
          ajustar();
        } else if (S.fase === "adivinar") {
          const lleno = S.actual.filter((x) => x != null).length === 4;
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Intento ${Math.min(S.intentos.length + 1, MAX)} de ${MAX}</span></div>
            ${tablero(!S.esperando)}${paleta(S.esperando || lleno)}
            <button class="btn grande tomate cc-ok" id="cc-ok" ${lleno && !S.esperando ? "" : "disabled"}>${S.esperando ? "Esperando las pistas…" : "Probar"}</button></div>`;
          enlazarPaleta();
          ajustar();
          ctx.el.querySelector("#cc-ok").onclick = () => {
            const g = S.actual.slice(0, 4); S.actual = []; S.esperando = true; guardar();
            ctx.enviar({ t: "intento", g, r: S.ronda }); ctx.sonido.toc(); pintar();
          };
        } else if (S.fase === "entre") {
          const yoAdiv = !soySetter();
          const r = S.res[S.ronda - 1];
          ctx.el.innerHTML = `<div class="tarjeta col centro" style="gap:10px;margin-top:6px"><div class="emoji-fin">${r <= MAX ? "🎉" : "😅"}</div>
            <h2>${yoAdiv ? (r <= MAX ? `¡Lo has adivinado en ${r}!` : "No lo has adivinado") : (r <= MAX ? `${esc(rival)} lo ha adivinado en ${r}` : `${esc(rival)} no lo ha adivinado`)}</h2>
            <p class="peq" style="margin:0">El código era</p><div class="cc-sec">${S.rev.map((c) => bola(c)).join("")}</div>
            <button class="btn grande tomate" id="cc-sig">${S.ronda === 1 ? "Ronda 2: cambiamos los papeles" : "Ver el resultado"}</button></div>`;
          ctx.el.querySelector("#cc-sig").onclick = () => {
            if (S.ronda === 1) { S.ronda = 2; entrar(); } else { cerrar(); }
            pintar();
          };
        }
      }

      function enlazarPaleta() {
        ctx.el.querySelectorAll(".cc-pal button").forEach((b) => (b.onclick = () => {
          if (S.esperando) return;
          const c = +b.dataset.c, k = [0, 1, 2, 3].find((i) => S.actual[i] == null);
          if (k == null) return;
          S.actual[k] = c; ctx.sonido.toc(); guardar(); pintar();
        }));
        ctx.el.querySelectorAll(".slot").forEach((b) => (b.onclick = () => {
          if (S.esperando) return;
          const k = +b.dataset.k; if (S.actual[k] == null) return;
          S.actual[k] = null; guardar(); pintar();
        }));
      }

      function cerrar() {
        // el jugador que adivinó en la ronda 1 es el que NO empieza
        const miRes = ctx.empiezoYo ? S.res[1] : S.res[0], suRes = ctx.empiezoYo ? S.res[0] : S.res[1];
        const gano = miRes === suRes ? null : miRes < suRes;
        S.fin = { miRes, suRes, gano, marcador: ctx.marcador(gano) };
        S.fase = "final"; guardar();
        setTimeout(() => { if (gano === true) ctx.sonido.gana(); else if (gano === false) ctx.sonido.pierde(); }, 300);
      }
      function pintarFinal() {
        const f = S.fin;
        ctx.el.innerHTML = `<div class="fin tarjeta col"><div class="emoji-fin">${f.gano === true ? "🏆" : f.gano === false ? "🙃" : "🤝"}</div>
          <h2>${f.gano === true ? "¡Has ganado!" : f.gano === false ? `Gana ${esc(rival)}` : "¡Empate!"}</h2>
          <p>Tú: ${resultado(f.miRes)}<br>${esc(rival)}: ${resultado(f.suRes)}</p>
          <p class="peq">Marcador: tú ${f.marcador.yo} · ${esc(rival)} ${f.marcador.el}</p>
          <button class="btn grande tomate" id="cc-otra">🔁 Revancha</button><button class="btn plano" id="cc-menu">Elegir otro juego</button></div>`;
        ctx.el.querySelector("#cc-otra").onclick = () => ctx.otraVez();
        ctx.el.querySelector("#cc-menu").onclick = () => ctx.menu();
      }

      ctx.alRecibir((m) => {
        if (m.t === "listo") {
          S.listo[m.r] = 1;
          if (!soySetter() && S.ronda === m.r && S.fase === "espera") { S.fase = "adivinar"; ctx.sonido.turno(); ctx.vibrar(60); }
          guardar(); pintar();
        } else if (m.t === "intento" && S.fase === "observar" && m.r === S.ronda && S.codigo) {
          const p = pistas(S.codigo, m.g);
          S.intentos.push({ g: m.g, n: p.n, b: p.b });
          ctx.enviar({ t: "pistas", g: m.g, n: p.n, b: p.b, r: S.ronda });
          const acierto = p.n === 4, agotado = S.intentos.length >= MAX;
          if (acierto || agotado) {
            const n = acierto ? S.intentos.length : MAX + 1;
            S.res[S.ronda - 1] = n; S.rev = S.codigo.slice();
            ctx.enviar({ t: "fin", n, codigo: S.codigo, r: S.ronda });
            S.fase = "entre";
          }
          guardar(); pintar();
        } else if (m.t === "pistas" && S.fase === "adivinar" && m.r === S.ronda) {
          S.intentos.push({ g: m.g, n: m.n, b: m.b }); S.esperando = false;
          if (m.n === 4) ctx.sonido.bien(); else ctx.sonido.toc();
          guardar(); pintar();
        } else if (m.t === "fin" && m.r === S.ronda && !soySetter()) {
          S.res[S.ronda - 1] = m.n; S.rev = m.codigo; S.fase = "entre"; S.esperando = false;
          guardar(); pintar();
        }
      });

      pintar();
      return () => { vivo = false; window.removeEventListener("resize", alRedimensionar); };
    },
  });
})();
