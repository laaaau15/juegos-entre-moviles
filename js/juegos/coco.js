/* ============================================================
   ¿Qué tengo en el coco? — uno se pone el móvil en la frente y
   adivina la palabra con las pistas de los demás, que la ven en
   SUS móviles. De 2 a 4 jugadores (no hay modo solitario).
   ============================================================ */
(function () {
  "use strict";
  // "Texto|emoji" -> se ve el emoji grande; "Texto|@Título" -> foto de Wikipedia; "Texto" a secas -> solo palabra
  const E = (l) => l.split(",").map((x) => x.trim());
  const CATS = {
    animales: E("León|🦁, Jirafa|🦒, Pingüino|🐧, Elefante|🐘, Cocodrilo|🐊, Mono|🐒, Delfín|🐬, Canguro|🦘, Camaleón|🦎, Pulpo|🐙, Búho|🦉, Tortuga|🐢, Cebra|🦓, Oso polar|🐻‍❄️, Flamenco|🦩, Murciélago|🦇, Caracol|🐌, Tiburón|🦈, Loro|🦜, Erizo|🦔, Hormiga|🐜, Cangrejo|🦀, Rinoceronte|🦏, Mariposa|🦋, Gallina|🐔, Burro|🫏, Ardilla|🐿️, Foca|🦭, Lobo|🐺, Avestruz|🦤, Medusa|🪼, Pavo real|🦚, Hipopótamo|🦛, Zorro|🦊, Abeja|🐝, Cerdo|🐷, Vaca|🐄, Pato|🦆, Conejo|🐰, Ballena|🐋"),
    comida: E("Pizza|🍕, Hamburguesa|🍔, Sushi|🍣, Tortilla de patatas|🍳, Paella|🥘, Helado|🍦, Palomitas|🍿, Plátano|🍌, Sandía|🍉, Chocolate|🍫, Patatas fritas|🍟, Tarta|🎂, Pulpo a la gallega|🐙, Churros|🥐, Taco|🌮, Aguacate|🥑, Zanahoria|🥕, Queso|🧀, Huevo frito|🍳, Sopa|🍲, Donut|🍩, Piña|🍍, Fresas|🍓, Pan|🍞, Café|☕, Cerveza|🍺, Jamón|🍖, Espaguetis|🍝, Croquetas|🧆, Gazpacho|🍅"),
    cosas: E("Paraguas|☂️, Nevera|🧊, Bicicleta|🚲, Gafas de sol|🕶️, Cepillo de dientes|🪥, Reloj|⌚, Escalera|🪜, Cometa|🪁, Linterna|🔦, Aspiradora, Globo|🎈, Tijeras|✂️, Mochila|🎒, Espejo|🪞, Cafetera|☕, Patinete|🛴, Calcetín|🧦, Microondas, Piano|🎹, Maleta|🧳, Tobogán, Vela|🕯️, Pelota|⚽, Peluca, Bufanda|🧣, Colchón|🛏️, Ventilador, Cremallera, Guitarra|🎸, Cuchara|🥄, Corbata|👔, Lápiz|✏️, Cámara de fotos|📷, Silla de ruedas|🦽, Corona|👑, Tienda de campaña|⛺, Cohete|🚀, Brújula|🧭"),
    ciudades: E("Madrid|@Madrid, Barcelona|@Barcelona, Sevilla|@Sevilla, Valencia|@Valencia, París|@París, Londres|@Londres, Roma|@Roma, Nueva York|@Nueva York, Tokio|@Tokio, Venecia|@Venecia, Ámsterdam|@Ámsterdam, Lisboa|@Lisboa, Berlín|@Berlín, Dubái|@Dubái, Río de Janeiro|@Río de Janeiro, El Cairo|@El Cairo, Estambul|@Estambul, Bangkok|@Bangkok, Sídney|@Sídney, Buenos Aires|@Buenos Aires, Ciudad de México|@Ciudad de México, Las Vegas|@Las Vegas, Moscú|@Moscú, Praga|@Praga, Atenas|@Atenas, Granada|@Granada, Bilbao|@Bilbao, Santiago de Compostela|@Santiago de Compostela, San Francisco|@San Francisco, Los Ángeles|@Los Ángeles, Pekín|@Pekín, Marrakech|@Marrakech, Viena|@Viena, Miami|@Miami, Toledo|@Toledo, Málaga|@Málaga, Palma de Mallorca|@Palma de Mallorca"),
    lugares: E("Torre Eiffel|@Torre Eiffel, Muralla China|@Gran Muralla China, Coliseo|@Coliseo, Sagrada Familia|@Sagrada Familia, Taj Mahal|@Taj Mahal, Estatua de la Libertad|@Estatua de la Libertad, Machu Picchu|@Machu Picchu, Pirámides de Egipto|@Pirámides de Egipto, Alhambra|@Alhambra, Big Ben|@Big Ben, Cristo Redentor|@Cristo Redentor, Playa|🏖️, Gimnasio|🏋️, Cine|🎬, Aeropuerto|✈️, Supermercado|🛒, Biblioteca|📚, Hospital|🏥, Zoo|🦁, Discoteca|🪩, Granja|🚜, Castillo|🏰, Circo|🎪, Piscina|🏊, Camping|⛺, Desierto|🏜️, Selva|🌴, Colegio|🏫, Museo|🏛️, Estadio|🏟️"),
    pelis: E("Titanic, El Rey León, Toy Story, Harry Potter, Frozen, Shrek, Los Vengadores, Star Wars, Jurassic Park, Buscando a Nemo, El Padrino, Matrix, Barbie, Up, Coco, Aladdín, Spider-Man, Batman, Titanic, La casa de papel, Stranger Things, Los Simpson, Friends, Juego de tronos, Breaking Bad, El Señor de los Anillos, Los Increíbles, Mi villano favorito, Cars, Ratatouille, Wall-E, Enredados, Vaiana, Pesadilla antes de Navidad, Cenicienta, La Bella y la Bestia, Pinocho, Lo que el viento se llevó, Squid Game, Wednesday, Bob Esponja, Pokémon, Dragon Ball, Naruto, Mario Bros, Fortnite, Minecraft"),
    cosasdehacer: E("Bailar|💃, Roncar|😴, Ir de compras|🛍️, Hacer surf|🏄, Estornudar|🤧, Cocinar|🍳, Pescar|🎣, Dormir la siesta|🛌, Lavarse los dientes|🪥, Montar a caballo|🏇, Hacer yoga|🧘, Cantar en la ducha|🚿, Jugar al fútbol|⚽, Conducir|🚗, Esquiar|⛷️, Dar un abrazo|🤗, Tocar la guitarra|🎸, Pintar un cuadro|🎨, Hacer una tarta|🎂, Tender la ropa, Planchar, Hacer cola, Llorar de risa|😂, Hacer un selfie|🤳, Volar en avión|✈️, Bucear|🤿, Hacer la maleta|🧳, Contar chistes, Jugar al escondite, Vestirse"),
  };
  const famosos = () => { const o = []; ["futbol", "musica", "cine", "deporte", "influencers", "tele", "actuales"].forEach((k) => ((window.FAMOSOS || {})[k] ? window.FAMOSOS[k].lista.split("\n").forEach((l) => { const p = l.split("|"); if (p[0].trim()) o.push(p[0].trim() + "|@" + (p[2] || p[0]).trim()); }) : 0)); return o; };
  const lista = (cat) => (cat === "famosos" ? famosos() : cat === "mezcla" ? [].concat(famosos().sort(() => Math.random() - 0.5).slice(0, 30), CATS.animales, CATS.comida, CATS.cosas, CATS.ciudades, CATS.lugares, CATS.pelis, CATS.cosasdehacer) : CATS[cat]) || [];
  const NOMCAT = { mezcla: "Mezcla de todo", famosos: "Famosos (con foto)", animales: "Animales", comida: "Comida", ciudades: "Ciudades (con foto)", lugares: "Lugares y monumentos", cosas: "Cosas", pelis: "Pelis, series y juegos", cosasdehacer: "Cosas que se hacen" };
  const parse = (x) => { const [t, m] = x.split("|"); return { t, e: m && !m.startsWith("@") ? m : "", w: m && m.startsWith("@") ? m.slice(1) : "" }; };
  /* fotos: misma caché y misma fuente que Quién es quién (Wikipedia en español, imágenes libres) */
  const FOTOS = App.util.LS.get("jm_fotos_v1", {});
  async function cargarFotos(titulos, alTerminar) {
    const API = "https://es.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1";
    const faltan = [...new Set(titulos)].filter((t) => !(t in FOTOS));
    for (let i = 0; i < faltan.length; i += 50) {
      const lote = faltan.slice(i, i + 50);
      try {
        const r = await fetch(API + "&prop=pageimages|pageprops&ppprop=disambiguation&piprop=thumbnail|name&pithumbsize=400&pilimit=50&titles=" + encodeURIComponent(lote.join("|")));
        if (!r.ok) continue;
        const j = await r.json(), q = j.query || {}, paso = {}, pags = {};
        (q.normalized || []).concat(q.redirects || []).forEach((x) => (paso[x.from] = x.to));
        (q.pages || []).forEach((pg) => (pags[pg.title] = pg));
        lote.forEach((t) => { let u = t, n = 0; while (paso[u] && n++ < 4) u = paso[u]; const pg = pags[u]; FOTOS[t] = pg && !pg.missing && !pg.pageprops && pg.thumbnail ? { s: pg.thumbnail.source, f: pg.pageimage } : 0; });
      } catch (e) {}
    }
    try { const f = App.util.LS.get("jm_fotos_v1", {}); Object.assign(f, FOTOS); App.util.LS.set("jm_fotos_v1", f); } catch (e) {}
    if (alTerminar) alTerminar();
  }
  const TIEMPO = 60, CUENTA = 3;

  App.util.css("coco", `
.co{display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;flex:1;width:100%;text-align:center}
.co-t{font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);font-size:1.1rem}
.co-gr{font-size:2.6rem;font-weight:800;line-height:1.05;color:#2a1b3d;word-break:break-word;padding:4px 8px}
.co-palabra{background:#fff;border-radius:24px;box-shadow:0 6px 0 rgba(42,27,61,.2);padding:26px 14px;width:100%;min-height:150px;display:flex;align-items:center;justify-content:center}
.co-frente .g{font-size:6rem;line-height:1}
.co-frente .n{font-size:1.4rem;font-weight:800}
.co-acc{display:flex;gap:10px;width:100%}
.co-card{position:relative;flex:1;width:100%;min-height:330px;border-radius:28px;overflow:hidden;background:linear-gradient(150deg,#7a5cc9,#e0314b);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;box-shadow:inset 0 -8px 0 rgba(0,0,0,.2),0 8px 0 rgba(42,27,61,.25);transition:background .15s}
.co-card .co-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.co-card .co-emo{position:absolute;inset:0 0 28% 0;display:flex;align-items:center;justify-content:center;font-size:8.5rem;filter:drop-shadow(0 8px 6px rgba(0,0,0,.3))}
.co-pal{position:relative;width:100%;padding:14px 10px 18px;font-size:2.7rem;font-weight:800;line-height:1;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35);background:linear-gradient(0deg,rgba(20,10,40,.82),rgba(20,10,40,0));text-align:center;word-break:break-word}
.co-pal.largo{font-size:2rem}
.co-card.ok{background:linear-gradient(150deg,#1fae6b,#7be0a8)}.co-card.no{background:linear-gradient(150deg,#e0314b,#ff8a5c)}
.co-flash{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:2.4rem;font-weight:800;color:#fff;background:rgba(31,174,107,.82);text-shadow:0 3px 0 rgba(0,0,0,.3)}
.co-card.no .co-flash{background:rgba(224,49,75,.82)}
.co-sug{color:#fff;font-weight:700;font-size:.85rem;margin:0;text-shadow:0 2px 0 rgba(42,27,61,.3)}
.co-acc.peq .btn{min-height:40px;font-size:.9rem;margin:0}
.co-cr{font-size:6rem;font-weight:800;color:#fff;text-shadow:0 4px 0 rgba(42,27,61,.3)}
.co-hud{display:flex;gap:10px;align-items:center;justify-content:center;font-weight:800}
.co-hud b{background:#fff;border-radius:14px;padding:4px 12px;font-size:1.2rem}
`);

  App.registrar({
    id: "coco",
    nombre: "¿Qué tengo en el coco?",
    icono: "🤔",
    color: "linear-gradient(140deg,#7a5cc9,#ffc93c)",
    desc: "Móvil en la frente: adivina la foto o palabra que ven los demás.",
    jugadores: [2, 4],
    reglas: [
      "Por turnos, uno hace de <b>adivinador</b>: se pone el móvil en la <b>frente</b>, con la pantalla hacia los demás (no la puede ver).",
      "Los otros jugadores ven la palabra o la foto <b>en la pantalla de su frente</b> (y en sus propios móviles) y le dan pistas hablando: sin decir la palabra ni palabras de la misma familia.",
      "Cuando el adivinador acierta, alguien pulsa <b>¡Acertó!</b>. Si se atasca, se pulsa <b>Pasar</b> y sale otra palabra.",
      "Cada ronda dura <b>60 segundos</b>. Cada acierto suma 1 punto al adivinador.",
      "Con el móvil en vertical en la frente: <b>inclínalo hacia abajo</b> si aciertas o <b>hacia arriba</b> para pasar. Los demás también pueden pulsar los botones en su móvil.",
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
      let vivo = true, tick = null, flash = 0, flashOk = true, inclinado = null, base = null, enfria = 0;

      const palabras = () => {
        const base = Array.from(new Set(lista(ctx.config.cat))), libres = base.filter((p) => !(S.usadas || []).includes(p));
        return (libres.length >= 25 ? libres : base).sort(() => Math.random() - 0.5).slice(0, 40);
      };
      const titulos = () => lista(ctx.config.cat).map(parse).filter((x) => x.w).map((x) => x.w);
      cargarFotos(titulos(), () => { if (vivo && S.fase === "juego") pintar(); });
      function empezarRonda() {
        const r = S.r + 1, pals = palabras();
        aplicaRonda(r, pals);
        ctx.enviar({ t: "ronda", r, pals });
      }
      function aplicaRonda(r, pals) {
        base = null; enfria = 0; S.r = r; S.pals = pals; S.k = 0; S.ac = 0; S.fase = "juego"; S.t0 = Date.now() + CUENTA * 1000;
        guardar(); ctx.sonido.turno(); pintar();
      }
      function gesto(k, ok, local) {
        if (S.fase !== "juego" || k !== S.k || Date.now() < S.t0) return;
        if (ok) { S.ac++; ctx.sonido.bien(); ctx.vibrar(25); } else ctx.sonido.toc();
        S.usadas = (S.usadas || []).concat(S.pals[S.k]).slice(-120);
        flash = Date.now() + 700; flashOk = ok; setTimeout(() => { if (vivo && S.fase === "juego") pintar(); }, 720);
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
      // inclinación: abajo = acierto, arriba = pasar (con el móvil en vertical en la frente)
      function onTilt(ev) {
        if (S.fase !== "juego" || guiaDe(S.r) !== yoId || Date.now() < S.t0 + 400 || ev.beta == null) return;
        if (base == null) base = ev.beta;
        const d = ev.beta - base, ahora = Date.now();
        if (Math.abs(d) < 18) { enfria = 0; return; }
        if (enfria || ahora < flash) return;
        enfria = 1;
        gesto(S.k, d > 0, true);
      }
      window.addEventListener("deviceorientation", onTilt);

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
          const b = el("#co-ya"); if (b) b.onclick = async () => { try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {} base = null; empezarRonda(); };
          return;
        }
        // fase juego
        const antes = Date.now() < S.t0;
        if (antes) { ctx.el.innerHTML = `<div class="co"><div class="co-t">${soyG ? "¡Ponte el móvil en la frente!" : `Prepárate para dar pistas a ${esc(nombre(g))}`}</div><div class="co-cr" id="co-cr">${Math.ceil((S.t0 - Date.now()) / 1000)}</div></div>`; return; }
        const w = parse(S.pals[S.k] || "—"), foto = w.w && FOTOS[w.w] ? FOTOS[w.w].s : "";
        const fl = Date.now() < flash;
        const tarjeta = `<div class="co-card ${fl ? (flashOk ? "ok" : "no") : ""}">${foto ? `<img class="co-img" src="${foto}" alt="">` : w.e ? `<div class="co-emo">${w.e}</div>` : ""}
          <div class="co-pal ${w.t.length > 14 ? "largo" : ""}">${esc(w.t)}</div>${fl ? `<div class="co-flash">${flashOk ? "✅ ¡Correcto!" : "⏭ Pasamos"}</div>` : ""}</div>`;
        const hud = `<div class="co-hud">⏱ <b id="co-t">${restante()}</b> ✅ <b>${S.ac}</b></div>`;
        if (soyG) {
          ctx.el.innerHTML = `<div class="co">${hud}${tarjeta}<p class="co-sug">Inclina el móvil <b>hacia abajo</b> si aciertas, <b>hacia arriba</b> para pasar</p>
            <div class="co-acc peq"><button class="btn mini crece" id="co-pasa">⏭ Pasar</button><button class="btn mini menta crece" id="co-ok">✅ Acerté</button></div></div>`;
        } else {
          ctx.el.innerHTML = `<div class="co">${hud}<div class="co-t">Dale pistas a ${esc(nombre(g))} (¡sin decir la palabra!)</div>${tarjeta}
            <div class="co-acc"><button class="btn grande crece" id="co-pasa">⏭ Pasar</button><button class="btn grande tomate crece" id="co-ok">✅ ¡Acertó!</button></div></div>`;
        }
        el("#co-ok").onclick = () => gesto(S.k, true, true);
        el("#co-pasa").onclick = () => gesto(S.k, false, true);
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
      return () => { vivo = false; clearInterval(tick); window.removeEventListener("deviceorientation", onTilt); };
    },
  });
})();
