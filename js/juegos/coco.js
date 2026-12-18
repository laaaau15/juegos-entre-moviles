/* ============================================================
   ¿Qué tengo en el coco? — uno se pone el móvil en la frente y
   adivina la palabra con las pistas de los demás, que la ven en
   SUS móviles. De 2 a 4 jugadores (no hay modo solitario).
   ============================================================ */
(function () {
  "use strict";
  const CATS = {
    animales: ["León", "Jirafa", "Pingüino", "Elefante", "Cocodrilo", "Mono", "Delfín", "Canguro", "Camaleón", "Pulpo", "Búho", "Tortuga", "Cebra", "Oso polar", "Flamenco", "Murciélago", "Caracol", "Tiburón", "Loro", "Erizo", "Hormiga", "Cangrejo", "Rinoceronte", "Mariposa", "Gallina", "Burro", "Ardilla", "Foca", "Lobo", "Avestruz", "Medusa", "Pavo real", "Hipopótamo", "Zorro", "Abeja"],
    famosos: ["Messi", "Shakira", "Rafa Nadal", "Rosalía", "Cristiano Ronaldo", "Penélope Cruz", "Antonio Banderas", "Pedro Pascal", "Taylor Swift", "Bad Bunny", "Harry Potter", "Spiderman", "Mario Bros", "Pikachu", "Elsa", "Shrek", "Homer Simpson", "Bob Esponja", "Mickey Mouse", "Don Quijote", "Michael Jackson", "Beyoncé", "Albert Einstein", "Napoleón", "Cleopatra", "Superman", "Darth Vader", "Papá Noel", "Los Reyes Magos", "Mr. Bean", "Chiquito de la Calzada", "Pablo Alborán"],
    cosas: ["Paraguas", "Nevera", "Bicicleta", "Gafas de sol", "Cepillo de dientes", "Reloj", "Escalera", "Sartén", "Cometa", "Linterna", "Aspiradora", "Globo", "Tijeras", "Mochila", "Espejo", "Cafetera", "Patinete", "Calcetín", "Microondas", "Piano", "Maleta", "Tobogán", "Vela", "Pelota", "Peluca", "Bufanda", "Colchón", "Ventilador", "Cremallera", "Guitarra", "Cuchara", "Corbata", "Lápiz", "Cámara de fotos", "Silla de ruedas"],
    lugares: ["Playa", "Gimnasio", "Cine", "Aeropuerto", "Supermercado", "Biblioteca", "Hospital", "Zoo", "Discoteca", "Granja", "Castillo", "Cueva", "Circo", "Estación de tren", "Peluquería", "Parque de atracciones", "Iglesia", "Piscina", "Montaña rusa", "Camping", "Torre Eiffel", "Muralla China", "Polo Norte", "Luna", "Desierto", "Selva", "Playa nudista", "Biblioteca", "Colegio", "Panadería", "Museo", "Estadio"],
    cosasdehacer: ["Bailar", "Roncar", "Ir de compras", "Hacer surf", "Estornudar", "Cocinar", "Pescar", "Dormir la siesta", "Lavarse los dientes", "Montar a caballo", "Hacer yoga", "Cantar en la ducha", "Jugar al fútbol", "Conducir", "Esquiar", "Dar un abrazo", "Tocar la guitarra", "Pintar un cuadro", "Hacer una tarta", "Tender la ropa", "Planchar", "Hacer cola", "Llorar de risa", "Hacer un selfie", "Volar en avión", "Bucear", "Hacer la maleta", "Contar chistes", "Jugar al escondite", "Vestirse"],
  };
  CATS.mezcla = [].concat(...Object.values(CATS));
  const NOMCAT = { mezcla: "Mezcla de todo", animales: "Animales", famosos: "Famosos y personajes", cosas: "Cosas", lugares: "Lugares", cosasdehacer: "Cosas que se hacen" };
  const TIEMPO = 60, CUENTA = 3;

  App.util.css("coco", `
.co{display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;flex:1;width:100%;text-align:center}
.co-t{font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);font-size:1.1rem}
.co-gr{font-size:2.6rem;font-weight:800;line-height:1.05;color:#2a1b3d;word-break:break-word;padding:4px 8px}
.co-palabra{background:#fff;border-radius:24px;box-shadow:0 6px 0 rgba(42,27,61,.2);padding:26px 14px;width:100%;min-height:150px;display:flex;align-items:center;justify-content:center}
.co-frente{background:linear-gradient(150deg,#7a5cc9,#e0314b);border-radius:28px;width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;box-shadow:inset 0 -8px 0 rgba(0,0,0,.2),0 6px 0 rgba(42,27,61,.25);min-height:300px;transition:background .15s}
.co-frente.si{background:linear-gradient(150deg,#1fae6b,#7be0a8)}
.co-frente .g{font-size:6rem;line-height:1}
.co-frente .n{font-size:1.4rem;font-weight:800}
.co-acc{display:flex;gap:10px;width:100%}
.co-cr{font-size:6rem;font-weight:800;color:#fff;text-shadow:0 4px 0 rgba(42,27,61,.3)}
.co-hud{display:flex;gap:10px;align-items:center;justify-content:center;font-weight:800}
.co-hud b{background:#fff;border-radius:14px;padding:4px 12px;font-size:1.2rem}
`);

  App.registrar({
    id: "coco",
    nombre: "¿Qué tengo en el coco?",
    icono: "🤔",
    color: "linear-gradient(140deg,#7a5cc9,#ffc93c)",
    desc: "Móvil en la frente: adivina la palabra con las pistas de los demás.",
    jugadores: [2, 4],
    reglas: [
      "Por turnos, uno hace de <b>adivinador</b>: se pone el móvil en la <b>frente</b>, con la pantalla hacia los demás (no la puede ver).",
      "Los otros jugadores ven la palabra <b>en sus propios móviles</b> y le dan pistas hablando: sin decir la palabra ni palabras de la misma familia.",
      "Cuando el adivinador acierta, alguien pulsa <b>¡Acertó!</b>. Si se atasca, se pulsa <b>Pasar</b> y sale otra palabra.",
      "Cada ronda dura <b>60 segundos</b>. Cada acierto suma 1 punto al adivinador.",
      "Todos son adivinadores por turnos. Gana quien más palabras acierte en total.",
    ],
    opciones: [
      { id: "cat", nombre: "Temas", valores: Object.keys(NOMCAT).map((k) => [k, NOMCAT[k]]) },
      { id: "v", nombre: "Duración", valores: [[1, "Una vuelta"], [2, "Dos vueltas"]] },
    ],
    preparar(op) { return { cat: op.cat || "mezcla", v: +op.v || 1 }; },
    iniciar(ctx) {
      const esc = ctx.esc, J = ctx.jugadores, NP = J.length, R = NP * (ctx.config.v || 1), yoId = ctx.yo.id;
      const nombre = (id) => (id === yoId ? "Tú" : (J.find((p) => p.id === id) || {}).nombre || "Jugador");
      const guiaDe = (r) => J[(r - 1) % NP].id;
      let S = ctx.estado || { r: 0, fase: "espera", pals: [], k: 0, ac: 0, t0: 0, puntos: Object.fromEntries(J.map((p) => [p.id, 0])), usadas: [], fin: null };
      const guardar = () => ctx.guardar(S);
      let vivo = true, tick = null, flash = 0;

      const palabras = () => {
        const lista = CATS[ctx.config.cat] || CATS.mezcla, libres = Array.from(new Set(lista)).filter((p) => !(S.usadas || []).includes(p));
        const base = libres.length >= 25 ? libres : Array.from(new Set(lista));
        return base.sort(() => Math.random() - 0.5).slice(0, 40);
      };
      function empezarRonda() {
        const r = S.r + 1, pals = palabras();
        aplicaRonda(r, pals);
        ctx.enviar({ t: "ronda", r, pals });
      }
      function aplicaRonda(r, pals) {
        S.r = r; S.pals = pals; S.k = 0; S.ac = 0; S.fase = "juego"; S.t0 = Date.now() + CUENTA * 1000;
        guardar(); ctx.sonido.turno(); pintar();
      }
      function gesto(k, ok, local) {
        if (S.fase !== "juego" || k !== S.k || Date.now() < S.t0) return;
        if (ok) { S.ac++; flash = Date.now() + 500; ctx.sonido.bien(); ctx.vibrar(25); }
        S.usadas = (S.usadas || []).concat(S.pals[S.k]).slice(-80);
        S.k++; guardar();
        if (local) ctx.enviar({ t: ok ? "ok" : "pasa", r: S.r, k });
        pintar();
      }
      function terminaRonda(ac, local) {
        if (S.fase !== "juego") return;
        const g = guiaDe(S.r);
        S.ac = ac; S.puntos[g] = (S.puntos[g] || 0) + ac; S.fase = "finronda";
        if (local) ctx.enviar({ t: "fin", r: S.r, ac });
        if (S.r >= R) cerrar();
        guardar(); ctx.sonido.gana(); pintar();
      }
      function cerrar() {
        const mx = Math.max(...Object.values(S.puntos)), tops = Object.keys(S.puntos).filter((id) => S.puntos[id] === mx);
        const empate = tops.length > 1;
        const marcador = NP === 2 ? ctx.marcador(empate ? null : tops[0] === yoId) : ctx.marcadorN(empate ? [] : tops);
        S.fin = { tops, empate, marcador }; S.fase = "fin";
      }
      ctx.alRecibir((m, de) => {
        if (m.t === "ronda" && m.r === S.r + 1 && de === guiaDe(m.r) && S.fase !== "juego") aplicaRonda(m.r, m.pals);
        else if ((m.t === "ok" || m.t === "pasa") && m.r === S.r) gesto(m.k, m.t === "ok", false);
        else if (m.t === "fin" && m.r === S.r && de === guiaDe(S.r)) terminaRonda(m.ac, false);
      });

      function restante() { return Math.max(0, Math.ceil((S.t0 + TIEMPO * 1000 - Date.now()) / 1000)); }
      function reloj() {
        if (!vivo) return;
        if (S.fase === "juego") {
          const antes = Date.now() < S.t0;
          const t = el("#co-t"), c = el("#co-cr");
          if (antes) { if (c) c.textContent = Math.ceil((S.t0 - Date.now()) / 1000); }
          else {
            if (c) pintar();
            if (t) t.textContent = restante();
            if (restante() <= 0 && guiaDe(S.r) === yoId) terminaRonda(S.ac, true);
          }
          const fr = el(".co-frente"); if (fr) fr.classList.toggle("si", Date.now() < flash);
        }
      }
      const el = (s) => ctx.el.querySelector(s);

      function pintar() {
        if (!vivo) return;
        const g = guiaDe(S.r || 1), soyG = g === yoId;
        if (S.fase === "fin") return pintarFin();
        if (S.fase === "espera" || S.fase === "finronda") {
          const sig = S.fase === "espera" ? 1 : S.r + 1, gs = guiaDe(sig), yoSig = gs === yoId;
          const res = S.fase === "finronda" ? `<p><b>${esc(nombre(guiaDe(S.r)))}</b> ha acertado <b>${S.ac}</b> ${S.ac === 1 ? "palabra" : "palabras"}.</p><p class="peq">${J.map((p) => `${esc(nombre(p.id))}: <b>${S.puntos[p.id] || 0}</b>`).join(" · ")}</p>` : "";
          ctx.el.innerHTML = `<div class="co"><div class="tarjeta centro col"><h2>${S.fase === "espera" ? "🤔 ¿Qué tengo en el coco?" : `Ronda ${S.r} de ${R}`}</h2>${res}
            <p>${yoSig ? `Te toca adivinar (ronda ${sig} de ${R}). Pulsa <b>Empezar</b> y colócate el móvil en la frente: <b>tienes 60 s</b>.` : `Ahora adivina <b>${esc(nombre(gs))}</b> (ronda ${sig} de ${R}). Tú verás la palabra en tu móvil y darás pistas.`}</p>
            ${yoSig ? `<button class="btn grande tomate" id="co-ya">▶ Empezar</button>` : `<p class="peq">Esperando a que ${esc(nombre(gs))} empiece…</p>`}</div></div>`;
          const b = el("#co-ya"); if (b) b.onclick = () => empezarRonda();
          return;
        }
        // fase juego
        const antes = Date.now() < S.t0;
        if (antes) { ctx.el.innerHTML = `<div class="co"><div class="co-t">${soyG ? "¡Ponte el móvil en la frente!" : `Prepárate para dar pistas a ${esc(nombre(g))}`}</div><div class="co-cr" id="co-cr">${Math.ceil((S.t0 - Date.now()) / 1000)}</div></div>`; return; }
        if (soyG) {
          ctx.el.innerHTML = `<div class="co"><div class="co-hud">⏱ <b id="co-t">${restante()}</b> ✅ <b>${S.ac}</b></div>
            <div class="co-frente ${Date.now() < flash ? "si" : ""}"><div class="g">${Date.now() < flash ? "✅" : "❓"}</div><div class="n">${Date.now() < flash ? "¡Acertaste!" : "Te están dando pistas…"}</div></div></div>`;
        } else {
          const pal = S.pals[S.k];
          ctx.el.innerHTML = `<div class="co"><div class="co-hud">⏱ <b id="co-t">${restante()}</b> ✅ <b>${S.ac}</b></div>
            <div class="co-t">Dale pistas a ${esc(nombre(g))}</div>
            <div class="co-palabra"><div class="co-gr">${pal ? esc(pal) : "—"}</div></div>
            <div class="co-acc"><button class="btn grande crece" id="co-pasa">⏭ Pasar</button><button class="btn grande tomate crece" id="co-ok">✅ ¡Acertó!</button></div></div>`;
          el("#co-ok").onclick = () => gesto(S.k, true, true);
          el("#co-pasa").onclick = () => gesto(S.k, false, true);
        }
      }
      function pintarFin() {
        const f = S.fin, ord = J.slice().sort((a, b) => (S.puntos[b.id] || 0) - (S.puntos[a.id] || 0));
        const yoGano = !f.empate && f.tops[0] === yoId;
        ctx.el.innerHTML = `<div class="fin tarjeta col"><div class="emoji-fin">${f.empate ? "🤝" : yoGano ? "🏆" : "🙃"}</div>
          <h2>${f.empate ? "¡Empate!" : yoGano ? "¡Has ganado!" : `Gana ${esc(nombre(f.tops[0]))}`}</h2>
          <p>${ord.map((p) => `${esc(nombre(p.id))}: <b>${S.puntos[p.id] || 0}</b>`).join(" · ")}</p>
          <p class="peq">Marcador: ${NP === 2 ? `tú ${f.marcador.yo} · ${esc(nombre(J.find((p) => p.id !== yoId).id))} ${f.marcador.el}` : J.map((p) => `${p.id === yoId ? "tú" : esc(p.nombre)} ${f.marcador[p.id] || 0}`).join(" · ")}</p>
          <button class="btn grande tomate" id="co-otra">🔁 Otra partida</button><button class="btn plano" id="co-menu">Elegir otro juego</button></div>`;
        el("#co-otra").onclick = () => ctx.otraVez(); el("#co-menu").onclick = () => ctx.menu();
      }
      pintar();
      tick = setInterval(reloj, 250);
      return () => { vivo = false; clearInterval(tick); };
    },
  });
})();
