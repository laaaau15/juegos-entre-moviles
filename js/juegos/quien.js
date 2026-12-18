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
      const [n, q, t] = l.split("|");
      return [n.trim(), (q || "").trim(), clave, (t || "").trim()];
    });
  }
  function mezclar(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const COLOR_TARJETA = ["#ffd9cf", "#fff0c2", "#c9f2e6", "#d6e0ff", "#eadcff", "#ffd9e8"];
  function colorDe(nombre) { let s = 0; for (const c of nombre) s = (s * 31 + c.charCodeAt(0)) >>> 0; return COLOR_TARJETA[s % COLOR_TARJETA.length]; }
  function iniciales(n) {
    const p = n.replace(/\(.*?\)/g, "").replace(/[^\p{L}\s.-]/gu, " ").split(/\s+/).filter((x) => x && x[0] === x[0].toUpperCase());
    return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
  }

  /* ---------- Fotos: la imagen principal de cada famoso en es.wikipedia.org
     (en la Wikipedia en español todas las fotos son libres, de Wikimedia Commons).
     Se piden al empezar la partida y se guardan en el móvil. ---------- */
  const FOTOS = LS.get("jm_fotos_v1", {}); // título -> {s: miniatura, f: archivo} | 0 (sin foto)
  const titulo = (p) => p[3] || p[0];
  const API = "https://es.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1";
  async function cargarFotos(P) {
    const faltan = [...new Set(P.map(titulo))].filter((t) => !(t in FOTOS));
    for (let i = 0; i < faltan.length; i += 50) {
      const lote = faltan.slice(i, i + 50);
      try {
        const r = await fetch(API + "&prop=pageimages|pageprops&ppprop=disambiguation&piprop=thumbnail|name&pithumbsize=320&pilimit=50&titles=" + encodeURIComponent(lote.join("|")));
        if (!r.ok) continue;
        const j = await r.json(), q = j.query || {};
        const paso = {};
        (q.normalized || []).concat(q.redirects || []).forEach((x) => (paso[x.from] = x.to));
        const pags = {};
        (q.pages || []).forEach((pg) => (pags[pg.title] = pg));
        lote.forEach((t) => {
          let u = t, n = 0;
          while (paso[u] && n++ < 4) u = paso[u];
          const pg = pags[u];
          FOTOS[t] = pg && !pg.missing && !pg.pageprops && pg.thumbnail ? { s: pg.thumbnail.source, f: pg.pageimage } : 0;
        });
      } catch (e) { /* sin internet: se quedan las iniciales */ }
    }
    LS.set("jm_fotos_v1", FOTOS);
  }
  const quitarHTML = (h) => { const d = document.createElement("div"); d.innerHTML = h || ""; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
  async function creditos(P, ctx) {
    const con = P.filter((p) => FOTOS[titulo(p)]);
    const info = {};
    const archivos = [...new Set(con.map((p) => FOTOS[titulo(p)].f))];
    for (let i = 0; i < archivos.length; i += 50) {
      try {
        const r = await fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles=" +
          encodeURIComponent(archivos.slice(i, i + 50).map((f) => "File:" + f).join("|")));
        const j = await r.json(), q = j.query || {};
        const paso = {};
        (q.normalized || []).forEach((x) => (paso[x.to] = x.from));
        (q.pages || []).forEach((pg) => {
          const m = (pg.imageinfo && pg.imageinfo[0] && pg.imageinfo[0].extmetadata) || {};
          const orig = (paso[pg.title] || pg.title).replace(/^File:/, "");
          info[orig] = { autor: quitarHTML(m.Artist && m.Artist.value), lic: m.LicenseShortName && m.LicenseShortName.value };
        });
      } catch (e) {}
    }
    const esc = ctx.esc;
    await ctx.dialogo(`<h3>📷 Fotos de esta partida</h3>
      <p class="peq">Imágenes libres de Wikimedia Commons, vía Wikipedia. Toca una para ver su página.</p>
      <div class="q-creditos">${con.map((p) => {
        const f = FOTOS[titulo(p)].f, x = info[f] || {};
        return `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f)}" target="_blank" rel="noopener"><b>${esc(p[0])}</b>: ${esc(x.autor || "autor en la página")}${x.lic ? " · " + esc(x.lic) : ""}</a>`;
      }).join("")}</div>`, [{ txt: "Cerrar", valor: 0 }]);
  }

  App.util.css("quien", `
.q-cab{display:flex;gap:10px;align-items:stretch;margin-bottom:10px}
.q-mio{flex:1;display:flex;gap:10px;align-items:center;background:#fff;border:0;border-radius:18px;padding:7px 12px 7px 7px;box-shadow:0 4px 0 rgba(42,27,61,.14);font:inherit;color:var(--tinta);text-align:left;cursor:pointer;min-width:0}
.q-mio .mini{width:50px;height:50px;border-radius:13px;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.1rem}
.q-mio .mini img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.q-mio .mini.tapada{background:repeating-linear-gradient(45deg,var(--lila) 0 8px,#b994ff 8px 16px);color:#fff;font-size:1.5rem}
.q-mio small{display:block;font-size:.72rem;opacity:.65;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.q-mio b{display:block;font-size:1.05rem;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q-quedan{background:var(--tinta);color:#fff;border-radius:18px;padding:6px 12px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 4px 0 rgba(42,27,61,.25);min-width:70px}
.q-quedan b{font-size:1.6rem;line-height:1}
.q-quedan small{font-size:.68rem;opacity:.8;font-weight:700}
.q-tablero{display:grid;grid-template-columns:repeat(var(--cols,4),1fr);gap:6px;perspective:900px}
.qc{position:relative;height:var(--alto,110px);border:0;padding:0;background:none;cursor:pointer;font:inherit;color:#fff}
.qc-in{position:absolute;inset:0;transition:transform .45s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d;display:block}
.qc.baja .qc-in{transform:rotateY(180deg)}
.qc-cara,.qc-dorso{position:absolute;inset:0;border-radius:12px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 3px 0 rgba(42,27,61,.22);display:block}
.qc-cara{background:var(--c,#ffd9e8);border:2.5px solid #fff}
.qc-cara img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}
.qc-cara .ini{position:absolute;inset:0 0 26% 0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.6rem;color:var(--tinta);opacity:.8}
.qc-cara .nom{position:absolute;left:0;right:0;bottom:0;padding:14px 3px 3px;background:linear-gradient(transparent,rgba(20,10,35,.85) 55%);font-size:.66rem;font-weight:800;line-height:1.05;text-align:center;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 1px 2px rgba(0,0,0,.5)}
.qc-cara .cat{position:absolute;top:2px;right:2px;font-size:.62rem;background:rgba(255,255,255,.9);border-radius:999px;width:18px;height:18px;display:flex;align-items:center;justify-content:center}
.qc-dorso{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#ff5c8a 0 9px,#ff7aa0 9px 18px);border:2.5px solid #fff;display:flex;align-items:center;justify-content:center}
.qc-dorso span{width:46%;aspect-ratio:1;border-radius:50%;background:#fff;color:#ff5c8a;font-weight:800;font-size:1.1rem;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(0,0,0,.12)}
.q-tablero.eligiendo .qc:not(.baja) .qc-cara{border-color:var(--mostaza);animation:elige 1s ease-in-out infinite}
@keyframes elige{50%{box-shadow:0 3px 0 rgba(42,27,61,.22),0 0 0 4px rgba(255,201,60,.7)}}
.q-botones{display:flex;gap:10px;padding:10px 0 2px}
.q-botones .btn{flex:1;padding:10px 8px;font-size:1rem;min-height:56px}
.q-aviso{flex:1;text-align:center;color:#fff;font-weight:700;font-size:.92rem;text-shadow:0 1px 0 rgba(42,27,61,.3);padding:8px 0}
.q-final{display:grid;grid-template-columns:1fr 1fr;gap:14px;text-align:center}
.q-final .qc{--alto:170px;display:block;width:100%;margin-top:6px;cursor:default}
.q-final .qc-cara .nom{font-size:.85rem}
.q-creditos{max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:6px;font-size:.82rem;-webkit-user-select:text;user-select:text}
.q-creditos a{color:var(--tinta);text-decoration:none;border-bottom:1px dashed rgba(42,27,61,.25);padding-bottom:4px}
.q-foto-cred{background:none;border:0;font:inherit;font-size:.78rem;text-decoration:underline;color:#fff;opacity:.9;padding:6px;cursor:pointer;align-self:center}
.fin .q-foto-cred{color:var(--tinta);opacity:.6}
`);

  App.registrar({
    id: "quien",
    nombre: "Quién es quién",
    icono: "🕵️",
    color: "linear-gradient(140deg,#ff5c8a,#ff9a5c)",
    desc: "De famosos. Preguntad en voz alta y bajad caras.",
    reglas: ["Cada uno tiene en secreto un famoso del tablero. Los dos tableros son iguales.", "Por turnos, haz en voz alta una pregunta de <b>sí o no</b>: «¿Es futbolista?», «¿Lleva gafas?», «¿Es español?»…", "Con la respuesta, <b>baja las caras</b> que ya no pueden ser (tócalas y se dan la vuelta). Luego pulsa <b>Pasar turno</b>.", "Cuando lo sepas, pulsa <b>¡Ya lo sé!</b> y toca la cara. Si aciertas, ganas. <b>Si fallas, pierdes.</b>", "Arriba ves tu personaje: tócalo para taparlo si alguien mira tu móvil."],
    opciones: [
      { id: "grupo", nombre: "Famosos de…", valores: [["mezcla", "🎲 De todo"], ["futbol", "⚽ Fútbol"], ["musica", "🎤 Música"], ["actuales", "🎞️ Cine y series de ahora"], ["cine", "🎬 Cine (clásicos)"], ["influencers", "📱 Influencers y streamers"], ["tele", "📺 Televisión y humor"], ["deporte", "🏅 Otros deportes"], ["historia", "📜 Historia y ciencia"]] },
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
      let vivo = true;

      const COLS = P.length > 24 ? 5 : 4;
      function frente(p) {
        const f = FOTOS[titulo(p)], g = window.FAMOSOS[p[2]] || {};
        const ini = `<span class="ini">${esc(iniciales(p[0]))}</span>`;
        // con foto no se ponen las iniciales; si la foto no carga, se cambian por ellas
        const img = f ? `<img src="${esc(f.s)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='${ini.replace(/"/g, "&quot;")}'">` : ini;
        return `<span class="qc-cara" style="--c:${colorDe(p[0])}">${img}<span class="cat">${g.icono || ""}</span><span class="nom">${esc(p[0])}</span></span>`;
      }
      function carta(p, i, fija) {
        const baja = !fija && S.bajadas[i];
        return `<button class="qc ${baja ? "baja" : ""}" data-i="${i}" aria-pressed="${!!baja}" aria-label="${esc(p[0])}, ${esc(p[1])}">
          <span class="qc-in">${frente(p)}<span class="qc-dorso"><span>?</span></span></span></button>`;
      }
      function mini(p) {
        if (!S.verSecreto) return `<span class="mini tapada">?</span>`;
        const f = FOTOS[titulo(p)];
        return f ? `<span class="mini"><img src="${esc(f.s)}" alt="" referrerpolicy="no-referrer"></span>` : `<span class="mini" style="background:${colorDe(p[0])}">${esc(iniciales(p[0]))}</span>`;
      }

      // Ajusta el alto de las caras para que el tablero entero quepa en la pantalla
      function ajustar() {
        const t = ctx.el.querySelector(".q-tablero"), bot = ctx.el.querySelector(".q-botones");
        if (!t) return;
        const filas = Math.ceil(P.length / COLS);
        const ancho = (t.clientWidth - 6 * (COLS - 1)) / COLS;
        const arriba = t.getBoundingClientRect().top + window.scrollY;
        const abajo = (bot ? bot.offsetHeight : 60) + 34;
        const libre = window.innerHeight - arriba - abajo;
        const alto = Math.floor((libre - 6 * (filas - 1)) / filas);
        t.style.setProperty("--alto", Math.max(Math.min(alto, ancho * 1.45), Math.min(ancho * 0.95, 72)) + "px");
      }
      const alRedimensionar = () => ajustar();
      window.addEventListener("resize", alRedimensionar);

      function pintar() {
        if (S.fase === "fin") return pintarFin();
        const quedan = S.bajadas.filter((b) => !b).length;
        const mio = S.turno === "yo";
        const eligiendo = S.fase === "eligiendo";
        const yo = P[S.secreto];
        ctx.el.innerHTML = `
          <div class="q-cab">
            <button class="q-mio" id="q-ver" aria-label="Tu personaje secreto (toca para tapar o ver)">${mini(yo)}
              <span style="min-width:0"><small>Tu personaje ${S.verSecreto ? "🙈" : "👁️"}</small><b>${S.verSecreto ? esc(yo[0]) : "Tapado"}</b></span></button>
            <div class="q-quedan" aria-label="Te quedan ${quedan}"><b id="q-n">${quedan}</b><small>quedan</small></div>
          </div>
          <div class="turno ${mio ? "mio" : "suyo"}">${
            S.fase === "esperando" ? `⏳ ${esc(nombreRival)} lo está comprobando…`
            : eligiendo ? "👆 ¿Quién es? Si fallas, pierdes"
            : mio ? "🗣️ Te toca preguntar" : `👂 Pregunta ${esc(nombreRival)}`}</div>
          <div class="q-tablero ${eligiendo ? "eligiendo" : ""}" style="--cols:${COLS}">${P.map((p, i) => carta(p, i)).join("")}</div>
          <div class="q-botones">
            ${eligiendo ? `<button class="btn" id="q-cancel">Cancelar</button>`
              : mio && S.fase === "juego" ? `<button class="btn mostaza" id="q-pasa">✅ Pasar turno</button><button class="btn tomate" id="q-se">💡 ¡Ya lo sé!</button>`
              : `<div class="q-aviso">${S.fase === "juego" ? "Contesta en voz alta y baja las caras que quieras." : ""}</div>`}
          </div>
          <button class="q-foto-cred" id="q-cred">📷 Créditos de las fotos · mantén pulsada una cara para ver quién es</button>`;
        enlazar();
        ajustar();
      }

      function enlazar() {
        const $ = (s) => ctx.el.querySelector(s);
        $("#q-cred").onclick = () => creditos(P, ctx);
        $("#q-ver").onclick = () => { S.verSecreto = !S.verSecreto; guardar(); pintar(); };
        ctx.el.querySelectorAll(".qc").forEach((b) => {
          b.oncontextmenu = (e) => { e.preventDefault(); const p = P[+b.dataset.i]; ctx.aviso(`${p[0]}: ${p[1]}`, 2200); };
          b.onclick = async () => {
            const i = +b.dataset.i;
            if (S.fase === "eligiendo") {
              if (S.bajadas[i]) { ctx.aviso("Esa cara está bajada"); return; }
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
            const n = $("#q-n"); if (n) n.textContent = S.bajadas.filter((x) => !x).length;
          };
        });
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
              <div><span class="peq">El tuyo era</span>${carta(yo, S.secreto, true)}</div>
              <div><span class="peq">El de ${esc(nombreRival)} era</span>${carta(su, f.suSecreto, true)}</div>
            </div>
            <p class="peq">Marcador: tú ${f.marcador.yo} · ${esc(nombreRival)} ${f.marcador.el}</p>
            <button class="btn grande tomate" id="q-otra">🔁 Otra partida (famosos nuevos)</button>
            <button class="btn plano" id="q-menu">Elegir otro juego</button>
            <button class="q-foto-cred" id="q-cred">📷 Créditos de las fotos</button>
          </div>`;
        ctx.el.querySelector("#q-cred").onclick = () => creditos(P, ctx);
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
      // las fotos llegan en segundo plano; cuando están, se vuelve a pintar
      const sinFoto = P.some((p) => !(titulo(p) in FOTOS));
      if (sinFoto) cargarFotos(P).then(() => { if (vivo && ctx.el.isConnected && S.fase !== "eligiendo") pintar(); });
      return () => { vivo = false; window.removeEventListener("resize", alRedimensionar); };
    },
  });
})();
