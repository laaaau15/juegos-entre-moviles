/* ============================================================
   Quién es quién de famosos
   - Los dos móviles ven el mismo tablero (lo sortea quien elige
     el juego, sin repetir los famosos de las últimas partidas).
   - Cada móvil sortea su propio personaje secreto.
   - Las preguntas se hacen en voz alta; el móvil sirve para bajar
     cartas, pasar el turno y decir «¡Ya lo sé!».
   ============================================================ */
(function () {
  "use strict";
  const { LS } = App.util;

  function grupo(clave) {
    const g = window.FAMOSOS[clave];
    return g.lista.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const [n, q] = l.split("|");
      return [n.trim(), (q || "").trim(), clave];
    });
  }
  function mezclar(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const COLOR_TARJETA = ["#ffd9cf", "#fff0c2", "#c9f2e6", "#d6e0ff", "#eadcff", "#ffd9e8"];
  function colorDe(nombre) { let s = 0; for (const c of nombre) s = (s * 31 + c.charCodeAt(0)) >>> 0; return COLOR_TARJETA[s % COLOR_TARJETA.length]; }
  function iniciales(n) {
    const p = n.replace(/\(.*?\)/g, "").replace(/[^\p{L}\s.-]/gu, " ").split(/\s+/).filter((x) => x && x[0] === x[0].toUpperCase());
    return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
  }

  App.util.css("quien", `
.q-secreto{padding:10px 12px}
.cara{display:inline-flex;align-items:center;justify-content:center;position:relative;width:52px;height:52px;border-radius:50%;border:2.5px solid var(--tinta);font-weight:800;font-size:1.2rem;flex:none}
.cara.grande{width:60px;height:60px;font-size:1.4rem}
.cara i{position:absolute;right:-6px;bottom:-4px;font-style:normal;font-size:.8rem;background:var(--blanco);border:2px solid var(--tinta);border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center}
.q-tablero{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
@media (min-width:480px){.q-tablero{grid-template-columns:repeat(4,1fr)}}
.qc{font:inherit;color:var(--tinta);background:var(--blanco);border:2.5px solid var(--tinta);border-radius:12px;box-shadow:3px 3px 0 var(--tinta);padding:9px 5px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;text-align:center;min-height:128px;transition:transform .15s,opacity .15s,box-shadow .15s;position:relative}
.qc b{font-size:.86rem;line-height:1.1}
.qc small{font-size:.68rem;opacity:.7;line-height:1.15}
.qc.baja{opacity:.33;transform:scale(.93) rotate(-2deg);box-shadow:none;background:var(--papel2)}
.qc.baja::after{content:"";position:absolute;left:12%;right:12%;top:50%;border-top:3px solid var(--tomate);transform:rotate(-20deg)}
.q-tablero.eligiendo .qc:not(.baja){animation:late 1.2s infinite;outline:3px dashed var(--tomate);outline-offset:2px}
.q-botones{position:sticky;bottom:0;display:flex;flex-direction:column;gap:10px;padding:14px 0 calc(6px + var(--sa-b));background:linear-gradient(transparent,var(--papel) 22%)}
.q-final{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center}
.q-final .qc{margin-top:4px;cursor:default}
`);

  App.registrar({
    id: "quien",
    nombre: "Quién es quién",
    icono: "🕵️",
    color: "#ffd9cf",
    desc: "De famosos. Preguntad en voz alta y bajad caras.",
    opciones: [
      { id: "grupo", nombre: "Famosos de…", valores: [["mezcla", "🎲 De todo"], ["futbol", "⚽ Fútbol"], ["musica", "🎤 Música"], ["cine", "🎬 Cine y tele"], ["deporte", "🏅 Otros deportes"], ["historia", "📜 Historia y ciencia"]] },
      { id: "n", nombre: "Tamaño del tablero", valores: [[24, "24 caras"], [16, "16 (rápida)"], [30, "30 (larga)"]] },
    ],
    preparar(op) {
      const claves = op.grupo === "mezcla" || !window.FAMOSOS[op.grupo] ? Object.keys(window.FAMOSOS) : [op.grupo];
      const todos = claves.flatMap(grupo);
      const n = Math.min(+op.n || 24, todos.length);
      // Los personajes van rotando: primero los que no han salido hace poco
      const vistos = LS.get("jm_quien_vistos", []);
      const frescos = mezclar(todos.filter((p) => !vistos.includes(p[0])));
      const repes = mezclar(todos.filter((p) => vistos.includes(p[0])));
      let elegidos = frescos.concat(repes).slice(0, n);
      if (op.grupo === "mezcla") elegidos.sort((a, b) => claves.indexOf(a[2]) - claves.indexOf(b[2]));
      else mezclar(elegidos);
      LS.set("jm_quien_vistos", vistos.filter((v) => !elegidos.some((e) => e[0] === v)).concat(elegidos.map((e) => e[0])).slice(-160));
      return { personajes: elegidos };
    },

    iniciar(ctx) {
      const P = ctx.config.personajes;
      const esc = ctx.esc;
      const nombreRival = ctx.rival.nombre || "Tu rival";
      let S = ctx.estado || {
        secreto: Math.floor(Math.random() * P.length),
        bajadas: P.map(() => false),
        turno: ctx.empiezoYo ? "yo" : "el",
        ronda: 1,
        fase: "juego", // juego | eligiendo | esperando | fin
        fin: null,     // {gano, porQue, suSecreto, marcador}
        verSecreto: true,
      };
      // marcar como vistos también en el móvil que no eligió
      const vistos = LS.get("jm_quien_vistos", []);
      LS.set("jm_quien_vistos", vistos.filter((v) => !P.some((p) => p[0] === v)).concat(P.map((p) => p[0])).slice(-160));

      const guardar = () => ctx.guardar(S);
      guardar();

      function carta(p, i, extra) {
        const g = window.FAMOSOS[p[2]] || {};
        return `<button class="qc ${S.bajadas[i] ? "baja" : ""} ${extra || ""}" data-i="${i}" aria-pressed="${S.bajadas[i]}" aria-label="${esc(p[0])}">
          <span class="cara" style="background:${colorDe(p[0])}">${esc(iniciales(p[0]))}<i>${g.icono || ""}</i></span>
          <b>${esc(p[0])}</b><small>${esc(p[1])}</small></button>`;
      }

      function pintar() {
        if (S.fase === "fin") return pintarFin();
        const quedan = S.bajadas.filter((b) => !b).length;
        const mio = S.turno === "yo";
        const eligiendo = S.fase === "eligiendo";
        const yo = P[S.secreto];
        ctx.el.innerHTML = `
          <div class="turno ${mio ? "mio" : "suyo"}">${
            S.fase === "esperando" ? `⏳ Esperando a que ${esc(nombreRival)} lo compruebe…`
            : eligiendo ? "👆 Toca quién crees que es"
            : mio ? "🗣️ Te toca preguntar" : `👂 Pregunta ${esc(nombreRival)}`}</div>
          <div class="q-secreto tarjeta">
            <div class="fila"><span class="peq">Tu personaje secreto</span><div class="crece"></div><button class="btn mini" id="q-ver">${S.verSecreto ? "🙈 Tapar" : "👁️ Ver"}</button></div>
            ${S.verSecreto ? `<div class="fila" style="margin-top:6px"><span class="cara grande" style="background:${colorDe(yo[0])}">${esc(iniciales(yo[0]))}</span><div><b style="font-size:1.25rem">${esc(yo[0])}</b><br><span class="peq">${esc(yo[1])}</span></div></div>`
              : `<p class="peq" style="margin:8px 0 0">Tapado para que nadie lo vea.</p>`}
          </div>
          <p class="peq centro" style="margin:10px 0 6px">${eligiendo ? "Si fallas, pierdes la partida." : `Te quedan ${quedan} de ${P.length}. Toca una cara para bajarla o levantarla.`}</p>
          <div class="q-tablero ${eligiendo ? "eligiendo" : ""}">${P.map((p, i) => carta(p, i)).join("")}</div>
          <div class="q-botones">
            ${eligiendo ? `<button class="btn grande" id="q-cancel">Cancelar</button>`
              : mio ? `<button class="btn mostaza" id="q-pasa">✅ Ya he preguntado: pasa turno</button><button class="btn tomate" id="q-se">💡 ¡Ya lo sé!</button>`
              : S.fase === "juego" ? `<p class="peq centro" style="margin:0">Contesta en voz alta. Cuando ${esc(nombreRival)} pase el turno, te tocará a ti.</p>` : ""}
          </div>`;
        enlazar();
      }

      function enlazar() {
        const $ = (s) => ctx.el.querySelector(s);
        $("#q-ver").onclick = () => { S.verSecreto = !S.verSecreto; guardar(); pintar(); };
        ctx.el.querySelectorAll(".qc").forEach((b) => (b.onclick = async () => {
          const i = +b.dataset.i;
          if (S.fase === "eligiendo") {
            const ok = await ctx.confirmar(`¿Seguro que es ${P[i][0]}?`, "¡Sí, es este!", "No");
            if (!ok) return;
            S.fase = "esperando"; guardar();
            ctx.enviar({ t: "adivina", i, mio: S.secreto });
            pintar();
            return;
          }
          if (S.fase !== "juego") return;
          S.bajadas[i] = !S.bajadas[i];
          ctx.sonido.toc(); ctx.vibrar(12);
          guardar();
          b.classList.toggle("baja", S.bajadas[i]);
          b.setAttribute("aria-pressed", S.bajadas[i]);
          const q = ctx.el.querySelector(".q-tablero").previousElementSibling;
          if (q) q.textContent = `Te quedan ${S.bajadas.filter((x) => !x).length} de ${P.length}. Toca una cara para bajarla o levantarla.`;
        }));
        const pasa = $("#q-pasa");
        if (pasa) pasa.onclick = () => { S.turno = "el"; guardar(); ctx.enviar({ t: "turno" }); pintar(); };
        const se = $("#q-se");
        if (se) se.onclick = () => { S.fase = "eligiendo"; guardar(); pintar(); };
        const c = $("#q-cancel");
        if (c) c.onclick = () => { S.fase = "juego"; guardar(); pintar(); };
      }

      function terminar(gano, porQue, suSecreto) {
        S.fase = "fin";
        S.fin = { gano, porQue, suSecreto, marcador: ctx.marcador(gano) };
        guardar();
        if (gano) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); } else { ctx.sonido.pierde(); ctx.vibrar(200); }
        pintar();
      }

      function pintarFin() {
        const f = S.fin, yo = P[S.secreto], su = P[f.suSecreto] || ["?", ""];
        ctx.el.innerHTML = `
          <div class="fin tarjeta col">
            <div class="emoji-fin">${f.gano ? "🏆" : "🙃"}</div>
            <h2>${f.gano ? "¡Has ganado!" : `Gana ${esc(nombreRival)}`}</h2>
            <p>${esc(f.porQue)}</p>
            <div class="q-final">
              <div><span class="peq">El tuyo era</span>${carta(yo, S.secreto, "fija")}</div>
              <div><span class="peq">El de ${esc(nombreRival)} era</span>${carta(su, f.suSecreto, "fija")}</div>
            </div>
            <p class="peq">Marcador: tú ${f.marcador.yo} · ${esc(nombreRival)} ${f.marcador.el}</p>
            <button class="btn grande tomate" id="q-otra">🔁 Otra partida (famosos nuevos)</button>
            <button class="btn plano" id="q-menu">Elegir otro juego</button>
          </div>`;
        ctx.el.querySelector("#q-otra").onclick = () => ctx.otraVez();
        ctx.el.querySelector("#q-menu").onclick = () => ctx.menu();
      }

      ctx.alRecibir((m) => {
        if (m.t === "turno") {
          if (S.fase === "fin") return;
          S.turno = "yo"; S.ronda++; guardar();
          ctx.sonido.turno(); ctx.vibrar(60);
          pintar();
        } else if (m.t === "adivina") {
          if (S.fase === "fin") return;
          const ok = m.i === S.secreto;
          ctx.enviar({ t: "resultado", ok, secreto: S.secreto, dijo: m.i });
          terminar(!ok, ok ? `${nombreRival} ha adivinado tu personaje: ${P[S.secreto][0]}.` : `${nombreRival} ha dicho ${P[m.i][0]} y no era.`, m.mio);
        } else if (m.t === "resultado") {
          if (S.fase === "fin") return;
          terminar(m.ok, m.ok ? `¡Era ${P[m.secreto][0]}!` : `No era ${P[m.dijo][0]}: era ${P[m.secreto][0]}.`, m.secreto);
        }
      });

      pintar();
    },
  });
})();
