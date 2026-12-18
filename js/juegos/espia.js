/* ============================================================
   ¿Dónde estamos? — todos están en el mismo lugar secreto…
   menos el espía, que no sabe cuál es. Se hacen preguntas en
   voz alta para descubrir al espía (o, si eres el espía, el lugar).
   De 3 a 4 jugadores.
   ============================================================ */
(function () {
  "use strict";
  const LUGARES = [
    ["✈️", "Aeropuerto", ["Piloto", "Azafata", "Viajero con prisa"]],
    ["🏖️", "Playa", ["Socorrista", "Vendedor de helados", "Turista quemado"]],
    ["🏥", "Hospital", ["Doctora", "Paciente", "Enfermero"]],
    ["🏫", "Colegio", ["Profesora", "Alumno", "Director"]],
    ["🛒", "Supermercado", ["Cajera", "Cliente indeciso", "Repartidor"]],
    ["🎬", "Cine", ["Taquillera", "Espectador", "Acomodador"]],
    ["🎪", "Circo", ["Payaso", "Domador", "Trapecista"]],
    ["🏋️", "Gimnasio", ["Entrenador", "Culturista", "Recién apuntado"]],
    ["📚", "Biblioteca", ["Bibliotecaria", "Estudiante", "Escritor"]],
    ["🍽️", "Restaurante", ["Camarero", "Cocinera", "Cliente exigente"]],
    ["🚉", "Estación de tren", ["Revisor", "Viajero", "Vendedor de bocatas"]],
    ["🦁", "Zoo", ["Cuidador", "Niño curioso", "Fotógrafo"]],
    ["🎢", "Parque de atracciones", ["Operario", "Valiente", "Vendedor de algodón"]],
    ["🏴‍☠️", "Barco pirata", ["Capitán", "Grumete", "Loro"]],
    ["🚀", "Estación espacial", ["Comandante", "Ingeniera", "Turista espacial"]],
    ["🏨", "Hotel", ["Recepcionista", "Huésped", "Botones"]],
    ["🏦", "Banco", ["Cajero", "Cliente", "Guardia de seguridad"]],
    ["🐄", "Granja", ["Granjero", "Veterinaria", "Visitante"]],
    ["🖼️", "Museo", ["Guía", "Vigilante", "Artista"]],
    ["🎂", "Fiesta de cumpleaños", ["Cumpleañero", "Payaso", "Invitado glotón"]],
    ["⛺", "Camping", ["Monitor", "Excursionista", "Guarda forestal"]],
    ["💈", "Peluquería", ["Peluquero", "Cliente", "Manicura"]],
    ["⚽", "Estadio de fútbol", ["Árbitro", "Hincha", "Vendedor de pipas"]],
    ["🤿", "Submarino", ["Capitán", "Buzo", "Cocinero"]],
  ];
  const DURACION = 6 * 60; // segundos

  App.util.css("espia", `
.ep{display:flex;flex-direction:column;gap:8px;width:100%}
.ep-carta{border-radius:22px;padding:14px;text-align:center;color:#fff;font-weight:800;box-shadow:0 6px 0 rgba(42,27,61,.25);cursor:pointer;min-height:104px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.ep-carta.lugar{background:linear-gradient(140deg,#27b97c,#1f8fd9)}
.ep-carta.espia{background:linear-gradient(140deg,#c2203f,#2a1b3d)}
.ep-carta.oculta{background:linear-gradient(140deg,#8d6bff,#5b3fc0)}
.ep-carta .g{font-size:2rem;line-height:1}
.ep-carta .t{font-size:1.4rem;line-height:1.1}
.ep-carta small{opacity:.9;font-weight:700}
.ep-reloj{text-align:center;font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);font-size:1.1rem}
.ep-lista{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.ep-lista button{border:0;border-radius:10px;background:rgba(255,255,255,.85);padding:4px 2px;font:inherit;font-size:.72rem;font-weight:700;color:#2a1b3d;line-height:1.15;display:flex;gap:3px;align-items:center;justify-content:center;text-align:center;min-height:34px}
.ep-lista button.tachado{opacity:.35;text-decoration:line-through}
.ep-lista button.elige{outline:3px solid #ff4f6d;background:#fff}
.ep-pers{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.ep-pers button{min-height:52px}
`);

  const pl = (n) => (n === 1 ? "" : "s");

  App.registrar({
    id: "espia",
    nombre: "¿Dónde estamos?",
    icono: "🕵️",
    color: "linear-gradient(140deg,#2a1b3d,#c2203f)",
    desc: "Todos saben el lugar menos el espía. ¡Descúbrelo!",
    jugadores: [3, 4],
    reglas: [
      "Todos los jugadores están en el <b>mismo lugar secreto</b> (un aeropuerto, un circo, un submarino…) <b>menos uno: el espía</b>, que no sabe dónde está.",
      "Cada móvil muestra tu carta: el lugar y tu papel, o «Eres el espía». Toca la carta para ocultarla cuando no la necesites.",
      "Por turnos, hablando en voz alta, os hacéis <b>preguntas</b> sobre el lugar («¿Hay mucho ruido?», «¿Qué haces aquí?»). Quien responde tiene que demostrar que sabe dónde está… sin hacerlo demasiado evidente, para que el espía no lo adivine.",
      "El espía intenta descubrir el lugar sin delatarse. En la lista de abajo están todos los lugares posibles: toca uno para tacharlo.",
      "Cualquiera puede <b>acusar</b> en cualquier momento: todos votan quién creen que es el espía. Si se descubre al espía, aún puede ganar adivinando el lugar. Si no se descubre, gana el espía.",
      "El espía también puede decir «¡ya sé dónde estamos!» y elegir el lugar: si acierta gana, y si falla pierde.",
      "Hay <b>6 minutos</b>. Cuando se acaba el tiempo, toca votar.",
    ],
    opciones: [],
    preparar(op, info) {
      const ids = info.jugadores;
      return { lugar: Math.floor(Math.random() * LUGARES.length), espia: ids[Math.floor(Math.random() * ids.length)], sem: Math.floor(Math.random() * 3), orden: ids };
    },
    iniciar(ctx) {
      const esc = ctx.esc, J = ctx.jugadores, NP = J.length, yoId = ctx.yo.id, C = ctx.config;
      const soyEspia = C.espia === yoId;
      const miPapel = LUGARES[C.lugar][2][(C.orden.indexOf(yoId) + C.sem) % 3];
      const nombre = (id) => (id === yoId ? "Tú" : (J.find((p) => p.id === id) || {}).nombre || "Jugador");
      let S = ctx.estado || { t0: Date.now(), fase: "juego", votos: {}, res: null, tachados: [], oculta: false, elige: null };
      const guardar = () => ctx.guardar(S);
      let vivo = true, tick = null;

      function resultado(gana, motivo) {
        if (S.res) return;
        const espia = C.espia;
        const ganadores = gana === "espia" ? [espia] : J.map((p) => p.id).filter((id) => id !== espia);
        S.res = { gana, motivo, ganadores, marcador: ctx.marcadorN(ganadores) };
        S.fase = "fin"; guardar();
        setTimeout(() => { const yoGano = ganadores.includes(yoId); if (yoGano) ctx.sonido.gana(); else ctx.sonido.pierde(); }, 300);
        pintar();
      }
      function cuentaVotos() {
        if (Object.keys(S.votos).length < NP) return;
        const c = {};
        Object.values(S.votos).forEach((id) => (c[id] = (c[id] || 0) + 1));
        const mx = Math.max(...Object.values(c)), tops = Object.keys(c).filter((id) => c[id] === mx);
        S.acusado = tops.length === 1 ? tops[0] : null;
        if (S.acusado === C.espia) { S.fase = "ultima"; guardar(); ctx.sonido.bien(); pintar(); }
        else resultado("espia", S.acusado ? `Han acusado a ${nombre(S.acusado) === "Tú" ? "alguien" : nombre(S.acusado)}, pero no era el espía.` : "No se han puesto de acuerdo: el espía se escapa.");
      }
      function aVotar() { if (S.fase !== "juego") return; S.fase = "voto"; S.elige = null; guardar(); ctx.sonido.turno(); ctx.vibrar([60, 40, 60]); pintar(); }

      ctx.alRecibir((m, de) => {
        if (m.t === "votar") aVotar();
        else if (m.t === "voto" && (S.fase === "voto" || S.fase === "juego")) {
          if (S.fase === "juego") S.fase = "voto";
          S.votos[de] = m.id; guardar(); cuentaVotos(); if (!S.res && S.fase !== "ultima") pintar();
        } else if (m.t === "adivina" && de === C.espia && (S.fase === "juego" || S.fase === "ultima" || S.fase === "voto")) {
          const ok = m.lugar === C.lugar; S.adivino = m.lugar;
          resultado(ok ? "espia" : "grupo", ok ? "El espía ha adivinado el lugar." : `El espía se ha equivocado: pensaba que era «${LUGARES[m.lugar][1]}».`);
        }
      });

      function relojTxt() { const r = Math.max(0, DURACION - Math.floor((Date.now() - S.t0) / 1000)); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`; }

      function pintar() {
        if (!vivo) return;
        const el = ctx.el;
        if (S.fase === "fin") return pintarFin();
        const cartaOculta = S.oculta;
        const carta = cartaOculta ? `<div class="ep-carta oculta" id="ep-carta"><span class="g">🙈</span><span class="t">Carta oculta</span><small>Toca para verla</small></div>`
          : soyEspia ? `<div class="ep-carta espia" id="ep-carta"><span class="g">🕵️</span><span class="t">Eres el espía</span><small>Descubre dónde estamos · toca para ocultar</small></div>`
          : `<div class="ep-carta lugar" id="ep-carta"><span class="g">${LUGARES[C.lugar][0]}</span><span class="t">${esc(LUGARES[C.lugar][1])}</span><small>Tu papel: ${esc(miPapel)} · toca para ocultar</small></div>`;
        let cuerpo = "";
        if (S.fase === "juego") {
          cuerpo = `<div class="ep-reloj" id="ep-reloj">⏱️ ${relojTxt()}</div>
            <div class="ep-lista">${LUGARES.map((l, i) => `<button data-i="${i}" class="${S.tachados.includes(i) ? "tachado" : ""}">${l[0]} ${esc(l[1])}</button>`).join("")}</div>
            <div class="fila"><button class="btn mostaza crece" id="ep-acusa">🗳️ Acusar</button>${soyEspia ? `<button class="btn tomate crece" id="ep-sabe">💡 Ya sé dónde estamos</button>` : ""}</div>`;
        } else if (S.fase === "voto") {
          const yaVote = S.votos[yoId] != null;
          cuerpo = `<div class="ep-reloj">🗳️ ¿Quién es el espía?</div>
            <div class="ep-pers">${J.filter((p) => p.id !== yoId).map((p) => `<button class="btn ${S.elige === p.id || S.votos[yoId] === p.id ? "tomate" : ""}" data-p="${p.id}" ${yaVote ? "disabled" : ""}>${ctx.ficha(p)} ${esc(p.nombre)}</button>`).join("")}</div>
            <button class="btn grande mostaza" id="ep-voto" ${S.elige && !yaVote ? "" : "disabled"}>${yaVote ? `Votado · faltan ${NP - Object.keys(S.votos).length}` : "Votar"}</button>`;
        } else if (S.fase === "ultima") {
          cuerpo = soyEspia
            ? `<div class="ep-reloj">¡Te han descubierto! Aún puedes ganar: ¿dónde estamos?</div><div class="ep-lista">${LUGARES.map((l, i) => `<button data-e="${i}" class="${S.elige === i ? "elige" : ""}">${l[0]} ${esc(l[1])}</button>`).join("")}</div><button class="btn grande tomate" id="ep-fin" ${S.elige != null ? "" : "disabled"}>Es ese</button>`
            : `<div class="ep-reloj">¡Era ${esc(nombre(C.espia))}! 🕵️<br>Pero aún puede ganar si adivina el lugar…</div>`;
        }
        el.innerHTML = `<div class="ep">${carta}${cuerpo}</div>`;
        el.querySelector("#ep-carta").onclick = () => { S.oculta = !S.oculta; guardar(); pintar(); };
        el.querySelectorAll(".ep-lista [data-i]").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; S.tachados = S.tachados.includes(i) ? S.tachados.filter((x) => x !== i) : S.tachados.concat(i); guardar(); b.classList.toggle("tachado"); }));
        const ac = el.querySelector("#ep-acusa"); if (ac) ac.onclick = async () => { if (await ctx.confirmar("¿Acusar ahora? Todos pasan a votar.", "Acusar", "Seguimos")) { ctx.enviar({ t: "votar" }); aVotar(); } };
        const sb = el.querySelector("#ep-sabe"); if (sb) sb.onclick = () => { S.fase = "ultima"; S.elige = null; guardar(); pintar(); };
        el.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { S.elige = b.dataset.p; guardar(); pintar(); }));
        const vo = el.querySelector("#ep-voto"); if (vo) vo.onclick = () => { S.votos[yoId] = S.elige; guardar(); ctx.enviar({ t: "voto", id: S.elige }); ctx.sonido.bien(); cuentaVotos(); if (!S.res && S.fase !== "ultima") pintar(); };
        el.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { S.elige = +b.dataset.e; pintar(); }));
        const fi = el.querySelector("#ep-fin"); if (fi) fi.onclick = () => { ctx.enviar({ t: "adivina", lugar: S.elige }); const lg = S.elige; S.adivino = lg; resultado(lg === C.lugar ? "espia" : "grupo", lg === C.lugar ? "El espía ha adivinado el lugar." : `El espía se ha equivocado: pensaba que era «${LUGARES[lg][1]}».`); };
      }
      function pintarFin() {
        const r = S.res, yoGano = r.ganadores.includes(yoId);
        ctx.el.innerHTML = `<div class="fin tarjeta col"><div class="emoji-fin">${yoGano ? "🏆" : "🙃"}</div>
          <h2>${r.gana === "espia" ? (soyEspia ? "¡Has ganado, espía!" : "¡Gana el espía!") : soyEspia ? "Te han pillado" : "¡Ganáis!"}</h2>
          <p>${esc(r.motivo)}</p>
          <p>El lugar era <b>${LUGARES[C.lugar][0]} ${esc(LUGARES[C.lugar][1])}</b> y el espía <b>${esc(nombre(C.espia))}</b> 🕵️</p>
          <p class="peq">Marcador: ${J.map((p) => `${p.id === yoId ? "tú" : esc(p.nombre)} ${r.marcador[p.id] || 0}`).join(" · ")}</p>
          <button class="btn grande tomate" id="ep-otra">🔁 Otra ronda</button><button class="btn plano" id="ep-menu">Elegir otro juego</button></div>`;
        ctx.el.querySelector("#ep-otra").onclick = () => ctx.otraVez();
        ctx.el.querySelector("#ep-menu").onclick = () => ctx.menu();
      }
      tick = setInterval(() => {
        if (!vivo) return;
        if (S.fase === "juego") {
          const r = document.getElementById("ep-reloj"); if (r) r.textContent = `⏱️ ${relojTxt()}`;
          if (Date.now() - S.t0 >= DURACION * 1000) { ctx.aviso("¡Se acabó el tiempo! A votar", 3000); aVotar(); }
        }
      }, 1000);
      pintar();
      return () => { vivo = false; clearInterval(tick); };
    },
  });
})();
