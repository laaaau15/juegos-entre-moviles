/* ============================================================
   app.js — pantallas comunes: nombre, crear/unirse a sala,
   menú de juegos y arranque de cada juego.
   Los juegos se registran con App.registrar({...}).
   ============================================================ */
(function () {
  "use strict";
  const $app = () => document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COLORES = ["#ff5a3c", "#ffc53d", "#2ec4a0", "#3d6bff", "#b38cff", "#ff8fb8"];
  const LS = {
    get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
    del: (k) => localStorage.removeItem(k),
  };

  const JUEGOS = [];
  // Los que vendrán (se van activando a medida que se programan)
  const PRONTO = [
    ["🤔", "¿Qué tengo en el coco?"], ["🔤", "Palabras en el tablero"], ["🎲", "Parchís"], ["🪿", "La oca"], ["🎲", "Mentiroso con dados"], ["🃏", "Cartas españolas"],
    ["🌈", "Cartas de colores"], ["🔷", "Hex"], ["🧱", "Laberinto de muros"],
  ];

  let sala = null;   // Conexion.Sala
  let actual = null; // {juego, partida, ctx, desmontar}
  let pantalla = "";
  let ayudaDe = null; // juego en curso, para el botón ❓
  let ultimaPartida = null; // la última partida que ha visto este móvil (para resolver elecciones simultáneas)

  /* ---------- utilidades para los juegos ---------- */
  function aviso(txt, ms) {
    const a = document.getElementById("aviso");
    a.textContent = txt; a.hidden = false;
    clearTimeout(aviso._t); aviso._t = setTimeout(() => (a.hidden = true), ms || 2600);
  }
  function dialogo(html, botones) {
    return new Promise((res) => {
      const v = document.createElement("div");
      v.className = "velo";
      v.innerHTML = `<div class="tarjeta col">${html}<div class="fila envuelve" style="justify-content:flex-end">${botones
        .map((b, i) => `<button class="btn ${b.clase || ""}" data-i="${i}">${esc(b.txt)}</button>`).join("")}</div></div>`;
      v.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-i]");
        if (b) { v.remove(); res(botones[+b.dataset.i].valor); }
      });
      document.body.appendChild(v);
    });
  }
  const confirmar = (txt, si = "Sí", no = "No") => dialogo(`<h3>${esc(txt)}</h3>`, [{ txt: no, valor: false }, { txt: si, valor: true, clase: "tomate" }]);

  const SONIDO = (() => {
    let ctx = null;
    const tono = (f, d, tipo = "triangle", vol = 0.18, cuando = 0, f2) => {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = tipo; o.frequency.setValueAtTime(f, t);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
      } catch (e) {}
    };
    const ruido = (d, vol = 0.3) => {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const n = ctx.sampleRate * d, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
        for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        fl.type = "lowpass"; fl.frequency.value = 900;
        s.buffer = b; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(ctx.destination); s.start();
      } catch (e) {}
    };
    return {
      toc: () => tono(520, 0.07, "square", 0.08),
      bien: () => { tono(660, 0.12); tono(880, 0.18, "triangle", 0.18, 0.1); },
      mal: () => tono(300, 0.3, "sawtooth", 0.1, 0, 150),
      turno: () => { tono(740, 0.1, "sine", 0.15); tono(988, 0.14, "sine", 0.15, 0.09); },
      agua: () => { ruido(0.35, 0.18); tono(420, 0.25, "sine", 0.08, 0, 200); },
      boom: () => { ruido(0.6, 0.45); tono(120, 0.4, "sine", 0.3, 0, 50); },
      gana: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.22, "triangle", 0.18, i * 0.12)),
      pierde: () => [392, 330, 262].forEach((f, i) => tono(f, 0.3, "triangle", 0.15, i * 0.18)),
    };
  })();
  const vibrar = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  function despierto() { try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") despierto(); });

  /* ---------- identidad ---------- */
  function yo() {
    let y = LS.get("jm_yo", null);
    if (!y) { y = { id: Math.random().toString(36).slice(2, 10), nombre: "", color: COLORES[Math.floor(Math.random() * COLORES.length)] }; LS.set("jm_yo", y); }
    return y;
  }
  const inicial = (n) => (String(n || "?").trim()[0] || "?").toUpperCase();
  const ficha = (p) => `<span class="ficha" style="background:${esc(p && p.color || "#ccc")}">${esc(inicial(p && p.nombre))}</span>`;

  /* ---------- barra superior ---------- */
  function barra() {
    const r = sala && sala.rival, pres = sala && sala.rivalPresente;
    const y = yo();
    return `<div class="barra">
      <span class="sala" title="Código de la sala">${sala && sala.solo ? "SOLO" : esc(sala ? sala.codigo : "")}</span>
      <span class="vs">${ficha(y)}<b>${esc(y.nombre)}</b><span>vs</span>${r ? ficha(r) + `<b>${esc(r.nombre)}</b>` : "<b>…</b>"}
        ${sala && sala.solo ? "" : `<span class="punto ${r ? (pres ? "si" : "no") : ""}" title="${pres ? "Conectado" : "Sin conexión"}"></span>`}</span>
      ${ayudaDe ? `<button class="btn mini" id="b-ayuda" aria-label="Cómo se juega">❓</button>` : ""}
      <button class="btn mini" id="b-menu" aria-label="Opciones">☰</button></div>`;
  }
  function refrescarBarra() {
    const b = document.querySelector(".barra");
    if (b) { b.outerHTML = barra(); enlazarBarra(); }
  }
  function reglasHTML(j) {
    return `<ol class="reglas">${(j.reglas || []).map((r) => `<li><span>${r}</span></li>`).join("")}</ol>`;
  }
  function mostrarReglas(j) {
    LS.set("jm_reglas_" + j.id, 1);
    return dialogo(`<h3>${j.icono} Cómo se juega a ${esc(j.nombre)}</h3>${reglasHTML(j)}`, [{ txt: "¡Entendido!", valor: 1, clase: "tomate" }]);
  }
  function enlazarBarra() {
    const ay = document.getElementById("b-ayuda");
    if (ay && ayudaDe) ay.onclick = () => mostrarReglas(ayudaDe);
    const b = document.getElementById("b-menu");
    if (!b) return;
    b.onclick = async () => {
      const ops = [{ txt: "Seguir", valor: 0 }];
      if (actual) ops.unshift({ txt: "Volver al menú", valor: 1, clase: "mostaza" });
      ops.unshift({ txt: sala.solo ? "Salir" : "Salir de la sala", valor: 2, clase: "tomate" });
      const v = await dialogo(sala.solo ? `<h3>Jugando solo</h3><p class="peq">Para jugar con otras personas, sal y crea una sala.</p>` : `<h3>Sala ${esc(sala.codigo)}</h3><p class="peq">Para jugar con otra persona, sal de la sala y crea una nueva.</p>`, ops);
      if (v === 1) { if (await confirmar(sala.solo ? "¿Dejar la partida y volver al menú?" : "¿Dejar la partida y volver al menú? Tu rival también vuelve.")) { sala.enviar("menu", {}); irMenu(); } }
      if (v === 2) { if (await confirmar(sala.solo ? "¿Salir?" : "¿Salir de la sala?")) salir(); }
    };
  }

  /** Pone o quita ?sala= en la dirección sin tocar el resto de parámetros */
  function ponSala(codigo) {
    const q = new URLSearchParams(location.search);
    if (codigo) q.set("sala", codigo); else q.delete("sala");
    const s = q.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
  }

  /* ---------- pantallas ---------- */
  function pintar(nombre, html, enlazar) {
    pantalla = nombre;
    $app().innerHTML = html;
    window.scrollTo(0, 0);
    enlazarBarra();
    if (enlazar) enlazar($app());
  }

  function pantallaInicio() {
    const y = yo();
    const prev = LS.get("jm_sala", null);
    pintar("inicio", `
      <div class="centro" style="margin-top:6vh">
        <div class="logo"><span>Mano</span><span>a</span><span>mano</span></div>
        <p class="lema">Juegos para jugar solo o con tus amigos, cada uno con su móvil.</p>
      </div>
      <div class="tarjeta col" style="margin-top:22px">
        <label for="nom"><h3>¿Cómo te llamas?</h3></label>
        <input id="nom" class="campo" maxlength="14" autocomplete="nickname" value="${esc(y.nombre)}" placeholder="Tu nombre">
        <div class="colores" role="group" aria-label="Tu color">${COLORES.map((c) => `<button style="background:${c}" data-c="${c}" aria-pressed="${c === y.color}" aria-label="Color"></button>`).join("")}</div>
      </div>
      <div class="col" style="margin-top:22px">
        <button class="btn grande tomate" id="b-crear">Crear sala</button>
        <button class="btn grande" id="b-unir">Tengo un código</button>
        <button class="btn grande menta" id="b-solo">Jugar yo solo</button>
        ${prev ? `<button class="btn plano blanco-txt" id="b-volver">Volver a la sala ${esc(prev.codigo)}</button>` : ""}
      </div>
      <div class="crece"></div>
      <p class="centro lema" style="font-size:.9rem;font-weight:600">Uno crea la sala y el otro escribe el código. Sin instalar nada.</p>`,
      (el) => {
        const nom = el.querySelector("#nom");
        const guardarNombre = () => { const y = yo(); y.nombre = nom.value.trim().slice(0, 14); LS.set("jm_yo", y); return y.nombre; };
        el.querySelectorAll(".colores button").forEach((b) => (b.onclick = () => {
          const y = yo(); y.color = b.dataset.c; LS.set("jm_yo", y);
          el.querySelectorAll(".colores button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        }));
        const pedirNombre = () => { if (guardarNombre()) return true; nom.classList.add("sacude"); setTimeout(() => nom.classList.remove("sacude"), 400); nom.focus(); aviso("Pon tu nombre primero"); return false; };
        el.querySelector("#b-crear").onclick = () => { if (pedirNombre()) entrar(Conexion.codigoNuevo(), true); };
        el.querySelector("#b-solo").onclick = () => { if (pedirNombre()) entrarSolo(); };
        el.querySelector("#b-unir").onclick = () => { if (pedirNombre()) pantallaCodigo(); };
        const v = el.querySelector("#b-volver");
        if (v) v.onclick = () => { if (pedirNombre()) entrar(prev.codigo, prev.anfitrion); };
      });
  }

  function pantallaCodigo() {
    pintar("codigo", `
      <button class="btn plano blanco-txt" id="b-atras" style="align-self:flex-start">← Atrás</button>
      <div class="tarjeta col" style="margin-top:10vh">
        <label for="cod"><h2>Escribe el código</h2></label>
        <p class="peq">Son las 4 letras que salen en el móvil de quien ha creado la sala.</p>
        <input id="cod" class="campo codigo" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text">
        <button class="btn grande mostaza" id="b-ir">Entrar</button>
      </div>`,
      (el) => {
        const c = el.querySelector("#cod");
        setTimeout(() => c.focus(), 50);
        const ir = () => { const k = Conexion.limpiarCodigo(c.value); if (k.length === 4) entrar(k, false); else { c.classList.add("sacude"); setTimeout(() => c.classList.remove("sacude"), 400); } };
        c.oninput = () => { c.value = Conexion.limpiarCodigo(c.value); if (c.value.length === 4) ir(); };
        el.querySelector("#b-ir").onclick = ir;
        el.querySelector("#b-atras").onclick = pantallaInicio;
      });
  }

  async function entrar(codigo, anfitrion) {
    if (sala) sala.cerrar();
    LS.set("jm_sala", { codigo, anfitrion });
    ponSala(codigo);
    pintar("conectando", `<div class="crece"></div><div class="centro"><h2><span class="espera">🔌</span> Conectando…</h2></div><div class="crece"></div>`);
    despierto();
    sala = new Conexion.Sala(codigo, yo());
    sala.on("rival", () => { refrescarBarra(); if (pantalla === "espera" && sala.rivalPresente) { SONIDO.bien(); vibrar(80); irMenu(); } });
    sala.on("conexion", refrescarBarra);
    sala.on("llena", () => { aviso("Esa sala ya tiene dos jugadores", 4000); salir(); });
    sala.on("t:empezar", (d) => {
      // Si los dos eligen a la vez, gana la partida con el identificador menor (los dos móviles deciden lo mismo)
      if (actual && actual.yoElegi && d.previa !== actual.partida && Date.now() - actual.t0 < 6000 && actual.partida < d.partida) return;
      montar(d, false);
    });
    sala.on("t:menu", () => { if (actual) aviso(`${sala.rival ? sala.rival.nombre : "Tu rival"} ha vuelto al menú`); irMenu(); });
    sala.on("t:g", (d) => { if (actual && d.p === actual.partida && actual.ctx._fn) actual.ctx._fn(d.d); });

    // Si había una partida a medias, se monta antes de conectar para no perder mensajes
    const guardada = LS.get("jm_partida_" + codigo, null);
    if (guardada && JUEGOS.find((j) => j.id === guardada.juego)) montar(guardada, false, true);

    try { await sala.conectar(); } catch (e) {
      pintar("error", `<div class="crece"></div><div class="tarjeta col centro"><h2>No hay conexión 😕</h2><p>Mira que tengas internet y vuelve a probar.</p>
        <button class="btn grande mostaza" id="b-otra">Reintentar</button><button class="btn plano" id="b-ini">Volver al inicio</button></div><div class="crece"></div>`,
        (el) => { el.querySelector("#b-otra").onclick = () => entrar(codigo, anfitrion); el.querySelector("#b-ini").onclick = () => { sala.cerrar(); sala = null; pantallaInicio(); }; });
      return;
    }
    if (actual) return;
    if (sala.rival) irMenu(); else pantallaEspera(codigo);
  }

  function entrarSolo() {
    if (sala) sala.cerrar();
    LS.del("jm_sala"); ponSala(null);
    LS.del("jm_partida_SOLO");
    sala = {
      codigo: "SOLO", yo: yo(), solo: true, conectado: true, rivalPresente: true,
      rival: { id: "bot", nombre: "Máquina", color: "#8d82a6" },
      on() { return () => {}; }, off() {}, enviar() {}, cerrar() {}, olvidar() {},
    };
    despierto();
    irMenu();
  }

  function pantallaEspera(codigo) {
    const url = location.origin + location.pathname + "?sala=" + codigo;
    pintar("espera", `${barra()}
      <div class="crece"></div>
      <div class="tarjeta centro">
        <h2>Tu sala</h2>
        <div class="codigo-grande" aria-label="Código ${esc(codigo.split("").join(" "))}">${codigo.split("").map((l) => `<span>${l}</span>`).join("")}</div>
        <p>Dile a la otra persona que abra la web y escriba este código, o mándale el enlace.</p>
        <div class="col" style="margin-top:14px">
          <button class="btn menta" id="b-comp">📲 Mandar enlace</button>
        </div>
      </div>
      <p class="centro lema" style="margin-top:20px"><span class="espera">⏳</span> Esperando a tu rival…</p>
      <div class="crece"></div>`,
      (el) => {
        el.querySelector("#b-comp").onclick = async () => {
          const txt = "¿Echamos una partida? Entra aquí: " + url;
          if (navigator.share) { try { await navigator.share({ title: "Mano a mano", text: "¿Echamos una partida?", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
          try { await navigator.clipboard.writeText(txt); aviso("Enlace copiado"); } catch (e) { location.href = "https://wa.me/?text=" + encodeURIComponent(txt); }
        };
      });
  }

  function irMenu() {
    ayudaDe = null;
    if (actual) { try { actual.desmontar && actual.desmontar(); } catch (e) {} actual = null; }
    if (sala) LS.del("jm_partida_" + sala.codigo);
    if (sala && !sala.rival) return pantallaEspera(sala.codigo);
    pintar("menu", `${barra()}
      <h2 class="titulo-menu">¿A qué jugamos?</h2>
      <div class="juegos">
        ${JUEGOS.filter((j) => !sala.solo || j.solo).map((j) => `<button class="juego" style="background:${j.color}" data-j="${j.id}"><span class="ico">${j.icono}</span><b>${esc(j.nombre)}</b><small>${esc(j.desc)}</small></button>`).join("")}
      </div>
      ${sala.solo && JUEGOS.some((j) => !j.solo) ? `<div class="sub-menu">Para jugar con alguien</div><div class="juegos">${JUEGOS.filter((j) => !j.solo).map((j) => `<div class="juego pronto"><span class="sello">CON ALGUIEN</span><span class="ico">${j.icono}</span><b>${esc(j.nombre)}</b></div>`).join("")}</div>` : ""}
      ${sala.solo ? "" : `<p class="centro lema" style="font-size:.9rem;margin-top:12px">Lo que elijas empieza también en el móvil de ${esc(sala.rival.nombre)}.</p>`}
      <div class="sub-menu">Muy pronto</div>
      <div class="juegos">
        ${PRONTO.map(([i, n]) => `<div class="juego pronto"><span class="sello">PRONTO</span><span class="ico">${i}</span><b>${esc(n)}</b></div>`).join("")}
      </div>`,
      (el) => el.querySelectorAll("[data-j]").forEach((b) => (b.onclick = () => elegir(b.dataset.j))));
  }

  async function elegir(id, opcionesPrevias) {
    const j = JUEGOS.find((x) => x.id === id);
    if (!j) return;
    let op = opcionesPrevias;
    if (!op && ((j.opciones && j.opciones.length) || (j.reglas && j.reglas.length))) {
      op = await pedirOpciones(j);
      if (!op) return;
    }
    const partida = Math.random().toString(36).slice(2, 9);
    const jugadores = [sala.yo.id, sala.rival.id];
    const config = j.preparar ? j.preparar(op || {}, { yo: sala.yo, rival: sala.rival, jugadores }) : {};
    const d = { juego: id, partida, previa: ultimaPartida, config, opciones: op || {}, empieza: jugadores[Math.random() < 0.5 ? 0 : 1] };
    sala.enviar("empezar", d);
    montar(d, true);
  }

  function pedirOpciones(j) {
    return new Promise((res) => {
      const sel = {};
      const ops = j.opciones || [];
      ops.forEach((o) => (sel[o.id] = LS.get("jm_op_" + j.id + "_" + o.id, o.valores[0][0])));
      if (j.reglas) LS.set("jm_reglas_" + j.id, 1);
      pintar("opciones", `${barra()}
        <h2 class="titulo-menu">${j.icono} ${esc(j.nombre)}</h2>
        ${j.reglas ? `<div class="tarjeta" style="margin-bottom:12px"><h3>📖 Cómo se juega</h3>${reglasHTML(j)}</div>` : ""}
        <div class="col">${ops.map((o) => `<div class="tarjeta"><h3>${esc(o.nombre)}</h3><div class="chips" data-o="${o.id}">${o.valores
          .map(([v, t]) => `<button class="chip" data-v="${esc(v)}" aria-pressed="${String(sel[o.id]) === String(v)}">${esc(t)}</button>`).join("")}</div></div>`).join("")}</div>
        <div class="crece"></div>
        <div class="col" style="margin-top:18px"><button class="btn grande tomate" id="b-ya">¡A jugar!</button><button class="btn plano blanco-txt" id="b-no">Volver</button></div>`,
        (el) => {
          el.querySelectorAll(".chips").forEach((g) => g.querySelectorAll(".chip").forEach((c) => (c.onclick = () => {
            const o = ops.find((x) => x.id === g.dataset.o);
            const val = o.valores.find(([v]) => String(v) === c.dataset.v)[0];
            sel[o.id] = val; LS.set("jm_op_" + j.id + "_" + o.id, val);
            g.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === c));
          })));
          el.querySelector("#b-ya").onclick = () => res(sel);
          el.querySelector("#b-no").onclick = () => { res(null); irMenu(); };
        });
    });
  }

  /** Monta un juego. d = {juego, partida, config, opciones, empieza, estado?} */
  function montar(d, yoElegi, reanudando) {
    const j = JUEGOS.find((x) => x.id === d.juego);
    if (!j) { aviso("Tu rival ha elegido un juego que este móvil aún no tiene. Recarga la página."); return; }
    if (actual) { try { actual.desmontar && actual.desmontar(); } catch (e) {} }
    const clave = "jm_partida_" + sala.codigo;
    const reg = { juego: d.juego, partida: d.partida, config: d.config, opciones: d.opciones, empieza: d.empieza, estado: reanudando ? d.estado : null };
    LS.set(clave, reg);
    ayudaDe = j;
    pintar("juego", `${barra()}<section id="juego" class="crece col"></section>`);
    const ctx = {
      el: document.getElementById("juego"),
      yo: sala.yo, rival: sala.rival || { nombre: "Rival" },
      config: d.config, opciones: d.opciones || {},
      empiezoYo: d.empieza === sala.yo.id,
      solo: !!sala.solo,
      estado: reg.estado,
      enviar: (x) => {
        if (!sala.solo) return sala.enviar("g", { p: d.partida, d: x });
        // en solitario, lo que "envías" lo recibe un rival virtual del propio juego (si lo tiene)
        if (ctx._par) setTimeout(() => { if (actual && actual.ctx === ctx) { try { ctx._par.recibe(JSON.parse(JSON.stringify(x))); } catch (er) { console.error(er); } } }, 450);
      },
      /** Para el rival virtual: manda un mensaje al juego como si viniera del otro móvil */
      emite: (m) => { if (actual && actual.ctx === ctx && ctx._fn) ctx._fn(JSON.parse(JSON.stringify(m))); },
      alRecibir: (fn) => (ctx._fn = fn),
      guardar: (estado) => { reg.estado = estado; LS.set(clave, reg); },
      otraVez: () => elegir(d.juego, d.opciones),
      menu: () => { sala.enviar("menu", {}); irMenu(); },
      /** Suma una partida al marcador de esta sala: true = gano yo, false = gana el rival, null = solo leer */
      marcador: (ganoYo) => {
        const k = "jm_marc_" + sala.codigo + "_" + d.juego, m = LS.get(k, { yo: 0, el: 0 });
        if (ganoYo === true) m.yo++; else if (ganoYo === false) m.el++;
        LS.set(k, m); return m;
      },
      aviso, dialogo, confirmar, sonido: SONIDO, vibrar, esc, ficha,
    };
    ultimaPartida = d.partida;
    actual = { juego: d.juego, partida: d.partida, ctx, yoElegi: !!yoElegi, t0: Date.now() };
    if (sala.solo && j.par) ctx._par = j.par(ctx);
    try { actual.desmontar = j.iniciar(ctx); } catch (e) { console.error(e); aviso("Algo ha fallado al empezar el juego"); }
    if (!reanudando && !yoElegi) {
      SONIDO.turno(); vibrar(60);
      // la primera vez que le toca un juego, quien no lo eligió ve también cómo se juega
      if (j.reglas && !LS.get("jm_reglas_" + j.id, 0)) mostrarReglas(j);
    }
  }

  function salir() {
    if (actual) { try { actual.desmontar && actual.desmontar(); } catch (e) {} actual = null; }
    if (sala) { LS.del("jm_partida_" + sala.codigo); sala.olvidar(); sala.cerrar(); sala = null; }
    LS.del("jm_sala");
    ponSala(null);
    pantallaInicio();
  }

  /* ---------- arranque ---------- */
  function arrancar() {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
    const q = Conexion.limpiarCodigo(new URLSearchParams(location.search).get("sala"));
    const y = yo();
    if (q.length === 4 && y.nombre) {
      const prev = LS.get("jm_sala", null);
      entrar(q, prev && prev.codigo === q ? prev.anfitrion : false);
    } else if (q.length === 4) {
      // Ha llegado por enlace pero aún no tiene nombre
      LS.set("jm_sala", { codigo: q, anfitrion: false });
      pantallaInicio();
      const b = document.getElementById("b-volver");
      if (b) { b.className = "btn grande mostaza"; b.textContent = "Entrar en la sala " + q; document.getElementById("b-crear").className = "btn grande"; }
    } else pantallaInicio();
  }

  window.App = {
    registrar: (j) => JUEGOS.push(j),
    arrancar,
    util: {
      css: (id, txt) => { if (document.getElementById("css-" + id)) return; const st = document.createElement("style"); st.id = "css-" + id; st.textContent = txt; document.head.appendChild(st); },
      esc, LS, aviso, dialogo, confirmar, SONIDO, vibrar },
  };
})();
