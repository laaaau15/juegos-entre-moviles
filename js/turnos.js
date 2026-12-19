/* ============================================================
   turnos.js — base común para juegos de tablero por turnos
   (4 en raya, reversi, damas, puntos y cajas…).
   Los dos móviles aplican las mismas jugadas en el mismo orden,
   así que los dos tienen siempre el mismo tablero.

   App.turnos(ctx, {
     inicial()              -> estado nuevo (debe tener turno: 0)
     aplicar(e, mov, quien) -> aplica la jugada y pone e.turno al que le toca
     pintar(el, e, api)     -> dibuja el tablero; api = {yo, miTurno, jugar(mov), nombre(i), aviso}
     fin(e)                 -> null o {ganador: 0|1|-1 (empate), texto}
     fichas: ["🔴","🟡"]    -> cómo se ve cada jugador (0 = el que empieza)
     puntos(e)              -> opcional, [p0, p1] para el marcador de la partida
     marcadorFino: true     -> opcional, marcador en una sola barra delgada (deja sitio al tablero)
   })
   ============================================================ */
(function () {
  "use strict";
  App.util.css("turnos", `
.t-jug{display:flex;gap:8px;margin-bottom:10px}
.t-jug>div{flex:1;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.55);border-radius:16px;padding:6px 10px;font-weight:800;min-width:0;transition:background .2s,transform .2s}
.t-jug>div.activo{background:#fff;box-shadow:0 4px 0 rgba(42,29,21,.15);transform:translateY(-2px)}
.t-jug .f{font-size:1.4rem;line-height:1;flex:none;display:flex}
.t-jug .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;font-size:.95rem}
.t-jug .p{font-size:1.3rem}
.t-jug.fino{gap:0;margin-bottom:2px;background:var(--marfil,#faf6f0);border-radius:999px;padding:2px;box-shadow:inset 0 0 0 1.5px var(--marco,#d9c7ae),0 3px 0 var(--canto,#b89f82)}
.t-jug.fino>div{background:transparent;border-radius:999px;padding:2px 10px 2px 4px;gap:6px;min-height:26px;box-shadow:none;transform:none}
.t-jug.fino>div+div{position:relative}
.t-jug.fino>div+div::before{content:"";position:absolute;left:0;top:5px;bottom:5px;width:1.5px;background:var(--marco,#d9c7ae)}
.t-jug.fino>div.activo{background:color-mix(in srgb,var(--tapete,#2f6b46) 16%,#fff);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--tapete,#2f6b46) 55%,transparent)}
.t-jug.fino>div.activo::before{display:none}
.t-jug.fino>div.activo+div::before{display:none}
.t-jug.fino .f{font-size:.95rem}
.t-jug.fino .n{font-size:.85rem}
.t-jug.fino .p{font-size:1rem;font-family:var(--titulo,inherit)}
.t-zona{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-height:0}
.t-pie{display:flex;justify-content:center;margin-top:10px}
.t-pie .btn{background:rgba(255,255,255,.6);box-shadow:none;min-height:38px;font-size:.88rem;padding:6px 14px}
.t-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:30;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.t-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.t-fin .emoji-fin{font-size:2.6rem}
.t-fin h2{margin:.1em 0 .2em;font-size:1.5rem}
@keyframes subeFin{from{transform:translateY(100%)}}
`);

  App.turnos = function (ctx, cfg) {
    const esc = ctx.esc;
    // Los asientos se cuentan desde quien empieza (asiento 0), igual en todos los móviles
    const jug = ctx.jugadores && ctx.jugadores.length ? ctx.jugadores : [ctx.yo, ctx.rival];
    const NJ = jug.length, ini = ctx.empiezaIdx || 0;
    const yo = ((ctx.yoIdx || 0) - ini + NJ) % NJ;
    const asiento = (idx) => (idx - ini + NJ) % NJ;
    const nombres = [];
    const porAsiento = Array.from({ length: NJ }, (_, s) => jug[(s + ini) % NJ]);
    const nom = Array.from({ length: NJ }, (_, s) => (s === yo ? "Tú" : porAsiento[s].nombre || "Jugador"));
    nombres.length = 0; nom.forEach((x) => nombres.push(x));
    const nadie = NJ > 2;
    let S = ctx.estado || { e: cfg.inicial(), fin: null, n: 0 };
    const guardar = () => ctx.guardar(S);
    guardar();
    let vivo = true;

    function comprobarFin() {
      if (S.fin) return;
      const f = cfg.fin(S.e);
      if (!f) return;
      const gan = f.ganadores || (f.ganador === -1 ? [] : [f.ganador]);
      const gano = !gan.length || gan.length === NJ ? null : gan.includes(yo) ? (f.empate ? null : true) : false;
      S.fin = { ...f, gano, marcador: nadie ? ctx.marcadorN(gan.map((s) => porAsiento[s].id)) : ctx.marcador(gano) };
      guardar();
      setTimeout(() => { if (gano === true) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); } else if (gano === false) ctx.sonido.pierde(); }, 350);
    }

    // En solitario, la máquina juega por el otro (cfg.bot(e, quien) -> jugada)
    let tb = null;
    function pideBot() {
      if (!ctx.solo || !cfg.bot || !vivo || S.fin || S.e.turno === yo || tb) return;
      tb = setTimeout(() => {
        tb = null;
        if (!vivo || S.fin || S.e.turno === yo) return;
        let mov = null;
        try { mov = cfg.bot(JSON.parse(JSON.stringify(S.e)), 1 - yo); } catch (er) { console.error(er); }
        if (mov == null) { ctx.aviso("La máquina no sabe qué hacer: se rinde"); S.fin = { ganador: yo, texto: "La máquina se ha rendido.", gano: true, marcador: ctx.marcador(true) }; guardar(); pintar(); return; }
        aplicar(mov, 1 - yo);
      }, cfg.retardo || 800);
    }

    function aplicar(mov, quien) {
      if (S.fin) return;
      const antes = S.e.turno;
      cfg.aplicar(S.e, mov, quien);
      S.n++;
      guardar();
      comprobarFin();
      pintar();
      if (!S.fin && S.e.turno === yo && antes !== yo) { ctx.sonido.turno(); ctx.vibrar(40); }
      pideBot();
    }

    const api = {
      yo,
      get miTurno() { return !S.fin && S.e.turno === yo; },
      n: NJ,
      jugador: (i) => porAsiento[i],
      nombre: (i) => nombres[i],
      aviso: ctx.aviso,
      sonido: ctx.sonido,
      vibrar: ctx.vibrar,
      esc,
      jugar(mov) {
        if (S.fin) return;
        if (S.e.turno !== yo) { ctx.aviso("Espera tu turno"); return; }
        ctx.enviar({ t: "mov", mov, n: S.n });
        aplicar(mov, yo);
      },
      refrescar: () => pintar(),
    };

    function pintar() {
      if (!vivo) return;
      const pts = cfg.puntos ? cfg.puntos(S.e) : null;
      const fichas = cfg.fichas && cfg.fichas.length >= NJ ? cfg.fichas : nadie || cfg.fichaJugador ? porAsiento.map((p) => ctx.ficha(p)) : cfg.fichas || ["●", "○"];
      const t = S.fin ? -1 : S.e.turno;
      const turnoTxt = S.fin ? "Partida terminada" : S.e.turno === yo ? (cfg.textoTurno ? cfg.textoTurno(S.e, true) : "Te toca") : `Le toca a ${esc(nombres[S.e.turno])}`;
      ctx.el.innerHTML = `
        <div class="turno ${!S.fin && S.e.turno === yo ? "mio" : "suyo"}">${!S.fin && S.e.turno === yo ? Iconos.ui("mano", "ic-s") + " " : Iconos.ui("reloj", "ic-s") + " "}${turnoTxt}</div>
        <div class="t-jug${cfg.marcadorFino ? " fino" : ""}">${nombres.map((_, i) => `<div class="${t === i ? "activo" : ""}"><span class="f">${fichas[i]}</span><span class="n">${esc(nombres[i])}</span>${pts ? `<span class="p">${pts[i]}</span>` : ""}</div>`).join("")}</div>
        <div class="t-zona" id="t-zona"></div>
        ${S.fin ? `<div class="t-fin"><div class="tarjeta col" style="gap:8px">
          <div class="emoji-fin">${Iconos.ui(S.fin.gano === true ? "trofeo" : S.fin.gano === false ? "triste" : "apreton", "ic-fin")}</div>
          <h2>${S.fin.gano === true ? "¡Has ganado!" : S.fin.gano === false ? (nadie ? ((S.fin.ganadores || [S.fin.ganador]).length === 1 ? `Gana ${esc(nombres[(S.fin.ganadores || [S.fin.ganador])[0]])}` : "Has perdido") : `Gana ${esc(nombres[1 - yo])}`) : "¡Empate!"}</h2>
          ${S.fin.texto ? `<p class="peq" style="margin:0">${esc(S.fin.texto)}</p>` : ""}
          <p class="peq" style="margin:0">Marcador: ${nadie ? porAsiento.map((p, s) => `${s === yo ? "tú" : esc(p.nombre)} ${S.fin.marcador[p.id] || 0}`).join(" · ") : `tú ${S.fin.marcador.yo} · ${esc(nombres[1 - yo])} ${S.fin.marcador.el}`}</p>
          <div class="fila"><button class="btn crece" id="t-menu">Otro juego</button><button class="btn tomate crece" id="t-otra">${Iconos.ui("revancha", "ic-s")} Revancha</button></div>
        </div></div>` : ""}`;
      cfg.pintar(ctx.el.querySelector("#t-zona"), S.e, api);
      // «Rendirse» vive en el menú ☰ (libera ~60 px de alto para el tablero)
      App.rendirse = S.fin || nadie ? null : async () => {
        if (!(await ctx.confirmar("¿Seguro que te rindes?", "Me rindo", "No"))) return;
        ctx.enviar({ t: "rinde" });
        S.fin = { ganador: 1 - yo, texto: "Te has rendido.", gano: false, marcador: ctx.marcador(false) };
        guardar(); pintar();
      };
      const o = ctx.el.querySelector("#t-otra"); if (o) o.onclick = () => ctx.otraVez();
      const m = ctx.el.querySelector("#t-menu"); if (m) m.onclick = () => ctx.menu();
    }

    ctx.alRecibir((m, de) => {
      const idx = jug.findIndex((p) => p.id === de);
      const quien = idx >= 0 ? asiento(idx) : 1 - yo;
      if (m.t === "mov") aplicar(m.mov, quien);
      else if (m.t === "rinde" && !S.fin) {
        S.fin = { ganador: yo, texto: `${nombres[1 - yo]} se ha rendido.`, gano: true, marcador: ctx.marcador(true) };
        guardar(); ctx.sonido.gana(); pintar();
      }
    });

    const rd = () => pintar();
    window.addEventListener("resize", rd);
    pintar();
    pideBot();
    return () => { vivo = false; clearTimeout(tb); window.removeEventListener("resize", rd); };
  };

  /** Ayudas para la máquina */
  App.ia = {
    azar: (a) => a[Math.floor(Math.random() * a.length)],
    /** Devuelve el elemento con mayor puntuación (empates al azar) */
    mejor(lista, f) {
      let m = -Infinity, bs = [];
      for (const x of lista) { const v = f(x); if (v > m + 1e-9) { m = v; bs = [x]; } else if (Math.abs(v - m) <= 1e-9) bs.push(x); }
      return bs[Math.floor(Math.random() * bs.length)];
    },
  };

  /** Tamaño de un tablero cuadrado que quepa en la pantalla desde el elemento el */
  App.ladoTablero = function (el, proporcion) {
    const arriba = el.getBoundingClientRect().top + window.scrollY;
    const ancho = el.clientWidth || 360;
    const alto = window.innerHeight - arriba - 24;
    return Math.max(160, Math.min(ancho, alto / (proporcion || 1)));
  };
})();
