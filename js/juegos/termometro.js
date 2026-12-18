/* ============================================================
   Termómetro de ideas — hay una escala entre dos extremos
   (p. ej. «Frío» ↔ «Caliente»). El guía ve en secreto un punto
   de la escala y da una pista en voz alta; los demás mueven la
   aguja donde creen que está. Cuanto más cerca, más puntos.
   De 2 a 4 jugadores, se turnan de guía.
   ============================================================ */
(function () {
  "use strict";
  const PARES = [
    ["Frío", "Caliente"], ["Aburrido", "Emocionante"], ["Barato", "Caro"], ["Feo", "Bonito"], ["Poco útil", "Muy útil"], ["Triste", "Alegre"],
    ["Fácil", "Difícil"], ["Blando", "Duro"], ["Lento", "Rápido"], ["Pequeño", "Enorme"], ["Raro", "Normal"], ["Mala idea", "Buena idea"],
    ["Antiguo", "Moderno"], ["Sano", "Poco sano"], ["Silencioso", "Ruidoso"], ["Delicioso", "Asqueroso"], ["Seguro", "Peligroso"],
    ["Tímido", "Atrevido"], ["Famoso", "Desconocido"], ["Trabajo", "Descanso"], ["Ligero", "Pesado"], ["Dulce", "Salado"],
    ["Verano", "Invierno"], ["Suerte", "Habilidad"], ["Para niños", "Para mayores"], ["Ordenado", "Caótico"], ["Cobarde", "Valiente"],
    ["Pasado de moda", "De moda"], ["Tranquilo", "Estresante"], ["Normal", "Friki"], ["De día", "De noche"], ["Natural", "Artificial"],
    ["Comida basura", "Comida de lujo"], ["Cutre", "Elegante"], ["Divertido de ver", "Divertido de hacer"], ["Cariñoso", "Antipático"],
    ["Mejor película", "Peor película"], ["Se come con las manos", "Con cubiertos"], ["Planeta Tierra", "Espacio"], ["Cosa de abuelos", "Cosa de niños"],
    ["Se da por WhatsApp", "Se da en persona"], ["Desayuno", "Cena"], ["Sofá", "Gimnasio"], ["Sirve para dormir", "Sirve para despertar"],
    ["Superpoder inútil", "Superpoder genial"], ["Animal que da miedo", "Animal que da ternura"], ["Olor horrible", "Olor delicioso"],
    ["Pelo corto", "Pelo larguísimo"], ["Cosa de ciudad", "Cosa de campo"], ["Trabajo de oficina", "Trabajo de aventura"], ["Mejor en pareja", "Mejor solo"],
    ["Se tira a la basura", "Se guarda para siempre"], ["Regalo horrible", "Regalo perfecto"], ["Vergüenza ajena", "Orgullo"], ["Plan de casa", "Plan de salida"],
    ["Se pierde fácilmente", "Nunca se pierde"], ["Cosa de playa", "Cosa de montaña"], ["Famoso por bueno", "Famoso por malo"], ["Dormir", "No dormir nada"],
    ["Fiesta de cumpleaños", "Funeral"], ["Tarta de queso", "Brócoli"], ["Cosa de peques", "Cosa de millonarios"], ["Cosa que se rompe", "Cosa irrompible"],
    ["Serie para maratonear", "Serie para olvidar"], ["Cantante", "Cantante que desafina"], ["Mejor invento", "Peor invento"], ["Juego de mesa", "Videojuego"],
    ["Navidad", "Halloween"], ["Gato", "Perro"], ["Pizza", "Ensalada"], ["Madrugador", "Búho nocturno"], ["Se hace con prisa", "Se hace sin prisa"],
    ["Cosa que da risa", "Cosa que da miedo"], ["Cosa que se lleva puesta", "Cosa que se lleva en el bolso"], ["Cosa de superhéroes", "Cosa de villanos"],
    ["Suena fatal", "Suena de maravilla"], ["Lunes", "Viernes"], ["Examen", "Vacaciones"], ["Vampiro", "Hombre lobo"], ["Mejor excusa", "Peor excusa"],
    ["Cosa que se toca", "Cosa que no se toca"], ["Cosa de Instagram", "Cosa de la vida real"], ["Aburrimiento total", "Fiesta total"], ["Mejor cita", "Peor cita"],
    ["Cosa de dentista", "Cosa de peluquero"], ["Verde", "Rojo"], ["Cosa más española", "Cosa menos española"], ["Se escucha en la radio", "Se ve en la tele"],
  ];
  const A = 22; // reparto de puntos: ≤4 → 4, ≤9 → 3, ≤15 → 2, ≤22 → 1
  const puntosDe = (obj, v) => { const d = Math.abs(obj - v); return d <= 4 ? 4 : d <= 9 ? 3 : d <= 15 ? 2 : d <= A ? 1 : 0; };
  const MED = (v) => { const a = ((180 - 1.8 * v) * Math.PI) / 180; return [150 + 128 * Math.cos(a), 150 - 128 * Math.sin(a)]; };

  App.util.css("termo", `
.tm{display:flex;flex-direction:column;gap:8px;align-items:center;width:100%}
.tm-dial{width:100%;max-width:460px;display:block}
.tm-ext{display:flex;justify-content:space-between;width:100%;max-width:460px;font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,29,21,.3);font-size:1.05rem}
.tm-ext span{background:rgba(42,29,21,.35);border-radius:999px;padding:3px 12px}
.tm-info{font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,29,21,.3);text-align:center;line-height:1.25}
.tm-guia{background:var(--marfil);border-radius:18px;padding:10px 14px;text-align:center;font-weight:700;width:100%;max-width:460px;box-shadow:0 4px 0 rgba(42,29,21,.15)}
.tm-guia b{color:#c2203f}
.tm input[type=range]{width:100%;max-width:460px;height:44px;accent-color:#ff4f6d}
.tm-pts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.tm-pts div{background:rgba(255,255,255,.85);border-radius:14px;padding:4px 10px;font-weight:800;display:flex;gap:6px;align-items:center}
.tm-pts .ok{box-shadow:0 0 0 3px #ffc93c}
.tm-resul{display:flex;flex-direction:column;gap:5px;width:100%;max-width:460px}
.tm-res{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--marfil);border-radius:14px;padding:6px 12px;font-weight:800;font-size:.9rem;box-shadow:0 3px 0 rgba(42,29,21,.15)}
.tm-res b{background:#ffc93c;border-radius:999px;padding:1px 10px}
.tm-res.guia{background:#f1e7ff}
.tm-leyenda{display:flex;gap:6px;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.8rem;text-shadow:0 1px 0 rgba(0,0,0,.3)}
.tm-leyenda i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;display:inline-block;margin-left:6px}
.tm-tabla{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,29,21,.3);font-size:.9rem}
`);

  App.registrar({
    id: "termometro",
    nombre: "Termómetro de ideas",
    icono: "🌡️",
    color: "linear-gradient(140deg,#3d8bff,#ff4f6d)",
    desc: "Da una pista y los demás adivinan el punto de la escala.",
    jugadores: [2, 4],
    reglas: [
      "En cada ronda hay una <b>escala entre dos extremos</b> (por ejemplo «Frío» y «Caliente») y un <b>guía</b> que va cambiando.",
      "Solo el guía ve en su móvil <b>un punto secreto</b> de la escala (la zona de colores).",
      "El guía da <b>una pista en voz alta</b> (una palabra o una frase corta) para que los demás adivinen dónde está el punto. No vale decir números ni los nombres de los extremos.",
      "Los demás hablan entre ellos, mueven la aguja en su móvil y pulsan <b>Confirmar</b>.",
      "Cuando todos han confirmado, el guía pulsa <b>Revelar</b>: ganas <b>4 puntos</b> si te acercas muchísimo, 3, 2 o 1 si estás cerca. El guía gana la media de puntos del grupo.",
      "Todos son guía por turnos. Al final gana quien tenga más puntos.",
    ],
    opciones: [{ id: "v", nombre: "Duración", valores: [[1, "Una vuelta (cada uno es guía una vez)"], [2, "Dos vueltas"]] }],
    preparar(op) { return { v: +op.v || 1 }; },
    iniciar(ctx) {
      const esc = ctx.esc, J = ctx.jugadores, NP = J.length, R = NP * (ctx.config.v || 1), yoId = ctx.yo.id;
      const nombre = (id) => (id === yoId ? "Tú" : (J.find((p) => p.id === id) || {}).nombre || "Jugador");
      const guiaDe = (r) => J[(r - 1) % NP].id;
      let S = ctx.estado || { r: 0, par: null, obj: null, adiv: {}, rev: null, puntos: Object.fromEntries(J.map((p) => [p.id, 0])), fase: "espera", fin: null, mio: null, parUsados: [] };
      const guardar = () => ctx.guardar(S);
      let vivo = true;

      function nuevaRonda(r) {
        const usados = S.parUsados || [];
        let i; do { i = Math.floor(Math.random() * PARES.length); } while (usados.includes(i) && usados.length < PARES.length);
        S.parUsados = usados.concat(i).slice(-PARES.length + 1);
        S.r = r; S.par = i; S.obj = 6 + Math.floor(Math.random() * 89); S.adiv = {}; S.rev = null; S.fase = "adivinar"; S.mio = 50;
        guardar();
        ctx.enviar({ t: "ronda", r, par: i });
        pintar();
      }
      function reveal() {
        if (S.fase !== "adivinar" || guiaDe(S.r) !== yoId) return;
        ctx.enviar({ t: "revela", r: S.r, obj: S.obj });
        aplicaReveal(S.obj);
      }
      function aplicaReveal(obj) {
        if (S.fase === "revelado" || S.fase === "fin") return;
        S.rev = obj; S.fase = "revelado";
        const g = guiaDe(S.r), ids = Object.keys(S.adiv).filter((id) => id !== g);
        const pts = ids.map((id) => puntosDe(obj, S.adiv[id]));
        ids.forEach((id, i) => (S.puntos[id] = (S.puntos[id] || 0) + pts[i]));
        S.ganaGuia = ids.length ? Math.round(pts.reduce((a, b) => a + b, 0) / ids.length) : 0;
        S.puntos[g] = (S.puntos[g] || 0) + S.ganaGuia;
        S.ultPts = Object.fromEntries(ids.map((id, i) => [id, pts[i]]));
        if (S.r >= R) cerrar();
        guardar(); ctx.sonido.bien(); pintar();
      }
      function cerrar() {
        const mx = Math.max(...Object.values(S.puntos)), tops = Object.keys(S.puntos).filter((id) => S.puntos[id] === mx);
        const empate = tops.length > 1;
        let marcador;
        if (NP === 2) marcador = ctx.marcador(empate ? null : tops[0] === yoId);
        else marcador = ctx.marcadorN(empate ? [] : tops);
        S.fin = { tops, empate, marcador };
        S.fase = "fin";
        setTimeout(() => { if (!empate && tops[0] === yoId) ctx.sonido.gana(); }, 300);
      }

      ctx.alRecibir((m, de) => {
        if (m.t === "ronda" && m.r > S.r && de === guiaDe(m.r)) {
          S.r = m.r; S.par = m.par; S.obj = null; S.adiv = {}; S.rev = null; S.fase = "adivinar"; S.mio = 50; guardar(); ctx.sonido.turno(); pintar();
        } else if (m.t === "adivino" && m.r === S.r && S.fase === "adivinar") {
          S.adiv[de] = m.v; guardar(); pintar();
        } else if (m.t === "revela" && m.r === S.r && de === guiaDe(S.r)) aplicaReveal(m.obj);
      });

      function dial(par, objetivo, adivs, bandas) {
        const [izq, der] = PARES[par];
        let s = "";
        for (let v = 0; v < 100; v++) {
          const a0 = ((180 - 1.8 * v) * Math.PI) / 180, a1 = ((180 - 1.8 * (v + 1.05)) * Math.PI) / 180;
          const c = (R0, a) => [150 + R0 * Math.cos(a), 150 - R0 * Math.sin(a)].map((x) => x.toFixed(1)).join(" ");
          s += `<path d="M ${c(60, a0)} L ${c(135, a0)} L ${c(135, a1)} L ${c(60, a1)} Z" fill="hsl(${210 - v * 2.1},85%,${58 - Math.abs(v - 50) * 0.1}%)"/>`;
        }
        if (objetivo != null && !bandas) {
          const [px, py] = MED(objetivo), [qx, qy] = [150 + 150 * Math.cos(((180 - 1.8 * objetivo) * Math.PI) / 180), 150 - 150 * Math.sin(((180 - 1.8 * objetivo) * Math.PI) / 180)];
          s += `<line x1="150" y1="150" x2="${qx.toFixed(1)}" y2="${qy.toFixed(1)}" stroke="#fff" stroke-width="2" stroke-dasharray="3 5" opacity=".8"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#fff" stroke="#2a1d15" stroke-width="3"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#e0314b"/>`;
        }
        if (objetivo != null && bandas) {
          const banda = (d, col, op) => {
            const v0 = Math.max(0, objetivo - d), v1 = Math.min(100, objetivo + d);
            const a0 = ((180 - 1.8 * v0) * Math.PI) / 180, a1 = ((180 - 1.8 * v1) * Math.PI) / 180;
            const c = (R0, a) => [150 + R0 * Math.cos(a), 150 - R0 * Math.sin(a)].map((x) => x.toFixed(1)).join(" ");
            return `<path d="M ${c(56, a0)} L ${c(139, a0)} A 139 139 0 0 1 ${c(139, a1)} L ${c(56, a1)} A 56 56 0 0 0 ${c(56, a0)} Z" fill="${col}" opacity="${op}" stroke="#fff" stroke-width="2"/>`;
          };
          s += banda(A, "#fff", 0.55) + banda(15, "#ffe08a", 0.85) + banda(9, "#ffb300", 0.95) + banda(4, "#d6293f", 1);
        }
        s += `<circle cx="150" cy="150" r="14" fill="#2a1d15"/>`;
        return { s, izq, der };
      }

      function pintar() {
        if (!vivo) return;
        const el = ctx.el;
        if (S.fase === "fin") return pintarFin();
        if (S.fase === "espera") {
          if (guiaDe(1) === yoId) { nuevaRonda(1); return; }
          el.innerHTML = `<div class="crece"></div><div class="tarjeta centro col"><h2><span class="espera">⏳</span> Esperando…</h2><p>${esc(nombre(guiaDe(1)))} está preparando la primera ronda.</p></div><div class="crece"></div>`;
          return;
        }
        const g = guiaDe(S.r), soyGuia = g === yoId;
        const objetivo = S.fase === "revelado" ? S.rev : soyGuia ? S.obj : null;
        const dd = dial(S.par, objetivo, null, S.fase === "revelado");
        const guessers = J.filter((p) => p.id !== g);
        const confirmados = guessers.filter((p) => S.adiv[p.id] != null);
        const todos = confirmados.length === guessers.length;
        let agujas = "";
        if (S.fase === "revelado") {
          J.forEach((p) => { if (p.id !== g && S.adiv[p.id] != null) { const [x, y] = MED(S.adiv[p.id]); agujas += `<line x1="150" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${p.color}" stroke-width="5" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${p.color}" stroke="#fff" stroke-width="3"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${esc((p.nombre || "?")[0].toUpperCase())}</text>`; } });
        } else if (!soyGuia) {
          const [x, y] = MED(S.mio ?? 50);
          agujas = `<line id="tm-aguja" x1="150" y1="150" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2a1d15" stroke-width="7" stroke-linecap="round"/>`;
        }
        const tabla = J.map((p) => `<span>${p.id === yoId ? "Tú" : esc(p.nombre)}: ${S.puntos[p.id] || 0}</span>`).join("");
        const ph = [`Ronda ${S.r} de ${R}`, `Guía: ${soyGuia ? "¡tú!" : esc(nombre(g))}`].join(" · ");
        let abajo = "";
        if (S.fase === "adivinar") {
          if (soyGuia) abajo = `<div class="tm-guia">Eres el guía. Da una <b>pista en voz alta</b> para que adivinen dónde está el <b>punto blanco</b>. No digas números ni los extremos.</div>
            <div class="tm-pts">${guessers.map((p) => `<div class="${S.adiv[p.id] != null ? "ok" : ""}">${ctx.ficha(p)}${S.adiv[p.id] != null ? "✅" : "…"}</div>`).join("")}</div>
            <button class="btn grande tomate" id="tm-rev" ${confirmados.length ? "" : "disabled"}>${todos ? "🌡️ ¡Revelar!" : confirmados.length ? "Revelar ya" : "Esperando a los demás…"}</button>`;
          else abajo = `<div class="tm-guia">Escucha la pista de <b>${esc(nombre(g))}</b>, habla con los demás y mueve la aguja.</div>
            <input type="range" id="tm-rng" min="0" max="100" value="${S.mio ?? 50}" aria-label="Posición de la aguja">
            <button class="btn grande tomate" id="tm-ok">${S.adiv[yoId] != null ? "✅ Enviado (puedes cambiarlo)" : "Confirmar"}</button>`;
        } else {
          const sig = guiaDe(S.r + 1) === yoId;
          const etiqueta = (d) => (d <= 4 ? "¡Clavado!" : d <= 9 ? "Muy cerca" : d <= 15 ? "Cerca" : d <= A ? "Casi" : "Lejos");
          const filas = J.filter((p) => p.id !== g).map((p) => { const d = S.adiv[p.id] != null ? Math.abs(S.rev - S.adiv[p.id]) : null; return `<div class="tm-res"><span>${ctx.ficha(p)} ${p.id === yoId ? "Tú" : esc(p.nombre)}</span><span>${d == null ? "no contestó" : `${etiqueta(d)} · a ${d}`}</span><b>+${(S.ultPts || {})[p.id] ?? 0}</b></div>`; }).join("");
          abajo = `<div class="tm-leyenda"><i style="background:#d6293f"></i>4 <i style="background:#ffb300"></i>3 <i style="background:#ffe08a"></i>2 <i style="background:#fff"></i>1 punto</div>
            <div class="tm-resul">${filas}<div class="tm-res guia"><span>${ctx.ficha(J.find((p) => p.id === g))} Guía</span><span>media del grupo</span><b>+${S.ganaGuia || 0}</b></div></div>
            ${sig ? `<button class="btn grande tomate" id="tm-sig">▶ Siguiente ronda: soy el guía</button>` : `<p class="tm-info">Ahora será guía ${esc(nombre(guiaDe(S.r + 1)))}…</p>`}`;
        }
        el.innerHTML = `<div class="tm">
          <div class="tm-info">${ph}</div><div class="tm-tabla">${tabla}</div>
          <svg class="tm-dial" viewBox="0 0 300 165">${dd.s}${agujas}</svg>
          <div class="tm-ext"><span>${esc(dd.izq)}</span><span>${esc(dd.der)}</span></div>
          ${abajo}</div>`;
        const rng = el.querySelector("#tm-rng");
        if (rng) {
          rng.oninput = () => { S.mio = +rng.value; const [x, y] = MED(S.mio), a = el.querySelector("#tm-aguja"); a.setAttribute("x2", x.toFixed(1)); a.setAttribute("y2", y.toFixed(1)); const ok = el.querySelector("#tm-ok"); if (ok && S.adiv[yoId] != null && S.adiv[yoId] !== S.mio) ok.textContent = "Confirmar el cambio"; };
          rng.onchange = guardar;
        }
        const ok = el.querySelector("#tm-ok");
        if (ok) ok.onclick = () => { S.adiv[yoId] = S.mio ?? 50; guardar(); ctx.enviar({ t: "adivino", r: S.r, v: S.adiv[yoId] }); ctx.sonido.bien(); ctx.vibrar(20); pintar(); };
        const rv = el.querySelector("#tm-rev"); if (rv) rv.onclick = reveal;
        const sg = el.querySelector("#tm-sig"); if (sg) sg.onclick = () => nuevaRonda(S.r + 1);
      }
      function pintarFin() {
        const f = S.fin, ord = J.slice().sort((a, b) => (S.puntos[b.id] || 0) - (S.puntos[a.id] || 0));
        const yoGano = !f.empate && f.tops[0] === yoId;
        ctx.el.innerHTML = `<div class="fin tarjeta col"><div class="emoji-fin">${f.empate ? "🤝" : yoGano ? "🏆" : "🙃"}</div>
          <h2>${f.empate ? "¡Empate!" : yoGano ? "¡Has ganado!" : `Gana ${esc(nombre(f.tops[0]))}`}</h2>
          <p>${ord.map((p) => `${p.id === yoId ? "Tú" : esc(p.nombre)}: <b>${S.puntos[p.id] || 0}</b>`).join(" · ")}</p>
          <p class="peq">Marcador: ${NP === 2 ? `tú ${f.marcador.yo} · ${esc(nombre(J.find((p) => p.id !== yoId).id))} ${f.marcador.el}` : J.map((p) => `${p.id === yoId ? "tú" : esc(p.nombre)} ${f.marcador[p.id] || 0}`).join(" · ")}</p>
          <button class="btn grande tomate" id="tm-otra">🔁 Otra partida</button><button class="btn plano" id="tm-menu">Elegir otro juego</button></div>`;
        ctx.el.querySelector("#tm-otra").onclick = () => ctx.otraVez();
        ctx.el.querySelector("#tm-menu").onclick = () => ctx.menu();
      }
      pintar();
      return () => { vivo = false; };
    },
  });
})();
