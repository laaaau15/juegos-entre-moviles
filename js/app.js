/* ============================================================
   app.js — pantallas comunes: nombre, crear/unirse a sala,
   menú de juegos y arranque de cada juego.
   Los juegos se registran con App.registrar({...}).
   ============================================================ */
(function () {
  "use strict";
  const $app = () => document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const COLORES = ["#b5532f", "#d4a23a", "#2f6b46", "#2f4f7f", "#6e3b5e", "#c98b8f"];
  const NOMBRES_COLOR = ["Terracota", "Mostaza", "Verde bosque", "Azul tinta", "Ciruela", "Rosa antiguo"];
  const COLORES_VIEJOS = ["#ff5a3c", "#ffc53d", "#2ec4a0", "#3d6bff", "#b38cff", "#ff8fb8"];
  const LS = {
    get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
    del: (k) => localStorage.removeItem(k),
  };

  const JUEGOS = [];
  const ICO = (j) => (window.Iconos && Iconos.juego(j.id, "ic")) || esc(j.icono);
  const UI = (n, c) => (window.Iconos ? Iconos.ui(n, c || "") : "");
  // color sólido de cada tarjeta del menú (todos con texto blanco legible, contraste ≥ 4,5)
  const COLORJ = { cuatro: "#2f6bff", cajas: "#1d70b8", reversi: "#0b7a5f", damas: "#d1480f", ajedrez: "#4338ca", hex: "#0b7f80", laberinto: "#b45309", flota: "#1e40af", oca: "#2b7a4b", parchis: "#c9302c", palillos: "#c2410c", gemas: "#7a4dff", diezmil: "#c9302c", mentiroso: "#be185d", colorines: "#a21caf", brisca: "#b45309", cinquillo: "#2b7a4b", quien: "#7c3aed", colores: "#c2410c", termometro: "#0f766e", espia: "#9d174d", coco: "#1e40af" };
  // Los que vendrán (se van activando a medida que se programan)
  const PRONTO = [
  ];

  let sala = null;   // Conexion.Sala
  let actual = null; // {juego, partida, ctx, desmontar}
  let pantalla = "";
  let ayudaDe = null; // juego en curso, para el botón ❓
  let ultimaPartida = null; // la última partida que ha visto este móvil (para resolver elecciones simultáneas)

  /* ---------- utilidades para los juegos ---------- */
  function aviso(txt, ms) {
    const a = document.getElementById("aviso");
    a.textContent = txt; a.hidden = false; a.setAttribute("aria-live", "polite");
    clearTimeout(aviso._t); aviso._t = setTimeout(() => (a.hidden = true), ms || 2600);
  }
  function dialogo(html, botones) {
    return new Promise((res) => {
      const v = document.createElement("div");
      v.className = "velo"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
      v.innerHTML = `<div class="tarjeta col">${html}<div class="fila envuelve" style="justify-content:flex-end">${botones
        .map((b, i) => `<button class="btn ${b.clase || ""}" data-i="${i}">${esc(b.txt)}</button>`).join("")}</div></div>`;
      v.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-i]");
        if (b) { v.remove(); res(botones[+b.dataset.i].valor); }
      });
      document.body.appendChild(v);
      const f = v.querySelector("button"); if (f) f.focus();
    });
  }
  const confirmar = (txt, si = "Sí", no = "No") => dialogo(`<h3>${esc(txt)}</h3>`, [{ txt: no, valor: false }, { txt: si, valor: true, clase: "tomate" }]);

  const SONIDO = (() => {
    let ctx = null;
    const mudo = () => LS.get("jm_mudo", 0) === 1;
    const tono = (f, d, tipo = "triangle", vol = 0.18, cuando = 0, f2) => {
      if (mudo()) return;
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
      if (mudo()) return;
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
  const vibrar = (p) => { if (LS.get("jm_mudo", 0) === 1) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  function despierto() { try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") despierto(); });

  /* ---------- identidad ---------- */
  function yo() {
    let y = LS.get("jm_yo", null);
    if (!y) { y = { id: Math.random().toString(36).slice(2, 10), nombre: "", color: COLORES[Math.floor(Math.random() * COLORES.length)] }; LS.set("jm_yo", y); }
    const v = COLORES_VIEJOS.indexOf(y.color);
    if (v >= 0) { y.color = COLORES[v]; LS.set("jm_yo", y); }
    return y;
  }
  const inicial = (n) => (String(n || "?").trim()[0] || "?").toUpperCase();
  const oscuro = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ""); if (!m) return false; const n = parseInt(m[1], 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
  const ficha = (p) => { const c = p && p.color || "#ccc"; return `<span class="ficha" style="background:${esc(c)}${oscuro(c) ? ";color:#fff" : ""}">${esc(inicial(p && p.nombre))}</span>`; };

  /* ---------- barra superior ---------- */
  function barra() {
    const r = sala && sala.rival, pres = sala && sala.rivalPresente;
    const y = yo();
    return `<div class="barra">
      <span class="sala" title="Código de la sala">${sala && sala.solo ? "SOLO" : esc(sala ? sala.codigo : "")}</span>
      <span class="vs">${ficha(y)}<b>${esc(y.nombre)}</b>${sala && sala.rivales && sala.rivales.length > 1
        ? sala.rivales.map((o) => `<span class="ficha-p ${sala.presente(o.id) ? "" : "ausente"}" title="${esc(o.nombre)}">${ficha(o)}</span>`).join("")
        : sala && sala.solo && ayudaDe && ayudaDe.sinRival ? "" : `<span>vs</span>${r ? ficha(r) + `<b>${esc(r.nombre)}</b>` : "<b>…</b>"}`}
        ${sala && sala.solo ? "" : `<span class="punto ${r ? (pres ? "si" : "no") : ""}" title="${pres ? "Conectado" : "Sin conexión"}"></span>`}</span>
      ${ayudaDe ? `<button class="btn mini" id="b-ayuda" aria-label="Cómo se juega">${UI("ayuda")}</button>` : ""}
      <button class="btn mini" id="b-menu" aria-label="Opciones">${UI("menu")}</button></div>`;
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
    const demo = window.Demo && Demo.hay(j.id);
    return dialogo(`<h3 class="t-ico">${ICO(j)} Cómo se juega a ${esc(j.nombre)}</h3>${reglasHTML(j)}`, [...(demo ? [{ txt: "Ver cómo se juega", valor: 2, clase: "menta" }] : []), { txt: "¡Entendido!", valor: 1, clase: "tomate" }])
      .then((v) => (v === 2 ? verDemo(j) : v));
  }
  function aplicarGrande() { document.documentElement.classList.toggle("grande", !!LS.get("jm_grande", 0)); }
  aplicarGrande();
  /** mini vídeo animado del juego (js/demo.js) */
  function verDemo(j) { return window.Demo && Demo.hay(j.id) ? Demo.ver(j.id, j.nombre, ICO(j)) : Promise.resolve(); }
  const botonDemo = (j) => (window.Demo && Demo.hay(j.id) ? `<button class="btn menta btn-demo" id="b-demo">${Demo.icono} Ver cómo se juega</button>` : "");
  function enlazarBarra() {
    const ay = document.getElementById("b-ayuda");
    if (ay && ayudaDe) ay.onclick = () => mostrarReglas(ayudaDe);
    const b = document.getElementById("b-menu");
    if (!b) return;
    b.onclick = async () => {
      const ops = [{ txt: "Seguir", valor: 0 }, { txt: LS.get("jm_mudo", 0) ? "Activar sonido" : "Silenciar sonido", valor: 3 }];
      if (actual) ops.unshift({ txt: "Volver al menú", valor: 1, clase: "mostaza" });
      if (actual && App.rendirse) ops.unshift({ txt: "Rendirse", valor: 4 });
      ops.push({ txt: LS.get("jm_grande", 0) ? "Letra normal" : "Letra y piezas grandes", valor: 5 });
      ops.unshift({ txt: sala.solo ? "Salir" : "Salir de la sala", valor: 2, clase: "tomate" });
      const v = await dialogo(sala.solo ? `<h3>Jugando solo</h3><p class="peq">Para jugar con otras personas, sal y crea una sala.</p>` : `<h3>Sala ${esc(sala.codigo)}</h3><p class="peq">Para jugar con otra persona, sal de la sala y crea una nueva.</p>`, ops);
      if (v === 1) { if (await confirmar(sala.solo ? "¿Dejar la partida y volver al menú?" : "¿Dejar la partida y volver al menú? Tu rival también vuelve.")) { sala.enviar("menu", {}); irMenu(); } }
      if (v === 2) { if (await confirmar(sala.solo ? "¿Salir?" : "¿Salir de la sala?")) salir(); }
      if (v === 4 && App.rendirse) App.rendirse();
      if (v === 5) { const g = LS.get("jm_grande", 0) ? 0 : 1; LS.set("jm_grande", g); aplicarGrande(); aviso(g ? "Letra y piezas grandes" : "Letra normal"); if (actual && actual.refrescar) { try { actual.refrescar(); } catch (e) {} } }
      if (v === 3) { const m = LS.get("jm_mudo", 0) ? 0 : 1; LS.set("jm_mudo", m); aviso(m ? "Sonido y vibración desactivados" : "Sonido activado"); }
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
    if (!$app().querySelector("h1")) $app().insertAdjacentHTML("afterbegin", `<h1 class="sr">Mano a mano</h1>`);
    window.scrollTo(0, 0);
    enlazarBarra();
    if (enlazar) enlazar($app());
  }

  function pantallaInicio() {
    const y = yo();
    const prev = LS.get("jm_sala", null);
    pintar("inicio", `
      <div class="portada">
        <div class="centro cabecera">
          <h1 class="logo-cartel"><span class="sr">Mano a mano</span>${window.Iconos ? Iconos.logo() : ""}</h1>
          <p class="lema">Juegos para jugar solo o con tus amigos, cada uno con su móvil.</p>
        </div>
        <div class="tarjeta col perfil">
          <label for="nom" class="t-nom">¿Cómo te llamas?</label>
          <input id="nom" class="campo" maxlength="14" autocomplete="nickname" value="${esc(y.nombre)}" placeholder="Tu nombre">
          <div class="colores" role="group" aria-label="Tu color">${COLORES.map((c, i) => `<button type="button" style="--c:${c}" data-c="${c}" aria-pressed="${c === y.color}" aria-label="${NOMBRES_COLOR[i]}"></button>`).join("")}</div>
          <hr class="filete">
          <button class="btn grande tomate" id="b-crear">${UI("mas")} Crear sala</button>
          <div class="o"><span>o entra con el código</span></div>
          <div class="entra"><input id="cod" class="campo codigo" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="ABCD" aria-label="Código de la sala"><button class="btn mostaza" id="b-ir">Entrar</button></div>
        </div>
        <div class="col pie-portada">
          <button class="btn grande menta" id="b-solo">${UI("bot")} Jugar yo solo</button>
          ${prev ? `<button class="btn plano blanco-txt" id="b-volver">Volver a la sala ${esc(prev.codigo)}</button>` : ""}
          <p class="centro nota">Uno crea la sala y los demás escriben el código. Sin registros.</p>
          <button class="btn plano blanco-txt instalar" id="b-instalar" ${Instalar.posible() ? "" : "hidden"}>${UI("instalar")} Instalar como app</button>
        </div>
      </div>`,
      (el) => {
        const nom = el.querySelector("#nom");
        const guardarNombre = () => { const y = yo(); y.nombre = nom.value.trim().slice(0, 14); LS.set("jm_yo", y); return y.nombre; };
        el.querySelectorAll(".colores button").forEach((b) => (b.onclick = () => {
          const y = yo(); y.color = b.dataset.c; LS.set("jm_yo", y);
          el.querySelectorAll(".colores button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        }));
        const pedirNombre = () => { if (guardarNombre()) return true; nom.classList.add("sacude"); setTimeout(() => nom.classList.remove("sacude"), 400); nom.focus(); aviso("Pon tu nombre primero"); return false; };
        el.querySelector("#b-crear").onclick = () => { if (pedirNombre()) entrar(Conexion.codigoNuevo(), true); };
        el.querySelector("#b-instalar").onclick = () => Instalar.instalar();
        el.querySelector("#b-solo").onclick = () => { if (pedirNombre()) entrarSolo(); };
        const cod = el.querySelector("#cod");
        const ir = () => { const k = Conexion.limpiarCodigo(cod.value); if (k.length !== 4) { cod.classList.add("sacude"); setTimeout(() => cod.classList.remove("sacude"), 400); cod.focus(); return; } if (pedirNombre()) entrar(k, false); };
        cod.oninput = () => { cod.value = Conexion.limpiarCodigo(cod.value); if (cod.value.length === 4 && nom.value.trim()) ir(); };
        el.querySelector("#b-ir").onclick = ir;
        const v = el.querySelector("#b-volver");
        if (v) v.onclick = () => { if (pedirNombre()) entrar(prev.codigo, prev.anfitrion); };
      });
  }

  function pantallaCodigo() {
    pintar("codigo", `
      <button class="btn plano blanco-txt" id="b-atras" style="align-self:flex-start">${UI("atras", "ic-s")} Atrás</button>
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
    pintar("conectando", `<div class="crece"></div><div class="centro"><h2><span class="espera">${UI("reloj")}</span> Conectando…</h2></div><div class="crece"></div>`);
    despierto();
    sala = new Conexion.Sala(codigo, yo());
    sala.on("rival", (o, pres) => {
      refrescarBarra();
      if (pantalla === "espera" && sala.rivalPresente) { SONIDO.bien(); vibrar(80); irMenu(); }
      else if (pantalla === "menu") { if (pres && o) aviso(`${o.nombre} se ha unido`); irMenu(); }
    });
    sala.on("conexion", refrescarBarra);
    sala.on("llena", () => { aviso("Esa sala ya tiene cuatro jugadores", 4000); salir(); });
    sala.on("t:empezar", (d) => {
      // Si los dos eligen a la vez, gana la partida con el identificador menor (los dos móviles deciden lo mismo)
      if (actual && actual.yoElegi && d.previa !== actual.partida && Date.now() - actual.t0 < 6000 && actual.partida < d.partida) return;
      montar(d, false);
    });
    sala.on("t:menu", (d, de) => { if (actual) { const o = sala.otros[de]; aviso(`${o ? o.nombre : "Alguien"} ha vuelto al menú`); } irMenu(); });
    sala.on("t:g", (d, de) => { if (actual && d.p === actual.partida && actual.ctx._fn) actual.ctx._fn(d.d, de); });

    // Si había una partida a medias, se monta antes de conectar para no perder mensajes
    const guardada = LS.get("jm_partida_" + codigo, null);
    if (guardada && JUEGOS.find((j) => j.id === guardada.juego)) montar(guardada, false, true);

    try { await sala.conectar(); } catch (e) {
      pintar("error", `<div class="crece"></div><div class="tarjeta col centro"><h2>No hay conexión</h2><p>Mira que tengas internet y vuelve a probar.</p>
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
      get rivales() { return [this.rival]; }, otros: {}, presente: () => true,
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
        <p>Dile a quien quiera jugar (hasta 4 en total) que abra la web y escriba este código, o mándale el enlace.</p>
        <div class="col" style="margin-top:14px">
          <button class="btn menta" id="b-comp">${UI("compartir")} Mandar enlace</button>
        </div>
      </div>
      <p class="centro lema" style="margin-top:20px"><span class="espera">${UI("reloj")}</span> Esperando a que entre alguien…</p>
      <div class="crece"></div>`,
      (el) => {
        el.querySelector("#b-comp").onclick = async () => {
          const txt = "¿Echamos una partida? Entra aquí: " + url;
          if (navigator.share) { try { await navigator.share({ title: "Mano a mano", text: "¿Echamos una partida?", url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
          try { await navigator.clipboard.writeText(txt); aviso("Enlace copiado"); } catch (e) { location.href = "https://wa.me/?text=" + encodeURIComponent(txt); }
        };
      });
  }

  let filtroMenu = LS.get("jm_filtro_menu", "todos");
  function irMenu() {
    App.rendirse = null;
    ayudaDe = null;
    if (actual) { try { actual.desmontar && actual.desmontar(); } catch (e) {} actual = null; }
    if (sala) LS.del("jm_partida_" + sala.codigo);
    if (sala && !sala.rival) return pantallaEspera(sala.codigo);
    const presentes = sala.solo ? [] : sala.rivales.filter((o) => sala.presente(o.id));
    const nj = 1 + (sala.solo ? 1 : presentes.length);
    const cabe = (j) => { const [a, b] = j.jugadores || [2, 2]; return sala.solo ? !!j.solo : nj >= a && nj <= b; };
    const rango = (j) => { const [a, b] = j.jugadores || [2, 2]; return a === b ? `Para ${a}` : `De ${a} a ${b}`; };
    const CATS = {
      tablero: [UI("tablero", "ic-s"), "Tablero", ["cuatro", "cajas", "reversi", "damas", "ajedrez", "hex", "laberinto", "flota", "parchis", "palillos", "gemas"], "Tablero"],
      cartas: [UI("cartas", "ic-s"), "Cartas y dados", ["diezmil", "mentiroso", "colorines", "brisca", "cinquillo", "escoba", "klondike", "spider"], "Cartas"],
      puzles: [UI("puzle", "ic-s"), "Puzles", ["mosaico", "pagoda", "zorros"], "Puzles"],
      palabras: [UI("letras", "ic-s"), "Palabras", ["palabreo", "clave", "palabrilla"], "Palabras"],
      accion: [UI("mano", "ic-s"), "Minijuegos de acción", ["chapas"], "Acción"],
      fiesta: [UI("fiesta", "ic-s"), "Fiesta y adivinanzas", ["quien", "colores", "termometro", "espia", "coco"], "Fiesta"],
    };
    const catDe = (j) => Object.keys(CATS).find((k) => CATS[k][2].includes(j.id)) || "fiesta";
    const tile = (j) => `<button class="juego" data-j="${j.id}"><span class="ico">${ICO(j)}</span><b>${esc(j.nombre)}</b><small>${esc(j.desc)}</small><span class="ins">${sala.solo ? (j.sinRival ? UI("users", "ic-s") + " 1 jugador" : UI("bot", "ic-s") + " solo") : UI("users", "ic-s") + " " + (rango(j).replace("Para ", "").replace("De ", "").replace(" a ", "–"))}${j.solo && !sala.solo ? " · " + UI("bot", "ic-s") : ""}</span></button>`;
    const bloques = Object.keys(CATS).map((k) => { const l = JUEGOS.filter(cabe).filter((j) => catDe(j) === k); return l.length ? `<section class="cat-menu" data-cat="${k}"><div class="sub-menu">${CATS[k][0]} ${CATS[k][1]}</div><div class="juegos">${l.map(tile).join("")}</div></section>` : ""; }).join("");
    // píldoras de filtro: solo las categorías que tienen algún juego en el catálogo
    const conJuegos = Object.keys(CATS).filter((k) => JUEGOS.some((j) => catDe(j) === k));
    if (filtroMenu !== "todos" && !conJuegos.includes(filtroMenu)) filtroMenu = "todos";
    const pildora = (k, ico, txt) => `<button class="pildora" type="button" data-f="${k}" aria-pressed="${filtroMenu === k}">${ico}${esc(txt)}</button>`;
    const pildoras = `<nav class="filtros" aria-label="Filtrar juegos por tipo">${pildora("todos", "", "Todos")}${conJuegos.map((k) => pildora(k, CATS[k][0], CATS[k][3])).join("")}</nav>`;
    pintar("menu", `${barra()}
      <h2 class="titulo-menu">¿A qué jugamos?</h2>
      ${pildoras}
      ${sala.solo ? "" : `<button class="btn grande azul sorpresa" id="b-azar">${UI("dados", "ic-s")} ¡Sorpréndenos!</button>`}
      ${bloques}
      ${JUEGOS.some((j) => !cabe(j)) ? `<section class="cat-menu" data-cat="otros"><div class="sub-menu">${sala.solo ? "Para jugar con alguien" : `Ahora sois ${nj}: estos piden otro número`}</div><div class="juegos">${JUEGOS.filter((j) => !cabe(j)).map((j) => `<div class="juego pronto" data-cat="${catDe(j)}"><span class="sello">${sala.solo ? "CON ALGUIEN" : rango(j).toUpperCase()}</span><span class="ico">${ICO(j)}</span><b>${esc(j.nombre)}</b></div>`).join("")}</div></section>` : ""}
      <p class="centro lema nada-filtro" hidden>Ahora mismo no hay juegos de este tipo para ${sala.solo ? "jugar solo" : `${nj} jugadores`}.</p>
      ${sala.solo ? "" : `<p class="centro lema" style="font-size:.9rem;margin-top:12px">Lo que elijas empieza también en ${presentes.length > 1 ? "los otros móviles" : "el móvil de " + esc(sala.rival.nombre)}.</p>`}
      ${PRONTO.length ? `<section class="cat-menu" data-cat="pronto"><div class="sub-menu">Muy pronto</div><div class="juegos">${PRONTO.map(([i, n]) => `<div class="juego pronto"><span class="sello">PRONTO</span><span class="ico">${UI("reloj")}</span><b>${esc(n)}</b></div>`).join("")}</div></section>` : ""}`,
      (el) => {
        el.querySelectorAll("[data-j]").forEach((b) => (b.onclick = () => elegir(b.dataset.j)));
        const filtrar = () => {
          const f = filtroMenu, todos = f === "todos";
          el.querySelectorAll(".pildora").forEach((p) => p.setAttribute("aria-pressed", p.dataset.f === f));
          let visibles = 0;
          el.querySelectorAll(".cat-menu").forEach((sec) => {
            const c = sec.dataset.cat;
            if (c === "otros") {
              let n = 0;
              sec.querySelectorAll(".juego[data-cat]").forEach((t) => { const v = todos || t.dataset.cat === f; t.hidden = !v; if (v) n++; });
              sec.hidden = !n;
            } else sec.hidden = !(todos || c === f);
            if (!sec.hidden && c !== "otros" && c !== "pronto") visibles++;
          });
          el.querySelector(".nada-filtro").hidden = todos || visibles > 0;
        };
        el.querySelectorAll(".pildora").forEach((p) => (p.onclick = () => {
          filtroMenu = p.dataset.f; LS.set("jm_filtro_menu", filtroMenu); filtrar();
          p.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        }));
        filtrar();
        const act = el.querySelector('.pildora[aria-pressed="true"]');
        if (act && act.dataset.f !== "todos") { const nav = act.parentElement; nav.scrollLeft = act.offsetLeft - (nav.clientWidth - act.offsetWidth) / 2; }
        const z = el.querySelector("#b-azar");
        if (z) z.onclick = () => { const l = JUEGOS.filter(cabe); if (l.length) elegir(l[Math.floor(Math.random() * l.length)].id); };
      });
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
    const otros = sala.solo ? [sala.rival] : sala.rivales.filter((o) => sala.presente(o.id));
    const lista = [sala.yo, ...otros];
    const jugadores = lista.map((p) => p.id);
    const config = j.preparar ? j.preparar(op || {}, { yo: sala.yo, rival: sala.rival, jugadores, n: lista.length }) : {};
    const d = { juego: id, partida, previa: ultimaPartida, config, opciones: op || {}, jugadores, info: lista, empieza: jugadores[Math.floor(Math.random() * jugadores.length)] };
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
        <h2 class="titulo-menu t-ico">${ICO(j)} ${esc(j.nombre)}</h2>
        ${j.reglas ? `<div class="tarjeta" style="margin-bottom:12px"><h3 class="t-ico">${UI("libro")} Cómo se juega</h3>${botonDemo(j) ? `<div class="fila" style="margin:4px 0 12px">${botonDemo(j)}</div>` : ""}${reglasHTML(j)}</div>` : ""}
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
          const bd = el.querySelector("#b-demo"); if (bd) bd.onclick = () => verDemo(j);
          el.querySelector("#b-ya").onclick = () => res(sel);
          el.querySelector("#b-no").onclick = () => { res(null); irMenu(); };
        });
    });
  }

  /** Monta un juego. d = {juego, partida, config, opciones, empieza, estado?} */
  function montar(d, yoElegi, reanudando) {
    const j = JUEGOS.find((x) => x.id === d.juego);
    if (d.jugadores && !d.jugadores.includes(sala.yo.id)) return; // esta partida no cuenta conmigo
    if (!j) { aviso("Tu rival ha elegido un juego que este móvil aún no tiene. Recarga la página."); return; }
    if (actual) { try { actual.desmontar && actual.desmontar(); } catch (e) {} }
    const clave = "jm_partida_" + sala.codigo;
    const reg = { juego: d.juego, partida: d.partida, config: d.config, opciones: d.opciones, empieza: d.empieza, jugadores: d.jugadores, info: d.info, estado: reanudando ? d.estado : null };
    LS.set(clave, reg);
    ayudaDe = j;
    pintar("juego", `${barra()}<section id="juego" class="crece col"></section>`);
    const ctx = {
      el: document.getElementById("juego"),
      yo: sala.yo, rival: (d.info && d.info.find((p) => p.id !== sala.yo.id)) || sala.rival || { nombre: "Rival" },
      // todos los jugadores en el mismo orden en todos los móviles
      jugadores: (d.info || [sala.yo, sala.rival]).map((p) => (p.id === sala.yo.id ? sala.yo : p)),
      yoIdx: Math.max(0, (d.jugadores || [sala.yo.id]).indexOf(sala.yo.id)),
      empiezaIdx: Math.max(0, (d.jugadores || [d.empieza]).indexOf(d.empieza)),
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
      /** Marcador para varios jugadores: suma una victoria a cada id de la lista; devuelve {id: victorias} */
      marcadorN: (ganadores) => {
        const k = "jm_marcn_" + sala.codigo + "_" + d.juego, m = LS.get(k, {});
        (ganadores || []).forEach((i) => (m[i] = (m[i] || 0) + 1));
        LS.set(k, m); return m;
      },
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

  /* ---------- instalar como app ---------- */
  const Instalar = (() => {
    let ev = null;
    const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    const movil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const posible = () => !standalone() && (!!ev || (ios && movil));
    async function instalar() {
      if (ev) {
        ev.prompt();
        try { const r = await ev.userChoice; if (r.outcome === "accepted") aviso("¡Instalada! Búscala en tu pantalla de inicio", 3500); } catch (e) {}
        ev = null; quitaBanner(); refrescaBotones();
      } else if (ios) {
        dialogo(`<h3 class="t-ico">${UI("instalar")} Instalar en el iPhone</h3><p>Toca el botón <b>Compartir</b> (el cuadrado con la flecha) y luego <b>«Añadir a pantalla de inicio»</b>.</p>`, [{ txt: "Entendido", valor: 1, clase: "tomate" }]);
      }
    }
    function quitaBanner() { const b = document.getElementById("pwab"); if (b) b.remove(); }
    function refrescaBotones() { const b = document.getElementById("b-instalar"); if (b) b.hidden = !posible(); }
    function banner() {
      if (!posible() || document.getElementById("pwab") || !movil) return;
      if ((LS.get("jm_pwa_no", 0) || 0) >= 2) return;
      const b = document.createElement("div");
      b.id = "pwab";
      b.innerHTML = `<span>${UI("instalar", "ic-s")} ${ev ? "Instala Mano a mano en tu móvil y juega con un toque" : "Para instalarla: toca Compartir y «Añadir a pantalla de inicio»"}</span>${ev ? `<button type="button" class="si">Instalar</button>` : ""}<button type="button" class="no" aria-label="Cerrar">✕</button>`;
      document.body.appendChild(b);
      b.querySelector(".no").onclick = () => { LS.set("jm_pwa_no", (LS.get("jm_pwa_no", 0) || 0) + 1); b.remove(); };
      const si = b.querySelector(".si"); if (si) si.onclick = instalar;
    }
    addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ev = e; refrescaBotones(); setTimeout(banner, 2500); });
    addEventListener("appinstalled", () => { ev = null; quitaBanner(); refrescaBotones(); });
    if (ios) setTimeout(banner, 3500);
    return { instalar, posible, refrescaBotones };
  })();

  /* ---------- versión nueva ----------
     Una app instalada (o una pestaña dejada abierta) no se recarga sola, y por eso se seguía viendo la web
     vieja tras publicar cambios. Al volver a la app, y cada 10 min, se mira index.html sin caché: si el
     número ?v= es otro, sale un botón «Actualizar» (no se recarga solo para no cortar una partida). */
  function avisoVersion() {
    const mia = (document.querySelector('link[href*="estilo.css?v="]') || {}).href;
    const num = (t) => { const m = /estilo\.css\?v=(\d+)/.exec(t || ""); return m ? m[1] : null; };
    const actual = num(mia);
    if (!actual) return;
    let avisado = false;
    async function mira() {
      if (avisado || !navigator.onLine) return;
      try {
        const r = await fetch("index.html?_=" + Date.now(), { cache: "no-store" });
        const nueva = num(await r.text());
        if (!nueva || nueva === actual) return;
        avisado = true;
        const b = document.createElement("button");
        b.className = "btn tomate";
        b.setAttribute("role", "status");
        b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:60;min-height:44px;padding:8px 18px;margin:0";
        b.textContent = "Hay una versión nueva · Actualizar";
        b.onclick = async () => {
          try { const rg = await navigator.serviceWorker.getRegistration(); if (rg) await rg.update(); const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); } catch (e) {}
          location.reload();
        };
        document.body.appendChild(b);
      } catch (e) {}
    }
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") mira(); });
    setInterval(mira, 600000);
    setTimeout(mira, 4000);
  }

  /* ---------- arranque ---------- */
  function arrancar() {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
    avisoVersion();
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
