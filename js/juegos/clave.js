/* ============================================================
   Palabra en clave — hay una palabra secreta de 5 letras. Cada
   intento te dice cuántas letras están bien colocadas, cuántas
   están en la palabra pero en otro sitio y cuántas sobran; no te
   dice cuáles. Diseño propio. Solo, o carrera de 2 a 4 jugadores.
   ============================================================ */
(function () {
  "use strict";
  const PALABRAS = "abeja abrir acero actor adios agrio agudo ahora ajeno alamo album aldea algas almas altar amigo ancho andar angel antes apoyo arbol arena arroz asado asilo atras audio autor avion ayuda bajar balsa banco barco barro besar bicho bilis blusa bolsa bomba borde botas brazo breve brisa broma bruja bueno burro busca cable cabra cacao calle calma calor campo canal canto capaz carne carro causa cebra celda cerca cesta chico chile cielo cifra cinco circo claro clase clave cobre cocer coche cojin coles color combo comer corto cosas crear creer cruel cuero curva dados danza datos debil decir dejar delta denso dicho dieta digno dolor donde dosis drama ducha dueño dulce echar ellos enano enero enojo entre envio epoca error estar facil falda falso farol fecha feliz feria fiera fijar final firma flaco flota fondo forma fruta fuego fuera fumar fuste gafas gallo ganar garra gasto gente globo golpe gorra gozar grado grano grasa grave gripe grito grupo guapo guiar gusto habla hacer hadas hielo hijos hogar hojas hongo honor hotel hueso huevo humor igual jamas jaula joven juego jugar julio junio junto justo labio lamer lapiz largo lavar leche lejos lento letra levar libro lider limon linea llave lleno local lucha lugar lunes madre magia mango marca marzo mayor media mejor menos mente metal miedo mismo molde monte moral morir mosca motor mover mucho mudar mujer mundo museo nacer nadar naipe nariz negro nieve noche norte notas novia nubes nuevo nunca obras oeste olivo opera orden oreja otoño otros oveja pagar palma panal papel parar parte pasar paseo pasta patio pausa pecho pedir pelea perro pesar piano pieza pilas pinza plano plata playa plaza pluma pobre poder polvo poner prado prisa pulso punto queso quien radio rasgo razon recto regla reino reloj remar resto reves ritmo robar rodar rubio rueda ruido rumbo sabio sabor sacar salir salsa salto salud santo secar sedan selva serie serio señal silla sitio sobre solar sonar sorbo suave subir suelo sueño super tabla tacto talla tango tarde tarea techo temer tener tenis terco tigre timon tinta tirar tocar tomar tonto torre traer trama trapo trazo trigo trono tropa trozo tumba turno unico urgir usted vacio vagar valer valle valor vapor venir venta verde verso viaje viejo viral vista vivir viñas vocal volar vuelo yerba zanja zorro".split(" ");
  const INT = 7;
  const TECLAS = ["qwertyuiop", "asdfghjklñ", "zxcvbnm"];
  App.util.css("clave", `
.cl{display:flex;flex-direction:column;align-items:center;gap:8px;width:100%;min-height:calc(100dvh - 92px);justify-content:space-evenly}
.cl-prog{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.cl-p{background:var(--marfil);color:var(--tinta);border-radius:12px;padding:3px 10px;font-weight:800;font-size:.76rem;box-shadow:0 2px 0 var(--canto)}
.cl-tab{display:flex;flex-direction:column;gap:5px;width:100%;box-sizing:border-box;background:var(--marfil);border:6px solid var(--nogal);border-radius:16px;padding:6px;box-shadow:inset 0 0 0 2px var(--marco),0 5px 0 #3d2616,0 9px 16px rgba(42,29,21,.25)}
.cl-f{display:grid;grid-template-columns:repeat(5,minmax(0,1.3fr)) repeat(3,minmax(0,1fr));gap:4px;align-items:stretch;justify-content:stretch}
.cl-l{aspect-ratio:1;border-radius:9px;background:linear-gradient(160deg,#fffaf0,#e9cf9a);border:1.5px solid #b98f55;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset 0 -4px 0 rgba(120,80,20,.28),0 2px 0 rgba(42,29,21,.4);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.45rem;color:var(--tinta)}
.cl-l.m1{background:linear-gradient(160deg,#4b9a62,var(--tapete));color:#fff;border-color:var(--tapete-o)}
.cl-l.m2{background:linear-gradient(160deg,#e3b36f,var(--miel));color:var(--tinta);border-color:var(--miel-o)}
.cl-l.m3{background:linear-gradient(160deg,#d46a45,var(--terracota));color:#fff;border-color:var(--terracota-o)}
.cl-l.t{cursor:pointer}
.cl-l.v{background:#efe6d6;border-color:var(--marco);box-shadow:inset 0 2px 3px rgba(42,29,21,.18)}
.cl-l.esc{background:#fff;border-color:var(--miel-o);box-shadow:0 0 0 3px var(--miel)}
.cl-c{display:contents}
.cl-c span{min-width:0;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:1.2rem;color:#fff;line-height:1;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2),0 2px 0 rgba(42,29,21,.3)}
.cl-c span small{font-size:.62rem;font-weight:700;margin-top:2px;letter-spacing:-.02em}
.cl-c .a{background:var(--tapete)}
.cl-c .m{background:var(--miel);color:var(--carbon)}
.cl-c .x{background:#6f665c}
.cl-info{text-align:center;font-weight:800;font-size:.95rem;color:var(--tinta);text-shadow:none;min-height:1.3em}
.cl-teclado{display:flex;flex-direction:column;gap:7px;width:100%;align-items:center}
.cl-teclado .r{display:flex;gap:4px;justify-content:center;width:100%}
.cl-teclado button{flex:1;min-width:0;height:48px;border:1.5px solid var(--marco);border-radius:10px;background:var(--marfil);box-shadow:0 4px 0 var(--canto);font:inherit;font-weight:800;font-size:1.1rem;color:var(--tinta);cursor:pointer;padding:0}
.cl-teclado button:active{transform:translateY(3px);box-shadow:0 1px 0 var(--canto)}
.cl-teclado button.ancha{flex:1.9;font-size:.8rem}
.cl-teclado button.ok{background:var(--tapete);border-color:var(--tapete-o);box-shadow:0 4px 0 var(--tapete-o);color:#fff}
.cl-teclado button.del{background:var(--terracota);border-color:var(--terracota-o);box-shadow:0 4px 0 var(--terracota-o);color:#fff}
.cl-fin{position:fixed;left:0;right:0;bottom:0;padding:0 14px calc(14px + var(--sa-b));z-index:60;display:flex;justify-content:center;animation:subeFin .35s cubic-bezier(.2,1.3,.5,1)}
.cl-fin .tarjeta{max-width:520px;width:100%;text-align:center;padding:14px 16px}
.cl-fin .pal{font-size:1.8rem;font-weight:800;letter-spacing:.12em}
`);
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  /** [bien colocadas, en otro sitio, que sobran] */
  function pistas(sec, g) {
    let a = 0, m = 0;
    const resto = {}, gr = [];
    for (let i = 0; i < 5; i++) { if (g[i] === sec[i]) a++; else { resto[sec[i]] = (resto[sec[i]] || 0) + 1; gr.push(g[i]); } }
    gr.forEach((l) => { if (resto[l] > 0) { resto[l]--; m++; } });
    return [a, m, 5 - a - m];
  }

  App.registrar({
    id: "clave",
    solo: true,
    sinRival: true,
    jugadores: [1, 4],
    nombre: "Palabra en clave",
    icono: "\u2756",
    color: "linear-gradient(140deg,#ffd966,#ff6b81)",
    desc: "Adivina la palabra secreta con solo tres pistas por intento.",
    reglas: [
      "Hay una <b>palabra secreta de 5 letras</b>. Tienes <b>7 intentos</b> para adivinarla.",
      "Escribe una palabra de 5 letras (sin acentos, la Ñ vale) y pulsa «Enviar». Tiene que existir en el diccionario.",
      "Cada intento te da tres números: <b>verde</b> = letras bien colocadas, <b>amarillo</b> («cerca») = letras que están en la palabra pero en otro sitio, <b>gris</b> = letras que no están.",
      "Ojo: <b>no te dice cuáles</b> son. Tienes que deducirlo comparando los intentos. <b>Toca las letras de tus intentos</b> para marcarlas: verde (creo que está bien), amarillo (dudosa) o rojo (descartada); otro toque las limpia. Es solo para ti.",
      "Con varios jugadores, todos buscáis <b>la misma palabra a la vez</b> y gana quien la acierte antes. Si nadie la acierta, empate.",
    ],
    preparar() { return { seed: 1 + Math.floor(Math.random() * 1e9) }; },
    iniciar(ctx) {
      const yoId = ctx.yo.id, jug = ctx.jugadores, solo = jug.length < 2 || ctx.solo;
      const secreta = PALABRAS[Math.floor(rng(ctx.config.seed)() * PALABRAS.length)];
      let S = ctx.estado && ctx.estado.seed === ctx.config.seed ? ctx.estado : { seed: ctx.config.seed, ints: [], fin: null, prog: {}, fuera: {}, marks: {} };
      if (!S.marks) S.marks = {};
      let esc = "", vivo = true, dic5 = null, aviso = "";
      const rivales = jug.filter((p) => p.id !== yoId);
      const guarda = () => ctx.guardar(S);
      App.dicTexto().then((t) => { dic5 = new Set(t.split("\n").filter((w) => w.length === 5)); }).catch(() => {});
      const nombre = (id) => (jug.find((p) => p.id === id) || {}).nombre || "Rival";

      function revisa() {
        if (S.fin) return;
        if (S.prog[yoId] === "gana") return;
        const todos = (ctx.solo ? [ctx.yo] : jug).every((p) => S.fuera[p.id]);
        if (todos) { S.fin = { ganador: null }; guarda(); ctx.sonido.pierde(); }
      }
      function termina(g) {
        if (S.fin) return;
        S.fin = { ganador: g };
        if (!ctx.solo && jug.length === 2) S.fin.marcador = ctx.marcador(g === yoId ? true : g ? false : null);
        else if (!ctx.solo && jug.length > 2) S.fin.marcador = ctx.marcadorN(g ? [g] : []);
        guarda();
        if (g === yoId) { ctx.sonido.gana(); ctx.vibrar([60, 40, 60]); } else ctx.sonido.pierde();
      }
      function envia() {
        if (S.fin || esc.length !== 5 || S.fuera[yoId]) return;
        if (dic5 && !dic5.has(esc)) { aviso = "«" + esc.toUpperCase() + "» no está en el diccionario"; ctx.sonido.mal(); pintar(); return; }
        const p = pistas(secreta, esc);
        S.ints.push({ w: esc, p }); esc = ""; aviso = "";
        if (p[0] === 5) { if (!ctx.solo) ctx.enviar({ t: "fin" }); S.fuera[yoId] = 1; termina(yoId); }
        else if (S.ints.length >= INT) { S.fuera[yoId] = 1; if (!ctx.solo) ctx.enviar({ t: "out" }); revisa(); }
        else if (!ctx.solo) ctx.enviar({ t: "p", n: S.ints.length });
        ctx.sonido.toc(); guarda(); pintar();
      }
      ctx.alRecibir((m, de) => {
        if (m.t === "p") S.prog[de] = m.n;
        else if (m.t === "out") { S.fuera[de] = 1; revisa(); }
        else if (m.t === "fin") { if (!S.fin) termina(de); }
        guarda(); pintar();
      });

      function pintar() {
        if (!vivo) return;
        const el = ctx.el;
        const acabado = !!S.fin, fuera = !!S.fuera[yoId];
        const filas = [];
        for (let i = 0; i < INT; i++) {
          const it = S.ints[i];
          const w = it ? it.w : i === S.ints.length && !fuera && !acabado ? esc : "";
          const act = !it && i === S.ints.length && !acabado && !fuera;
          filas.push(`<div class="cl-f">${[0, 1, 2, 3, 4].map((k) => `<span class="cl-l ${it ? "t m" + (S.marks[i * 5 + k] || 0) : act ? (k === w.length ? "esc" : "") : "v"}" ${it ? `data-m="${i * 5 + k}"` : ""}>${(w[k] || "").toUpperCase()}</span>`).join("")}<span class="cl-c">${it ? `<span class="a">${it.p[0]}<small>bien</small></span><span class="m">${it.p[1]}<small>cerca</small></span><span class="x">${it.p[2]}<small>no</small></span>` : ""}</span></div>`);
        }
        el.innerHTML = `<div class="cl">
          ${!solo ? `<div class="cl-prog">${rivales.map((p) => `<span class="cl-p">${ctx.esc(p.nombre)}: ${S.fuera[p.id] && S.fin && S.fin.ganador !== p.id ? "sin intentos" : (S.prog[p.id] || 0) + "/" + INT}</span>`).join("")}</div>` : ""}
          <div class="cl-tab">${filas.join("")}</div>
          <div class="cl-info">${aviso || (fuera && !acabado ? "Te has quedado sin intentos. Esperando a los demás…" : acabado ? "" : `Intento ${Math.min(S.ints.length + 1, INT)} de ${INT}`)}</div>
          <div class="cl-teclado">${TECLAS.map((f, r) => `<div class="r">${r === 2 ? `<button class="ancha ok" data-k="enter">Enviar</button>` : ""}${f.split("").map((l) => `<button data-k="${l}">${l.toUpperCase()}</button>`).join("")}${r === 2 ? `<button class="ancha del" data-k="del">Borrar</button>` : ""}</div>`).join("")}</div>
        </div>
        ${acabado ? `<div class="cl-fin"><div class="tarjeta col" style="gap:6px">
          <h2>${S.fin.ganador === yoId ? "¡Acertaste!" : S.fin.ganador ? `Gana ${ctx.esc(nombre(S.fin.ganador))}` : solo ? "Se acabaron los intentos" : "Nadie la acertó"}</h2>
          <div class="pal">${secreta.toUpperCase()}</div>
          ${S.fin.ganador === yoId ? `<p class="peq" style="margin:0">En ${S.ints.length} ${S.ints.length === 1 ? "intento" : "intentos"}.</p>` : ""}
          ${S.fin.marcador ? `<p class="peq" style="margin:0">Marcador: ${jug.length === 2 ? `tú ${S.fin.marcador.yo} · ${ctx.esc(rivales[0].nombre)} ${S.fin.marcador.el}` : jug.map((p) => `${p.id === yoId ? "tú" : ctx.esc(p.nombre)} ${S.fin.marcador[p.id] || 0}`).join(" · ")}` : ""}
          <div class="fila"><button class="btn crece" id="cl-menu">Otro juego</button><button class="btn tomate crece" id="cl-otra">Otra palabra</button></div></div></div>` : ""}`;
        el.querySelectorAll(".cl-teclado button").forEach((b) => (b.onclick = () => {
          if (S.fin || S.fuera[yoId]) return;
          const k = b.dataset.k;
          if (k === "enter") return envia();
          if (k === "del") esc = esc.slice(0, -1); else if (esc.length < 5) esc += k;
          aviso = ""; ctx.sonido.toc(); pintar();
        }));
        el.querySelectorAll(".cl-l[data-m]").forEach((c) => (c.onclick = () => {
          const k = c.dataset.m; S.marks[k] = ((S.marks[k] || 0) + 1) % 4; ctx.sonido.toc(); guarda(); pintar();
        }));
        const m = el.querySelector("#cl-menu"); if (m) m.onclick = () => ctx.menu();
        const o = el.querySelector("#cl-otra"); if (o) o.onclick = () => ctx.otraVez();
      }
      const teclas = (ev) => {
        if (S.fin || S.fuera[yoId]) return;
        if (ev.key === "Enter") envia();
        else if (ev.key === "Backspace") { esc = esc.slice(0, -1); pintar(); }
        else if (/^[a-zñ]$/i.test(ev.key) && esc.length < 5) { esc += ev.key.toLowerCase(); pintar(); }
      };
      window.addEventListener("keydown", teclas);
      pintar();
      return () => { vivo = false; window.removeEventListener("keydown", teclas); };
    },
  });
})();
