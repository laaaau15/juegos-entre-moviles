/* ============================================================
   Código de colores — uno esconde un código de 4 colores y el otro
   tiene 10 intentos para adivinarlo con pistas. Luego se cambian
   los papeles: gana quien lo adivine en menos intentos.
   El móvil de quien esconde el código es el que da las pistas, así
   que el código nunca viaja hasta que termina la ronda.
   ============================================================ */
(function () {
  "use strict";
  const GLI = ["●", "▲", "■", "★", "◆", "✚"];
  const COL = ["#ff4f6d", "#ffc93c", "#1fd1a5", "#4d7cff", "#a77bff", "#ff8a3c"];
  const MAX = 10;
  App.util.css("colores", `
.cc{width:100%;display:flex;flex-direction:column;gap:10px}
.cc-hist{background:rgba(255,255,255,.9);border-radius:20px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;box-shadow:0 5px 0 rgba(42,29,21,.14)}
.cc-f{display:flex;align-items:center;gap:8px;height:34px}
.cc-n{width:18px;font-size:.72rem;font-weight:800;opacity:1;color:#6b5848;text-align:right}
.cc-b{display:flex;align-items:center;justify-content:center;font-size:1rem;line-height:1;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.4);width:30px;height:30px;border-radius:50%;background:#efe8f5;box-shadow:inset 0 0 0 2px rgba(42,29,21,.4);border:0;padding:0;flex:none}
.cc-b.c{box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 2px 0 rgba(42,29,21,.15)}
.cc-f.act .cc-b{outline:2px dashed rgba(42,29,21,.6);outline-offset:1px;cursor:pointer}
.cc-f.act .cc-b.c{outline:none}
.cc-p{margin-left:auto;display:grid;grid-template-columns:repeat(2,13px);gap:3px}
.cc-p i{width:13px;height:13px;border-radius:50%;background:#efe8f5}
.cc-p i.n{background:#2a1d15}
.cc-p i.bl{background:#fff;box-shadow:inset 0 0 0 3px #2a1d15}
.cc-pal{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.cc-pal button{font-size:1.1rem;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.4);width:46px;height:46px;border-radius:50%;border:4px solid #fff;box-shadow:0 4px 0 rgba(42,29,21,.22);cursor:pointer;padding:0}
.cc-pal button:active{transform:translateY(3px)}
.cc-tit{display:flex;justify-content:space-between;align-items:center;color:var(--tinta);font-weight:800;text-shadow:none}
.cc-sec{display:flex;gap:8px;justify-content:center}
.cc-sec .cc-b{width:36px;height:36px}
`);

  function pistas(sec, g) {
    let n = 0, b = 0;
    const cs = Array(6).fill(0), cg = Array(6).fill(0);
    for (let i = 0; i < 4; i++) { if (sec[i] === g[i]) n++; else { cs[sec[i]]++; cg[g[i]]++; } }
    for (let c = 0; c < 6; c++) b += Math.min(cs[c], cg[c]);
    return { n, b };
  }
  const bola = (c, extra) => `<button class="cc-b ${c != null ? "c" : ""} ${extra || ""}" ${c != null ? `style="background:${COL[c]}"` : ""} aria-label="${c != null ? "Color " + (c + 1) : "Vacío"}">${c != null ? GLI[c] : ""}</button>`;
  const pegs = (n, b) => `<span class="cc-p">${Array.from({ length: 4 }, (_, i) => `<i class="${i < n ? "n" : i < n + b ? "bl" : ""}"></i>`).join("")}</span>`;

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

      function paleta() {
        return `<div class="cc-pal">${COL.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="Color ${i + 1}">${GLI[i]}</button>`).join("")}</div>`;
      }
      function historial(conActual) {
        let h = "";
        for (let i = 0; i < MAX; i++) {
          const it = S.intentos[i];
          const esAct = conActual && i === S.intentos.length;
          h += `<div class="cc-f ${esAct ? "act" : ""}"><span class="cc-n">${i + 1}</span>${
            it ? it.g.map((c) => bola(c)).join("") + pegs(it.n, it.b)
            : esAct ? Array.from({ length: 4 }, (_, k) => bola(S.actual[k], `slot" data-k="${k}`)).join("")
            : Array.from({ length: 4 }, () => bola(null)).join("")}</div>`;
        }
        return `<div class="cc-hist">${h}</div>`;
      }

      function pintar() {
        if (!vivo) return;
        if (S.fase === "final") return pintarFinal();
        const ro = `Ronda ${S.ronda} de 2`;
        if (S.fase === "elegir") {
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Tú escondes el código</span></div>
            <div class="tarjeta col" style="gap:10px"><h2 style="margin:0;font-size:1.15rem">Elige tus 4 colores</h2><div class="cc-sec" id="cc-sec">${Array.from({ length: 4 }, (_, k) => bola(S.actual[k], `slot" data-k="${k}`)).join("")}</div>${paleta()}
            <button class="btn grande tomate" id="cc-ok" ${S.actual.filter((x) => x != null).length === 4 ? "" : "disabled"}>Esconder código</button></div>
            <p class="lema centro">Toca un color para ponerlo. Toca una bola de arriba para quitarla.</p></div>`;
          enlazarPaleta(() => S.actual.filter((x) => x != null).length === 4);
          ctx.el.querySelector("#cc-ok").onclick = () => {
            S.codigo = S.actual.slice(0, 4); S.actual = []; S.fase = "observar"; guardar();
            ctx.enviar({ t: "listo", r: S.ronda }); ctx.sonido.bien(); pintar();
          };
        } else if (S.fase === "observar") {
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>${esc(rival)} adivina</span></div>
            <div class="tarjeta col" style="gap:6px"><span class="peq">Tu código secreto</span><div class="cc-sec">${S.codigo.map((c) => bola(c)).join("")}</div></div>
            ${historial(false)}</div>`;
        } else if (S.fase === "espera") {
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Tú adivinas</span></div>
            <div class="tarjeta centro"><div style="font-size:3rem"><span class="espera">🤫</span></div><h2 style="font-size:1.15rem">${esc(rival)} está escondiendo el código…</h2></div>${historial(false)}</div>`;
        } else if (S.fase === "adivinar") {
          const lleno = S.actual.filter((x) => x != null).length === 4;
          ctx.el.innerHTML = `<div class="cc"><div class="cc-tit"><span>${ro}</span><span>Intento ${Math.min(S.intentos.length + 1, MAX)} de ${MAX}</span></div>
            ${historial(!S.esperando)}${paleta()}
            <button class="btn grande tomate" id="cc-ok" ${lleno && !S.esperando ? "" : "disabled"}>${S.esperando ? "Esperando las pistas…" : "Probar"}</button></div>`;
          enlazarPaleta();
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

      function enlazarPaleta(llenoFn) {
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
      return () => { vivo = false; };
    },
  });
})();
