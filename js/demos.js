/* ============================================================
   demos.js — el «vídeo» de cada juego (ver js/demo.js).
   Cada demo: 4-6 pasos cortos con el mismo aspecto del juego.
   ============================================================ */
(function () {
  "use strict";
  if (!window.Demo) return;
  const D = Demo.def, h = Demo.h, C = h.COL;
  const mueve = (k, x, y, ms, extra) => Object.assign({ [k]: Object.assign({ x, y }, extra || {}) }, { _ms: ms == null ? 650 : ms });
  const toca = (x, y, ms) => ({ dedo: h.dedo(x, y, 1), _ms: ms == null ? 600 : ms });
  const vete = (x, y, ms) => ({ dedo: h.dedo(x, y, 0), _ms: ms == null ? 550 : ms });
  const fuera = (...ks) => Object.assign({ _ms: 300 }, ...ks.map((k) => ({ [k]: null })));
  const VS = "\uFE0E"; // texto, no emoji
  const MADERA_O = "#c9a77e", MARFIL = "#fbf7ef", CAS_CL = "#efe0c6", CAS_OS = "#a97c52";

  /* ================= PARCHÍS ================= */
  D("parchis", () => {
    const g = h.rejilla(9, 9, 4, 4, 92, 92, (i, j) => {
      const brazo = (i >= 3 && i <= 5) || (j >= 3 && j <= 5);
      if (!brazo) return null;
      if (i >= 3 && i <= 5 && j >= 3 && j <= 5) return null;
      if (i === 4 && (j === 1 || j === 2)) return "#a9d3b4";
      if (i === 4 && (j === 6 || j === 7)) return "#f1d58c";
      if (j === 4 && (i === 1 || i === 2)) return "#eaa596";
      if (j === 4 && (i === 6 || i === 7)) return "#a9bfdc";
      if (i === 3 && j === 8) return "#f1d58c";
      return MARFIL;
    }, "borde");
    const cw = g.cw, P = (i, j) => g.p(i, j);
    const casa = (x, y, col) => h.rect(x, y, cw * 3, cw * 3, col, "vdx-redondo");
    const fondo = casa(4, 4, C.rojo) + casa(4 + cw * 6, 4, C.verde) + casa(4, 4 + cw * 6, C.amarillo) + casa(4 + cw * 6, 4 + cw * 6, C.azul) +
      g.html + `<div class="vd-cel" style="left:${4 + cw * 3}%;top:${4 + cw * 3}%;width:${cw * 3}%;height:${cw * 3}%;background:conic-gradient(from 45deg,${C.verde} 0 25%,${C.azul} 0 50%,${C.amarillo} 0 75%,${C.rojo} 0)"></div>` +
      h.rotulo(...P(2, 3), "★") + h.rotulo(...P(0, 5), "★");
    const hc = (ci, cj, n) => { const [x, y] = P(ci, cj), d = cw * 0.55; return [[x - d, y - d], [x + d, y - d], [x - d, y + d], [x + d, y + d]][n]; };
    const fichas = (ci, cj, col, pre, claro) => { const o = {}; for (let n = 0; n < 4; n++) o[pre + n] = h.ficha(...hc(ci, cj, n), col, { w: 7, cl: "vd-peq" + (claro ? " claro" : "") }); return o; };
    const RUTA = [[3, 8], [3, 7], [3, 6], [2, 5], [1, 5], [0, 5], [0, 4], [0, 3], [1, 3], [2, 3]];
    const anda = (k, de, a) => { const f = []; for (let i = de + 1; i <= a; i++) f.push(mueve(k, ...P(...RUTA[i]), 260)); return f; };
    const dadoEn = (v) => ({ dado: h.dado(...P(4, 4), v, { w: 12, r: v * 37 }), _ms: 700 });
    return {
      css: ".vdx-redondo{border-radius:3%}",
      fondo,
      pasos: [
        { t: "Cada color tiene sus fichas en <b>casa</b> (su esquina). Gana quien lleve <b>todas</b> sus fichas a la <b>meta</b>, en el centro.",
          f: [Object.assign(fichas(1, 7, C.amarillo, "a", 1), fichas(1, 1, C.rojo, "r"), { _ms: 500 }), { meta: h.luz(...P(4, 4), cw * 3.2), _ms: 900 }, { meta: null }] },
        { t: "Por turnos tiras el dado. <b>Solo con un 5</b> sacas una ficha de casa a tu salida.",
          f: [vete(...P(4, 5)), toca(...P(4, 4), 200), dadoEn(3), { aviso: h.txt(50, 62, "Con un 3 no sale"), _ms: 1100 }, { aviso: null }, toca(...P(4, 4), 200), dadoEn(5),
            mueve("a0", ...P(3, 8), 900), { aviso: h.txt(50, 62, "¡Un 5! Sale", { cl: "bien" }), _ms: 1100 }, { aviso: null }] },
        { t: "Avanzas tantas casillas como diga el dado, en el sentido de las <b>agujas del reloj</b>.",
          f: [{ r1: h.ficha(...P(0, 3), C.rojo, { w: 7, cl: "vd-peq" }), _ms: 400 }, toca(...P(4, 4), 200), dadoEn(4), toca(...P(3, 8), 300), ...anda("a0", 0, 4), vete(...P(6, 6))] },
        { t: "Si caes donde hay <b>una ficha de otro color</b>, te la comes: vuelve a su casa y ganas <b>10 casillas</b> de premio.",
          f: [toca(...P(4, 4), 200), dadoEn(3), toca(...P(1, 5), 300), ...anda("a0", 4, 7), mueve("r1", ...hc(1, 1, 1), 700), { aviso: h.txt(50, 62, "¡Comida! +10", { cl: "bien" }), _ms: 1300 }, { aviso: null }] },
        { t: "En las casillas con <b>★</b> nadie te puede comer. Y dos fichas tuyas juntas hacen una <b>barrera</b> que nadie pasa.",
          f: [vete(...P(6, 6)), { seg: h.luz(...P(2, 3), cw * 1.1), _ms: 900 }, { seg: null, a1: h.ficha(P(0, 3)[0] + 2, P(0, 3)[1] + 2, C.amarillo, { w: 7, cl: "vd-peq claro" }), a0: { x: P(0, 3)[0] - 2, y: P(0, 3)[1] - 2 }, _ms: 900 },
            { bar: h.txt(P(0, 3)[0] + 14, P(0, 3)[1], "Barrera"), _ms: 1400 }, { bar: null }] },
        { t: "Al dar la vuelta entera, entras por el <b>pasillo de tu color</b> hasta la meta. Hace falta el <b>número exacto</b>.",
          f: [{ dado: null, a3: null, z: h.ficha(...P(5, 8), C.amarillo, { w: 7, cl: "vd-peq claro" }), _ms: 600 }, mueve("z", ...P(4, 8), 300), mueve("z", ...P(4, 7), 300), mueve("z", ...P(4, 6), 300), mueve("z", P(4, 4)[0], P(4, 4)[1] + cw * 0.6, 700),
            { aviso: h.txt(50, 62, "¡En la meta!", { cl: "bien" }), _ms: 1200 }] },
      ],
    };
  });

  /* ================= AJEDREZ ================= */
  D("ajedrez", () => {
    const g = h.rejilla(8, 8, 2, 2, 96, 96, (i, j) => ((i + j) % 2 ? CAS_OS : CAS_CL));
    const P = (i, j) => g.p(i, j);
    const pz = (c, i, j, bl) => ({ x: P(i, j)[0], y: P(i, j)[1], w: 12, cl: "vd-pieza " + (bl ? "bl" : "ne"), html: c + VS, z: 5, o: 1 });
    const pt = (i, j) => h.ficha(...P(i, j), "rgba(42,29,21,.45)", { w: 3.4, z: 4 });
    const puntos = (l) => { const o = { _ms: 900 }; l.forEach(([i, j], n) => (o["p" + n] = pt(i, j))); return o; };
    const sinPuntos = () => { const o = { _ms: 200 }; for (let n = 0; n < 14; n++) o["p" + n] = null; return o; };
    return {
      fondo: g.html,
      pasos: [
        { t: "Blancas contra negras. Tus piezas salen <b>abajo</b> y empiezan las <b>blancas</b>.",
          f: [{ rN: pz("♚", 7, 0), pN1: pz("♟", 6, 1), pN2: pz("♟", 7, 1), pN3: pz("♟", 3, 3), cN: pz("♞", 1, 0),
            rB: pz("♚", 6, 7, 1), tB: pz("♜", 4, 7, 1), aB: pz("♝", 2, 7, 1), cB: pz("♞", 1, 7, 1), pB: pz("♟", 5, 6, 1), _ms: 1200 }] },
        { t: "Toca una pieza y verás <b>puntos</b> donde puede ir. El <b>caballo</b> salta en forma de L.",
          f: [toca(...P(1, 7)), puntos([[0, 5], [2, 5], [3, 6]]), toca(...P(2, 5), 300), sinPuntos(), mueve("cB", ...P(2, 5), 900)] },
        { t: "El <b>alfil</b> va en diagonal, la <b>torre</b> en línea recta, la <b>dama</b> como los dos y el <b>rey</b> una casilla.",
          f: [toca(...P(2, 7)), puntos([[3, 6], [1, 6], [0, 5], [4, 5]]), sinPuntos(), toca(...P(4, 7)), puntos([[4, 6], [4, 5], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 7], [5, 7]]), sinPuntos()] },
        { t: "Para <b>comer</b>, lleva tu pieza a la casilla de una rival.",
          f: [toca(...P(2, 5)), puntos([[0, 4], [0, 6], [1, 3], [3, 3], [4, 4], [4, 6], [3, 7]]), toca(...P(3, 3), 200), sinPuntos(), mueve("cB", ...P(3, 3), 500), { pN3: null, _ms: 700 }] },
        { t: "Si amenazas al rey es <b>jaque</b>. Si no tiene escapatoria, es <b>jaque mate</b> y ganas.",
          f: [toca(...P(4, 7), 300), mueve("tB", ...P(4, 0), 800), { jq: h.luz(...P(7, 0), 11.5, { cl: "mal" }), _ms: 700 }, { fin: h.txt(50, 50, "¡Jaque mate!", { cl: "oscuro grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= MERCADER DE GEMAS ================= */
  D("gemas", () => {
    const GC = [["#c8432b", "rubí"], ["#2f5f9e", "zafiro"], ["#2e7d4a", "esmeralda"], ["#e0a92e", "topacio"], ["#7a5a86", "amatista"]];
    const gema = (x, y, c, w) => h.caja(x, y, w || 6.5, GC[c][0], { r: 45, cl: "vdx-gema" });
    const banco = {}; GC.forEach((_, c) => { for (let n = 0; n < 3; n++) banco[`b${c}${n}`] = gema(12 + c * 13, 12 + n * 2.2, c); });
    banco.perla = h.ficha(80, 12, "#f4ecdf", { w: 7, cl: "claro" });
    const taller = (k, x, y, col, pts, coste) => ({ [k]: { x, y, w: 24, ar: 0.78, cl: "vd-carta vdx-taller", z: 4, o: 1,
      html: `<span class="vdx-tp">${pts || ""}</span><span class="vdx-tg" style="background:${GC[col][0]}"></span><span class="vdx-tc">${coste.map(([c, n]) => `<i style="background:${GC[c][0]}">${n}</i>`).join("")}</span>` } });
    return {
      css: `.vdx-gema{border-radius:.8cqw;box-shadow:inset .6cqw .6cqw 0 rgba(255,255,255,.35),0 .5cqw .8cqw rgba(42,29,21,.35)}
.vdx-taller{justify-content:flex-start;align-items:stretch;padding:1.6cqw}
.vdx-taller .vdx-tp{font:800 5cqw/1 var(--titulo,Georgia),serif;text-align:left;color:#2a1d15;min-height:5cqw}
.vdx-taller .vdx-tg{position:absolute;right:2cqw;top:2cqw;width:5cqw;height:5cqw;transform:rotate(45deg);border-radius:.6cqw}
.vdx-taller .vdx-tc{margin-top:auto;display:flex;flex-direction:column;gap:.6cqw;align-items:flex-start}
.vdx-taller .vdx-tc i{font:800 3.2cqw/1 "Jakarta",sans-serif;color:#fff;font-style:normal;border-radius:50%;width:5cqw;height:5cqw;display:flex;align-items:center;justify-content:center}`,
      fondo: h.rotulo(50, 4, "Banco de gemas") + h.rect(3, 70, 94, 27, "rgba(251,247,239,.55)", "vdx-redondo") + h.rotulo(50, 74, "Tu mesa"),
      pasos: [
        { t: "Eres un mercader de gemas. En tu turno haces <b>una</b> cosa: <b>coger gemas</b>, <b>reservar</b> un taller o <b>comprarlo</b>.",
          f: [Object.assign({}, banco, { _ms: 400 }), Object.assign(taller("t1", 22, 43, 0, 1, [[1, 2], [3, 1]]), taller("t2", 50, 43, 2, 0, [[0, 1], [1, 1], [4, 1]]), taller("t3", 78, 43, 1, 2, [[2, 3], [4, 2]]), { _ms: 1200 })] },
        { t: "Coger: <b>3 gemas de colores distintos</b>, o 2 del mismo color si quedan al menos 4.",
          f: [toca(25, 16, 350), toca(38, 16, 350), toca(64, 16, 450), vete(60, 60, 100), mueve("b12", 30, 86, 350), mueve("b22", 40, 86, 350), mueve("b42", 50, 86, 900)] },
        { t: "Comprar: paga las gemas que pide el taller (abajo a la izquierda). Te lo quedas y da los <b>puntos</b> de arriba.",
          f: [{ b11: { x: 60, y: 86 }, b32: { x: 70, y: 86 }, _ms: 700 }, toca(22, 43, 300), { s1: h.luz(22, 43, 25, { ar: 0.78 }), _ms: 700 },
            { b12: { x: 25, y: 16.4 }, b11: { x: 25, y: 14.2 }, b32: { x: 51, y: 16.4 }, s1: null, _ms: 500 }, mueve("t1", 18, 85, 700, { s: 0.75 }), { pts: h.txt(84, 86, "1 punto", { cl: "bien" }), _ms: 1000 }] },
        { t: "Cada taller que tienes es un <b>descuento para siempre</b>: cuenta como una gema de su color gratis.",
          f: [vete(60, 30, 300), { d1: h.txt(50, 61, "Tu taller rojo paga 1 rubí", { cl: "oscuro" }), _ms: 900 }, { s2: h.luz(50, 43, 25, { ar: 0.78 }), _ms: 1400 }, { d1: null, s2: null }] },
        { t: "La <b>perla</b> vale por cualquier color. Gana quien llegue primero a <b>15 puntos</b>.",
          f: [{ s3: h.luz(80, 12, 8.5, { cl: "red" }), _ms: 1000 }, { s3: null, pts: h.txt(84, 86, "15 puntos", { cl: "bien grande" }), _ms: 1400 }] },
      ],
    };
  });

  /* ================= ESCOBA ================= */
  D("escoba", () => {
    const N = (x, y, n, p, o) => h.naipe(x, y, n, p, Object.assign({ w: 15 }, o || {}));
    return {
      fondo: h.rect(3, 26, 94, 40, "#2e6f40", "vdx-redondo") + h.rotulo(50, 30.5, "<span style='color:#fff'>Mesa</span>") + h.rotulo(50, 72, "Tu mano"),
      css: ".vdx-redondo{border-radius:3%}",
      pasos: [
        { t: "Tienes <b>3 cartas</b> y hay <b>4 en la mesa</b>. En tu turno juegas una. Sota vale 8, Caballo 9 y Rey 10.",
          f: [{ m1: N(20, 48, 5, 1), m2: N(40, 48, 3, 2), m3: N(60, 48, 12, 0), m4: N(80, 48, 4, 3), _ms: 400 },
            { y1: N(30, 87, 7, 0), y2: N(50, 87, 2, 1), y3: N(70, 87, 3, 3), _ms: 900 }, { rv: h.txt(80, 8, "Sota = 8", { cl: "oscuro" }), _ms: 1100 }, { rv: null }] },
        { t: "Si tu carta y una o varias de la mesa <b>suman 15</b>, te las llevas. Toca tu carta, luego las de la mesa y «Llevarme».",
          f: [toca(30, 87, 300), { y1: { cl: "vd-carta sel", y: 82 }, _ms: 400 }, toca(20, 48, 300), { m1: { cl: "vd-carta sel" }, _ms: 300 }, toca(40, 48, 300), { m2: { cl: "vd-carta sel" }, _ms: 300 },
            vete(60, 70, 200), { sum: h.txt(50, 8, "7 + 5 + 3 = 15", { cl: "bien grande" }), _ms: 1200 },
            { y1: { x: 92, y: 8, s: 0.6, cl: "vd-carta" }, m1: { x: 92, y: 8, s: 0.6, cl: "vd-carta" }, m2: { x: 92, y: 8, s: 0.6, cl: "vd-carta" }, sum: null, _ms: 900 }] },
        { t: "Si no llegas a 15, tu carta se <b>queda en la mesa</b>.",
          f: [{ y1: null, m1: null, m2: null, mont: h.dorso(92, 8, { w: 9 }), _ms: 300 }, toca(50, 87, 300), mueve("y2", 40, 48, 900)] },
        { t: "Si te llevas <b>todas</b> las cartas de la mesa, es una <b>¡escoba!</b> y vale 1 punto.",
          f: [{ m4: null, _ms: 500 }, { m3: { x: 30 }, y2: { x: 52 }, _ms: 600 }, toca(70, 87, 300), mueve("y3", 74, 48, 400), { sum: h.txt(50, 8, "3 + 10 + 2 = 15: ¡escoba!", { cl: "bien grande" }), _ms: 1000 }, { y3: { x: 92, y: 8, s: 0.6 }, m3: { x: 92, y: 8, s: 0.6 }, y2: { x: 92, y: 8, s: 0.6 }, _ms: 900 }] },
        { t: "Al final de la ronda también puntúa tener <b>más cartas</b>, <b>más oros</b>, <b>más sietes</b> y el <b>7 de oros</b>.",
          f: [{ sum: null, y3: null, m3: null, y2: null, o1: N(50, 48, 7, 0, { w: 20 }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= CINQUILLO ================= */
  D("cinquillo", () => {
    const N = (x, y, n, p, o) => h.naipe(x, y, n, p, Object.assign({ w: 11.5 }, o || {}));
    const fila = (p) => 12 + p * 17;
    const col = (n) => 50 + (n - 5) * 12; // 4 a la izquierda, 6 a la derecha
    return {
      fondo: [0, 1, 2, 3].map((p) => h.rect(3, fila(p) - 7.5, 94, 15, "rgba(46,111,64,.18)", "vdx-redondo")).join("") + h.rotulo(50, 74, "Tu mano"),
      css: ".vdx-redondo{border-radius:2cqw}",
      pasos: [
        { t: "Se reparte toda la baraja. Gana quien se quede <b>sin cartas</b> primero.",
          f: [{ y1: N(20, 88, 5, 0), y2: N(35, 88, 6, 0), y3: N(50, 88, 5, 1), y4: N(65, 88, 2, 2), y5: N(80, 88, 10, 0), _ms: 1000 }] },
        { t: "Empieza quien tiene el <b>5 de oros</b>: es la primera carta en la mesa.",
          f: [toca(20, 88, 300), mueve("y1", col(5), fila(0), 1000)] },
        { t: "Luego puedes poner la carta <b>siguiente o anterior</b> de una fila abierta: el 4 o el 6 junto al 5…",
          f: [{ r1: N(col(4), fila(0) - 30, 4, 0, { o: 0 }), _ms: 50 }, mueve("r1", col(4), fila(0), 900, { o: 1 }), toca(35, 88, 300), mueve("y2", col(6), fila(0), 900)] },
        { t: "…o un <b>5</b> de otro palo, que abre su fila. Después del 7 va la Sota.",
          f: [toca(50, 88, 300), mueve("y3", col(5), fila(1), 900), { r2: N(col(7), fila(0) - 30, 7, 0, { o: 0 }), _ms: 50 }, mueve("r2", col(7), fila(0), 700, { o: 1 }),
            toca(80, 88, 200), { l1: h.luz(col(8), fila(0), 13, { ar: 0.75 }), _ms: 400 }, mueve("y5", col(8) - 1, fila(0), 700), { l1: null, txt: h.txt(col(8) - 9, fila(0) + 10, "7 → Sota"), _ms: 900 }, { txt: null }] },
        { t: "Si no puedes poner ninguna carta, <b>pasas</b>. Si puedes, tienes que jugar.",
          f: [vete(50, 60, 300), { y4: { cl: "vd-carta sel" }, txt: h.txt(50, 66, "No tengo nada: paso", { cl: "oscuro" }), _ms: 1500 }, { txt: null }] },
      ],
    };
  });

  /* ================= BRISCA ================= */
  D("brisca", () => {
    const N = (x, y, n, p, o) => h.naipe(x, y, n, p, Object.assign({ w: 15 }, o || {}));
    return {
      fondo: h.rect(3, 30, 94, 36, "#2e6f40", "vdx-redondo") + h.rotulo(50, 72, "Tu mano"),
      css: ".vdx-redondo{border-radius:3%}",
      pasos: [
        { t: "Cada uno tiene <b>3 cartas</b>. La carta que asoma bajo el mazo marca el <b>palo de triunfo</b>.",
          f: [{ r1: h.dorso(35, 10, { w: 12 }), r2: h.dorso(50, 10, { w: 12 }), r3: h.dorso(65, 10, { w: 12 }), y1: N(30, 87, 3, 0), y2: N(50, 87, 2, 1), y3: N(70, 87, 10, 3), _ms: 600 },
            { tr: N(27, 48, 6, 1, { r: 90, z: 3 }), mz: h.dorso(14, 48, { w: 15, z: 4 }), _ms: 700 }, { tt: h.txt(30, 36, "Triunfo: copas", { cl: "oscuro" }), _ms: 1300 }, { tt: null }] },
        { t: "Sale uno con una carta y el otro responde con la que quiera.",
          f: [{ r2: h.naipe(50, 10, 1, 0, { w: 12 }), _ms: 200 }, mueve("r2", 52, 48, 900, { w: 15 }), toca(50, 87, 300), mueve("y2", 72, 48, 900)] },
        { t: "Gana la baza el <b>triunfo más alto</b>. Si no hay triunfos, la carta más alta <b>del palo que salió</b>.",
          f: [vete(70, 66), { l: h.luz(72, 48, 16, { ar: 0.68 }), _ms: 1000 }, { l: null, r2: { x: 88, y: 88, s: 0.6, z: 3 }, y2: { x: 88, y: 88, s: 0.6, z: 3 }, _ms: 900 }] },
        { t: "Puntos: <b>As 11, 3 → 10, Rey 4, Caballo 3, Sota 2</b>. Las demás no valen.",
          f: [{ r2: null, y2: null, y1: null, y3: null, v1: N(14, 87, 1, 2, { w: 13 }), v2: N(32, 87, 3, 2, { w: 13 }), v3: N(50, 87, 12, 2, { w: 13 }), v4: N(68, 87, 11, 2, { w: 13 }), v5: N(86, 87, 10, 2, { w: 13 }), _ms: 300 },
            { e1: h.txt(14, 62, "11"), e2: h.txt(32, 62, "10"), e3: h.txt(50, 62, "4"), e4: h.txt(68, 62, "3"), e5: h.txt(86, 62, "2"), _ms: 1500 }] },
        { t: "Quien gana la baza roba primero y sale. Hay 120 puntos: <b>gana quien pase de 60</b>.",
          f: [{ e1: null, e2: null, e3: null, e4: null, e5: null, v1: null, v2: null, v3: null, v4: null, v5: null, fin: h.txt(50, 87, "64 puntos: ¡ganas!", { cl: "bien grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= MENTIROSO CON DADOS ================= */
  D("mentiroso", () => {
    const MIOS = [4, 1, 6, 4, 2], SUYOS = [3, 5, 2, 6, 1];
    const tapa = {}; SUYOS.forEach((_, i) => (tapa["s" + i] = h.caja(18 + i * 16, 16, 12, "#7a5a86", { cl: "vdx-vaso" })));
    const mios = {}; MIOS.forEach((v, i) => (mios["m" + i] = h.dado(18 + i * 16, 84, v, { w: 12 })));
    return {
      css: ".vdx-vaso{border-radius:2cqw;box-shadow:inset 0 0 0 .6cqw rgba(255,255,255,.18),0 .6cqw 0 #533a5c}",
      fondo: h.rotulo(50, 5, "Rival") + h.rotulo(50, 72, "Tus dados (solo los ves tú)"),
      pasos: [
        { t: "Cada uno tiene <b>5 dados</b> escondidos: solo ve los suyos.", f: [Object.assign({}, tapa, mios, { _ms: 1200 })] },
        { t: "En tu turno <b>pujas</b>: cuántos dados de una cara crees que hay entre <b>todos</b>.",
          f: [{ b1: h.txt(50, 50, "«Hay tres cuatros»", { cl: "grande habla" }), _ms: 1400 }] },
        { t: "Cada puja tiene que <b>subir</b>: más dados, o los mismos con una cara más alta. Los <b>1 son comodín</b>.",
          f: [{ b1: { y: 58, s: 0.8, o: 0.5 }, b2: h.txt(50, 40, "«Pues cuatro cincos»", { cl: "grande oscuro" }), _ms: 1600 }] },
        { t: "¿No te lo crees? Grita <b>¡Mentiroso!</b> y se enseñan todos los dados.",
          f: [{ b1: null, b2: { y: 34, s: 0.8 }, b3: h.txt(50, 52, "¡Mentiroso!", { cl: "mal grande" }), _ms: 900 },
            Object.assign({}, ...SUYOS.map((v, i) => ({ ["s" + i]: h.dado(18 + i * 16, 16, v, { w: 12 }) })), { _ms: 900 }),
            { l0: h.luz(34, 16, 13), l1: h.luz(82, 16, 13), l2: h.luz(34, 84, 13), _ms: 1300 }] },
        { t: "Solo había <b>tres</b> cincos (con los 1): la puja era falsa y <b>pierde un dado</b> quien pujó. Gana el último con dados.",
          f: [{ b3: null, b2: null, l0: null, l1: null, l2: null, res: h.txt(50, 50, "Hay 3: pierde el rival", { cl: "bien" }), _ms: 800 }, { s4: { s: 0.3, o: 0 }, _ms: 1200 }] },
      ],
    };
  });

  /* ================= QUIÉN ES QUIÉN ================= */
  D("quien", () => {
    const PIEL = ["#e8b98f", "#c68a5e", "#8d5a3b", "#f0c9a4"], PELO = ["#2a1d15", "#c9902d", "#8a3b1c", "#9a9a9a"];
    const cara = (pi, pe, gafas, largo) => `<svg viewBox="0 0 40 46" width="78%" aria-hidden="true">${largo ? `<path d="M7 22c0-14 26-14 26 0v20H7z" fill="${PELO[pe]}"/>` : ""}<path d="M5 46c1-9 8-12 15-12s14 3 15 12z" fill="#b4502a"/><circle cx="20" cy="20" r="10" fill="${PIEL[pi]}"/><path d="M9.5 18c0-9 21-9 21 0-4-4-17-4-21 0z" fill="${PELO[pe]}"/>${gafas ? '<g fill="none" stroke="#241b15" stroke-width="1.6"><circle cx="16" cy="21" r="3"/><circle cx="24" cy="21" r="3"/><path d="M19 21h2"/></g>' : '<circle cx="16.5" cy="21" r="1.2" fill="#241b15"/><circle cx="23.5" cy="21" r="1.2" fill="#241b15"/>'}</svg>`;
    const GENTE = [[0, 0, 1, 0], [1, 1, 0, 1], [2, 0, 0, 0], [3, 2, 1, 1], [0, 3, 0, 0], [1, 0, 1, 0], [3, 1, 0, 1], [2, 2, 0, 0], [0, 1, 1, 1], [1, 3, 0, 0], [3, 0, 0, 1], [2, 1, 1, 0]];
    const pos = (n) => [14 + (n % 4) * 24, 36 + Math.floor(n / 4) * 22.5];
    const carta = (n, abajo) => ({ x: pos(n)[0], y: pos(n)[1], w: 18, ar: 0.86, cl: "vd-carta vdx-qc" + (abajo ? " dorso" : ""), z: 4, o: 1, html: abajo ? "" : cara(...GENTE[n]) });
    const todas = {}; GENTE.forEach((_, n) => (todas["c" + n] = carta(n)));
    const gafas = GENTE.map((g, n) => (g[2] ? n : -1)).filter((n) => n >= 0);
    return {
      css: ".vdx-qc{padding:0;overflow:hidden;background:#f1e4cf}.vdx-qc svg{position:absolute;left:8%;top:10%;width:84%;height:auto}",
      fondo: h.rotulo(30, 9, "Tu famoso secreto:"),
      pasos: [
        { t: "Cada uno tiene en secreto un <b>famoso</b> del tablero. Los dos tableros son iguales.",
          f: [Object.assign({}, todas, { _ms: 300 }), { mio: { x: 70, y: 11, w: 14, ar: 0.86, cl: "vd-carta vdx-qc", html: cara(1, 0, 0, 1), z: 4, o: 1 }, _ms: 1200 }] },
        { t: "Por turnos, pregunta <b>en voz alta</b> algo de sí o no.",
          f: [{ q: h.txt(36, 25, "«¿Lleva gafas?»", { cl: "grande habla" }), _ms: 1300 }, { a: h.txt(80, 25, "«No»", { cl: "grande oscuro" }), _ms: 1200 }] },
        { t: "<b>Baja las caras</b> que ya no pueden ser: tócalas y se dan la vuelta. Luego, <b>Pasar turno</b>.",
          f: [{ q: null, a: null }, ...gafas.flatMap((n) => [toca(...pos(n), 280), { ["c" + n]: carta(n, 1), _ms: 250 }]), vete(50, 98, 600)] },
        { t: "Cuando lo sepas, pulsa <b>¡Ya lo sé!</b> y toca la cara. Si aciertas ganas, pero <b>si fallas, pierdes</b>.",
          f: [{ y: h.txt(50, 25, "¡Ya lo sé!", { cl: "mal grande" }), _ms: 700 }, toca(...pos(6), 400), { l: h.luz(...pos(6), 20, { ar: 0.86 }), _ms: 600 }, { y: h.txt(50, 25, "¡Acertaste!", { cl: "bien grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= LABERINTO DE MUROS ================= */
  D("laberinto", () => {
    const g = h.rejilla(7, 7, 6, 6, 88, 88, (i, j) => (j === 0 ? "#f1c9bd" : j === 6 ? "#c3d3e6" : "#efe0c6"), "borde vdx-hueco");
    const P = (i, j) => g.p(i, j), cw = g.cw;
    const muroH = (i, j) => ({ x: 6 + (i + 1) * cw, y: 6 + j * cw, w: cw * 2, ar: 2 * cw / 2.2, cl: "vd-caja vdx-muro", bg: "#7f3418", z: 6, o: 1, html: "" });
    const pt = (i, j) => h.ficha(...P(i, j), "rgba(42,29,21,.4)", { w: 3.2, z: 4 });
    return {
      css: ".vdx-hueco{border:1cqw solid #c9a77e;border-radius:1.6cqw}.vdx-muro{border-radius:.6cqw;box-shadow:0 .4cqw 0 #4d1f0e}",
      fondo: g.html,
      pasos: [
        { t: "Gana quien llegue primero al <b>lado contrario</b>: tú (azul) vas hacia arriba y el rival (rojo) hacia abajo.",
          f: [{ yo: h.ficha(...P(3, 6), C.azul, { w: 9 }), el: h.ficha(...P(3, 0), C.rojo, { w: 9 }), _ms: 500 }, { meta: h.txt(50, 3.5, "Tu meta", { cl: "oscuro" }), _ms: 1200 }, { meta: null }] },
        { t: "En tu turno puedes <b>mover tu ficha</b> una casilla: toca un punto.",
          f: [{ a: pt(3, 5), b: pt(2, 6), c: pt(4, 6), _ms: 700 }, toca(...P(3, 5), 300), { a: null, b: null, c: null, _ms: 100 }, mueve("yo", ...P(3, 5), 700), vete(90, 90, 200), mueve("el", ...P(3, 1), 900)] },
        { t: "…o poner un <b>muro</b> de dos casillas para cortarle el paso al otro.",
          f: [toca(...[6 + 3 * cw, 6 + 2 * cw], 400), { m1: Object.assign(muroH(2, 2), { x: 6 + 3 * cw, w: cw * 2 }), _ms: 1100 }] },
        { t: "Los muros no se atraviesan: hay que <b>rodearlos</b>. Y nunca se puede encerrar del todo a nadie.",
          f: [vete(95, 95, 200), mueve("el", ...P(4, 1), 600), mueve("el", ...P(4, 2), 600), mueve("el", ...P(4, 3), 900)] },
        { t: "Si la otra ficha está justo delante de la tuya, puedes <b>saltarla</b>.",
          f: [mueve("yo", ...P(4, 5), 600), mueve("yo", ...P(4, 4), 700), { s: pt(4, 2), _ms: 600 }, toca(...P(4, 2), 300), { s: null, _ms: 100 }, mueve("yo", ...P(4, 2), 900)] },
      ],
    };
  });

  /* ================= TERMÓMETRO DE IDEAS ================= */
  D("termometro", () => {
    const X = (v) => 8 + v * 0.84; // v 0..100
    return {
      css: ".vdx-zona i{position:absolute;inset:0;border-radius:1cqw;background:linear-gradient(90deg,#f2c14e 0 20%,#e08a3a 20% 40%,#b4502a 40% 60%,#e08a3a 60% 80%,#f2c14e 80%);box-shadow:0 0 0 .5cqw #2a1d15}.vdx-zona::after{content:'4';position:relative;font:800 4cqw/1 'Jakarta',sans-serif;color:#fff}.vdx-aguja{width:1.6cqw!important;height:24cqw;border-radius:1cqw;background:#2a1d15}",
      ar: 1.1,
      fondo: `<div class="vd-cel" style="left:8%;top:44%;width:84%;height:12%;border-radius:1.5cqw;background:linear-gradient(90deg,#2f5f9e,#efe0c6,#c8432b)"></div>` + h.rotulo(14, 64, "Frío") + h.rotulo(86, 64, "Caliente"),
      pasos: [
        { t: "Cada ronda hay una <b>escala</b> entre dos extremos y un <b>guía</b> que va cambiando.", f: [{ _ms: 1500 }] },
        { t: "Solo el guía ve en su móvil <b>dónde está el punto secreto</b>.",
          f: [{ z: { x: X(72), y: 50, w: 0.84 * 26, ar: 2, cl: "vdx-zona", html: "<i></i>", z: 3, o: 1 }, _ms: 300 },
            { g: h.txt(X(72), 32, "Solo lo ve el guía", { cl: "oscuro" }), _ms: 1600 }, { z: { o: 0 }, g: null, _ms: 400 }] },
        { t: "El guía da <b>una pista en voz alta</b>, sin números ni los nombres de los extremos.",
          f: [{ p: h.txt(50, 18, "«Sopa recién hecha»", { cl: "grande habla" }), _ms: 1500 }] },
        { t: "Los demás hablan entre ellos, <b>mueven la aguja</b> y pulsan Confirmar.",
          f: [{ ag: { x: X(50), y: 50, w: 1.6, cl: "vd-el vdx-aguja", z: 6, o: 1, html: "" }, dedo: h.dedo(X(50), 68, 0), _ms: 500 }, mueve("ag", X(40), 50, 0), mueve("dedo", X(40), 68, 500), mueve("ag", X(78), 50, 0), mueve("dedo", X(78), 68, 600), mueve("ag", X(68), 50, 0), mueve("dedo", X(68), 68, 700),
            toca(50, 85, 300), { ok: h.txt(50, 85, "Confirmar", { cl: "bien" }), _ms: 900 }] },
        { t: "Al <b>revelar</b>: 4 puntos si das en el centro, y 3, 2 o 1 si te quedas cerca.",
          f: [{ ok: null, z: { o: 1 }, _ms: 700 }, { r: h.txt(X(68), 75, "+3 puntos", { cl: "bien grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= ¿DÓNDE ESTAMOS? ================= */
  D("espia", () => {
    const tarjeta = (x, t1, t2, espia) => ({ x, y: 36, w: 29, ar: 0.62, cl: "vd-carta vdx-esp" + (espia ? " vdx-espi" : ""), z: 4, o: 1, html: `<b>${t1}</b><small>${t2}</small>` });
    return {
      css: ".vdx-esp{gap:2cqw;padding:2cqw}.vdx-esp b{font:800 4.4cqw/1.1 var(--titulo,Georgia),serif;color:#2a1d15}.vdx-esp small{font:600 3.2cqw/1.2 'Jakarta',sans-serif;color:#5b4a3c}.vdx-espi{background:#2a1d15}.vdx-espi b,.vdx-espi small{color:#fbf7ef}",
      fondo: h.rotulo(18, 65, "Ana") + h.rotulo(50, 65, "Tú") + h.rotulo(82, 65, "Luis"),
      pasos: [
        { t: "Todos estáis en el <b>mismo lugar secreto</b>… menos uno: <b>el espía</b>, que no sabe dónde está.",
          f: [{ a: h.dorso(18, 36, { w: 29, ar: 0.62 }), b: h.dorso(50, 36, { w: 29, ar: 0.62 }), c: h.dorso(82, 36, { w: 29, ar: 0.62 }), _ms: 600 },
            { b: tarjeta(50, "Un circo", "Eres: domador"), _ms: 900 }, { a: tarjeta(18, "Un circo", "Eres: payaso"), c: tarjeta(82, "Eres el espía", "¿Dónde estáis?", 1), _ms: 1400 }, { a: h.dorso(18, 36, { w: 29, ar: 0.62 }), c: h.dorso(82, 36, { w: 29, ar: 0.62 }) }] },
        { t: "Por turnos os hacéis <b>preguntas en voz alta</b>. Responde demostrando que lo sabes… sin dar pistas al espía.",
          f: [{ q: h.txt(50, 80, "«Luis, ¿hay mucho ruido aquí?»", { cl: "habla" }), _ms: 1500 }, { r: h.txt(55, 91, "«Sí… y huele a comida»", { cl: "oscuro" }), _ms: 1600 }] },
        { t: "Cualquiera puede <b>acusar</b>: todos votan quién creen que es el espía.",
          f: [{ q: null, r: null, v: h.txt(50, 85, "¡Acuso a Luis!", { cl: "mal grande" }), _ms: 900 }, { l: h.luz(82, 36, 31, { ar: 0.62, cl: "mal" }), _ms: 1300 }] },
        { t: "Si lo descubrís, el espía aún puede ganar <b>adivinando el lugar</b>. Si no lo pilláis, gana él.",
          f: [{ v: null, l: null, c: tarjeta(82, "Eres el espía", "¿Dónde estáis?", 1), _ms: 600 }, { r: h.txt(55, 85, "«¿Es… un zoo?»", { cl: "oscuro grande" }), _ms: 1400 }, { r: h.txt(50, 85, "¡Falló! Ganáis vosotros", { cl: "bien" }), _ms: 1400 }] },
      ],
    };
  });

  /* ================= PALABREO ================= */
  D("palabreo", () => {
    const g = h.rejilla(7, 7, 6, 3, 88, 66, (i, j) => (i === 3 && j === 3 ? "#e8b8a8" : (i === 1 && j === 1) || (i === 5 && j === 5) ? "#bcd3e8" : (i === 5 && j === 1) || (i === 1 && j === 5) ? "#f0d494" : "#efe0c6"), "borde");
    const P = (i, j) => g.p(i, j);
    const VAL = { C: 3, A: 1, S: 1, O: 1, L: 1, R: 1, E: 1, M: 3 };
    const ficha = (x, y, l, w) => ({ x, y, w: w || 11, ar: 1, cl: "vd-caja vdx-letra", bg: "#f4e3c1", z: 5, o: 1, html: `${l}<sub>${VAL[l] || 1}</sub>` });
    const atril = "CASAOLR".split("");
    const at = {}; atril.forEach((l, i) => (at["f" + i] = ficha(13 + i * 12.3, 88, l)));
    return {
      css: ".vdx-letra{color:#2a1d15;font:800 6cqw/1 var(--titulo,Georgia),serif;box-shadow:inset 0 -.6cqw 0 rgba(0,0,0,.12),0 .5cqw 0 #b89f82}.vdx-letra sub{font:700 2.4cqw/1 'Jakarta',sans-serif;position:absolute;right:1cqw;bottom:1cqw}",
      fondo: g.html + h.rotulo(...P(3, 3), "★") + h.rotulo(...P(1, 1), "<small style='font-size:2.6cqw'>P×2</small>") + h.rotulo(...P(5, 1), "<small style='font-size:2.6cqw'>L×3</small>") +
        h.rotulo(...P(5, 5), "<small style='font-size:2.6cqw'>P×2</small>") + h.rotulo(...P(1, 5), "<small style='font-size:2.6cqw'>L×3</small>"),
      pasos: [
        { t: "Tienes <b>7 fichas</b> con letras. Cada letra vale los puntos de su esquina.", f: [Object.assign({}, at, { _ms: 1300 })] },
        { t: "Forma una palabra en fila o columna. La primera pasa por la <b>estrella</b>: toca la ficha y luego la casilla.",
          f: [toca(13, 88, 250), mueve("f0", ...P(1, 3), 450, { w: g.cw - 1 }), toca(25.3, 88, 250), mueve("f1", ...P(2, 3), 450, { w: g.cw - 1 }), toca(37.6, 88, 250), mueve("f2", ...P(3, 3), 450, { w: g.cw - 1 }),
            toca(49.9, 88, 250), mueve("f3", ...P(4, 3), 650, { w: g.cw - 1 }), toca(80, 99, 300), { p1: h.txt(50, 3.5, "CASA: sumas sus puntos", { cl: "bien" }), _ms: 1200 }, { p1: null }] },
        { t: "Las demás palabras tienen que <b>cruzarse</b> o tocar las que ya hay.",
          f: [toca(62.2, 88, 250), mueve("f4", ...P(3, 4), 450, { w: g.cw - 1 }), toca(74.5, 88, 250), mueve("f5", ...P(3, 5), 650, { w: g.cw - 1 }), { p1: h.txt(50, 3.5, "SOL", { cl: "bien" }), _ms: 1100 }] },
        { t: "Las casillas de color dan premio: <b>L×2 / L×3</b> la letra y <b>P×2 / P×3</b> la palabra entera.",
          f: [{ p1: null, l1: h.luz(...P(1, 1), g.cw + 1), l2: h.luz(...P(5, 1), g.cw + 1), l3: h.luz(...P(1, 5), g.cw + 1), l4: h.luz(...P(5, 5), g.cw + 1), _ms: 1600 }, { l1: null, l2: null, l3: null, l4: null }] },
        { t: "Si colocas las 7 fichas de golpe, <b>¡Palabreo!</b> +15. Gana quien sume más puntos.", f: [{ p1: h.txt(50, 3.5, "¡Palabreo! +15", { cl: "bien grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= PAGODA ================= */
  D("pagoda", () => {
    const SIM = [
      '<circle cx="12" cy="12" r="7" fill="#c8432b"/><circle cx="12" cy="12" r="3" fill="#f4ecdf"/>',
      '<path d="M12 4 20 19H4z" fill="#2e7d4a"/>',
      '<path d="M12 3 20 12 12 21 4 12z" fill="#2f5f9e"/>',
      '<rect x="5" y="5" width="14" height="14" rx="2" fill="#7a5a86"/>',
    ];
    const X = (i) => 13.5 + i * 14.6;
    const ficha = (x, y, s, libre, z) => ({ x, y, w: 14, ar: 0.74, cl: "vd-caja vdx-pg" + (libre ? " vdx-libre" : ""), bg: "", z: z || 4, o: 1, html: `<svg viewBox="0 0 24 24" width="70%" aria-hidden="true">${SIM[s]}</svg>` });
    const base = [0, 1, 2, 3, 2, 1];
    const abajo = {}; base.forEach((s, i) => (abajo["a" + i] = ficha(X(i), 58, s, i === 0 || i === 5)));
    const arriba = X(2.5);
    const L = (x, y) => h.luz(x, y, 15, { ar: 0.74 });
    return {
      css: ".vdx-pg{background:#f4ecdf;box-shadow:inset 0 0 0 .5cqw #d8cbb8,.9cqw .9cqw 0 #b89f82,1.6cqw 1.6cqw 1.6cqw rgba(42,29,21,.3);filter:brightness(.8) saturate(.6)}.vdx-pg.vdx-libre{filter:none}",
      fondo: "",
      pasos: [
        { t: "Las fichas están <b>apiladas</b> en pisos. Hay que quitarlas todas, <b>de dos en dos</b>.",
          f: [Object.assign({}, abajo, { _ms: 400 }), { b0: ficha(arriba, 49, 0, 1, 6), _ms: 1300 }] },
        { t: "Solo valen las <b>libres</b> (se ven más claras): sin nada encima y con un lado vacío.",
          f: [{ l1: L(X(0), 58), l2: L(arriba, 49), l4: L(X(5), 58), _ms: 1600 }, { l1: null, l2: null, l4: null }] },
        { t: "Toca una ficha libre y luego <b>su pareja igual</b>: las dos desaparecen.",
          f: [toca(X(0), 58, 300), { a0: { cl: "vd-caja vdx-pg vdx-libre sel" }, _ms: 300 }, toca(arriba, 49, 300), { b0: { cl: "vd-caja vdx-pg vdx-libre sel" }, _ms: 400 }, { a0: { s: 0.2, o: 0 }, b0: { s: 0.2, o: 0 }, _ms: 600 }, { a0: null, b0: null, a1: { cl: "vd-caja vdx-pg vdx-libre" }, _ms: 600 }] },
        { t: "Al quitar fichas, otras quedan libres. Si te atascas, «Pista» te enseña una pareja.",
          f: [{ p: h.txt(50, 85, "Pista", { cl: "oscuro grande" }), _ms: 500 }, { l1: L(X(1), 58), l2: L(X(5), 58), _ms: 1400 }, { l1: null, l2: null, p: null }] },
      ],
    };
  });
  /* ================= CHAPAS ================= */
  D("chapas", () => {
    const T = "#b5532f", A = "#2f4f7f", num = (n) => `<b style="font-size:.7em;color:#fbf7ef">${n}</b>`;
    return {
      fondo: h.rect(4, 4, 92, 92, "#2E6F40", "vdx-redondo") + h.rect(4, 49, 92, 0.8, "#f5efe0") + h.rect(36, 4, 28, 12, "#f5efe0", "vdx-porteria") + h.rect(36, 84, 28, 12, "#f5efe0", "vdx-porteria"),
      css: ".vdx-porteria{opacity:.22}.vdx-redondo{border-radius:3%}",
      pasos: [
        { t: "Arrastra hacia atrás una <b>chapa tuya</b>, como un tirachinas. La flecha dorada marca la dirección.",
          f: [{ c: h.ficha(40, 78, T, { w: 11, t: num(1) }), b: h.ficha(60, 42, "#fbf7ef", { w: 6 }), r: h.ficha(55, 58, A, { w: 11, t: num(2) }), _ms: 500 }, toca(40, 78, 500), { f: h.luz(40, 78, 17, { cl: "red" }), _ms: 100 }, vete(32, 90, 900), { l: h.luz(48, 60, 8), _ms: 500 }] },
        { t: "Suelta: la chapa rueda, <b>choca y rebota</b> en el balón, las chapas y las paredes.",
          f: [{ f: null, l: null, dedo: null, _ms: 200 }, mueve("c", 58, 50, 800), mueve("b", 70, 22, 900), mueve("c", 60, 46, 300)] },
        { t: "Mete el balón en la portería de arriba. <b>Gana el primero en llegar a 3 goles.</b>",
          f: [mueve("b", 50, 5, 700), { w: h.txt(50, 50, "¡Gol!", { cl: "bien grande" }), _ms: 1400 }] },
      ],
    };
  });

  /* ================= 4 EN RAYA ================= */
  D("cuatro", () => {
    const g = h.rejilla(7, 6, 4, 14, 92, 78.9, "#fbf7ef", "vdx-hoyo");
    const P = (i, j) => g.p(i, j);
    const cae = (k, i, j, col, ms) => [{ [k]: h.ficha(P(i, 0)[0], 6, col, { w: 11 }), _ms: 120 }, mueve(k, ...P(i, j), ms == null ? 650 : ms)];
    return {
      css: ".vdx-hoyo{border-radius:50%;transform:scale(.8);box-shadow:inset 0 .8cqw 0 rgba(42,29,21,.25)}",
      fondo: h.rect(3, 13, 94, 81, "#2f5f9e", "vdx-tab") + g.html,
      pasos: [
        { t: "Por turnos, toca una <b>columna</b> y tu ficha cae hasta abajo del todo.", f: [toca(P(3, 0)[0], 6, 200), ...cae("y1", 3, 5, C.amarillo), vete(90, 4, 200), ...cae("r1", 6, 5, C.rojo)] },
        { t: "Fíjate en las del otro: si junta 3, <b>tápale</b> a tiempo.",
          f: [...cae("y2", 2, 5, C.amarillo, 500), ...cae("r2", 6, 4, C.rojo, 500), ...cae("y3", 4, 5, C.amarillo, 500), ...cae("r3", 6, 3, C.rojo, 500), { a: h.luz(...P(6, 2), 12, { cl: "red mal" }), _ms: 700 }, toca(P(6, 0)[0], 6, 200), ...cae("y4", 6, 2, C.amarillo), { a: null }] },
        { t: "Gana quien junte primero <b>4 fichas suyas seguidas</b>: en horizontal, vertical o diagonal.",
          f: [vete(95, 4, 100), ...cae("r4", 1, 5, C.rojo, 500), toca(P(5, 0)[0], 6, 200), ...cae("y5", 5, 5, C.amarillo),
            Object.assign({ _ms: 500 }, ...[2, 3, 4, 5].map((i, n) => ({ ["l" + n]: h.luz(...P(i, 5), 12, { cl: "red" }) }))), { w: h.txt(50, 6, "¡4 en raya!", { cl: "bien grande" }), _ms: 1300 }] },
      ],
    };
  });

  /* ================= PUNTOS Y CAJAS ================= */
  D("cajas", () => {
    const X = (i) => 18 + i * 21;
    let fondo = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) fondo += `<div class="vd-cel vdx-pto" style="left:${X(i)}%;top:${X(j)}%"></div>`;
    const hz = (i, j, col) => ({ x: X(i) + 10.5, y: X(j), w: 17, ar: 17 / 2, cl: "vd-caja", bg: col, z: 4, o: 1, html: "" });
    const vt = (i, j, col) => ({ x: X(i), y: X(j) + 10.5, w: 2, ar: 2 / 17, cl: "vd-caja", bg: col, z: 4, o: 1, html: "" });
    const caja = (i, j, col) => h.caja(X(i) + 10.5, X(j) + 10.5, 17, col, { o: 0.85, z: 1 });
    const A = C.azul, R = C.rojo;
    return {
      css: ".vdx-pto{width:3.2%;height:3.2%;border-radius:50%;background:#2a1d15;transform:translate(-50%,-50%)}",
      fondo,
      pasos: [
        { t: "Por turnos, toca entre dos puntos vecinos para trazar una <b>raya</b>.",
          f: [toca(X(0) + 10.5, X(0), 250), { a: hz(0, 0, A), _ms: 500 }, vete(90, 95, 200), { b: vt(0, 0, R), _ms: 600 }, toca(X(1), X(0) + 10.5, 250), { c: vt(1, 0, A), _ms: 500 }, vete(90, 95, 200), { d: hz(2, 1, R), _ms: 600 }] },
        { t: "¡Ojo! Si pones el <b>tercer lado</b> de una caja, el otro la cerrará.",
          f: [{ l: h.luz(X(0) + 10.5, X(0) + 10.5, 18, { cl: "mal" }), _ms: 900 }, { l: null, e: hz(0, 1, R), _ms: 500 }, { f: caja(0, 0, R), _ms: 1000 }] },
        { t: "Quien cierra los 4 lados se queda la caja y <b>vuelve a jugar</b>.",
          f: [{ g: hz(1, 0, R), _ms: 500 }, { k: hz(1, 1, R), _ms: 400 }, { m: caja(1, 0, R), t: h.txt(50, 95, "Cierra otra y repite", { cl: "oscuro" }), _ms: 1200 }, { t: null }] },
        { t: "Cuando ya no quedan rayas, gana quien tenga <b>más cajas</b>.", f: [{ t: h.txt(50, 95, "Rojo 2 · Azul 0", { cl: "bien" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= REVERSI ================= */
  D("reversi", () => {
    const g = h.rejilla(8, 8, 2, 2, 96, 96, "#2e6f40", "borde");
    const P = (i, j) => g.p(i, j), N = C.negro, B = "#fbf7ef";
    const f = (i, j, col) => h.ficha(...P(i, j), col, { w: 10 });
    const gira = (k, col) => [{ [k]: { s: 0.05 }, _ms: 200 }, { [k]: { bg: col, s: 1 }, _ms: 350 }];
    return {
      fondo: g.html,
      pasos: [
        { t: "Empiezan 4 fichas en el centro. Las <b>negras</b> mueven primero.", f: [{ a: f(3, 3, B), b: f(4, 4, B), c: f(4, 3, N), d: f(3, 4, N), _ms: 1200 }] },
        { t: "Pon tu ficha de forma que <b>encierres</b> en línea recta fichas del otro. Solo valen las casillas que brillan.",
          f: [Object.assign({ _ms: 1200 }, ...[[2, 3], [3, 2], [4, 5], [5, 4]].map(([i, j], n) => ({ ["l" + n]: h.luz(...P(i, j), 11) })))] },
        { t: "Las fichas encerradas <b>se dan la vuelta</b> y pasan a ser tuyas.",
          f: [toca(...P(2, 3), 300), { l0: null, l1: null, l2: null, l3: null, e: f(2, 3, N), _ms: 400 }, ...gira("a", N), vete(...P(6, 7), 500), { g: f(2, 2, B), _ms: 400 }, ...gira("a", B)] },
        { t: "Si no puedes poner en ningún sitio, pasas. Cuando nadie puede jugar, gana quien tenga <b>más fichas</b>.",
          f: [{ t: h.txt(50, 50, "Negras 3 · Blancas 3", { cl: "oscuro grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= DAMAS ================= */
  D("damas", () => {
    const g = h.rejilla(8, 8, 2, 2, 96, 96, (i, j) => ((i + j) % 2 ? CAS_OS : CAS_CL));
    const P = (i, j) => g.p(i, j);
    const yo = (i, j) => h.ficha(...P(i, j), "#fbf7ef", { w: 10, cl: "claro" }), el = (i, j) => h.ficha(...P(i, j), C.rojo, { w: 10 });
    const corona = '<svg viewBox="0 0 24 24" width="62%" aria-hidden="true"><path d="M3 18 5 7l4.5 5L12 5l2.5 7L19 7l2 11z" fill="#c69255" stroke="#2a1d15" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    return {
      fondo: g.html,
      pasos: [
        { t: "Se juega solo por las casillas <b>oscuras</b>. Tus fichas avanzan <b>una casilla en diagonal hacia delante</b>.",
          f: [{ y1: yo(2, 5), y2: yo(0, 5), y3: yo(5, 6), y4: yo(6, 5), e1: el(4, 3), e2: el(6, 1), e3: el(1, 2), e4: el(2, 1), _ms: 600 }, toca(...P(2, 5), 300),
            { p1: h.ficha(...P(3, 4), "rgba(242,193,78,.8)", { w: 5 }), p2: h.ficha(...P(1, 4), "rgba(242,193,78,.8)", { w: 5 }), _ms: 700 }, toca(...P(3, 4), 200), { p1: null, p2: null }, mueve("y1", ...P(3, 4), 900)] },
        { t: "Para <b>comer</b>, salta por encima de una ficha del otro si detrás hay hueco. Comer es <b>obligatorio</b>.",
          f: [vete(...P(7, 7), 300), { s: h.luz(...P(3, 4), 11), _ms: 800 }, toca(...P(3, 4), 300), { s: null, _ms: 100 }, mueve("y1", ...P(5, 2), 500), { e1: { s: 0.2, o: 0 }, _ms: 600 }, { e1: null }] },
        { t: "Si después puedes seguir saltando, <b>sigues</b> en la misma jugada.", f: [mueve("y1", ...P(7, 0), 500), { e2: { s: 0.2, o: 0 }, _ms: 600 }, { e2: null, _ms: 300 }] },
        { t: "Si llegas a la última fila, se corona y es <b>dama</b>: va en diagonal a cualquier distancia, hacia delante y hacia atrás.",
          f: [{ y1: { html: corona }, _ms: 900 }, Object.assign({ _ms: 1400 }, ...[[6, 1], [5, 2], [4, 3], [3, 4], [2, 5]].map(([i, j], n) => ({ ["d" + n]: h.ficha(...P(i, j), "rgba(242,193,78,.8)", { w: 5 }) })))] },
        { t: "Gana quien deje al otro <b>sin fichas</b> o sin poder moverse.", f: [{ d0: null, d1: null, d2: null, d3: null, d4: null, _ms: 1400 }] },
      ],
    };
  });

  /* ================= HEX ================= */
  D("hex", () => {
    const n = 5, W = 12, X0 = 15, Y0 = 28, DY = W * 0.866;
    const P = (i, j) => [X0 + (i + j * 0.5) * W, Y0 + j * DY];
    const hexa = (x, y) => { const r = W / 1.732; let pts = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; pts.push((x + r * Math.cos(a)).toFixed(2) + "," + (y + r * Math.sin(a) * 1).toFixed(2)); } return `<polygon points="${pts.join(" ")}" fill="#efe0c6" stroke="#a97c52" stroke-width=".5"/>`; };
    let s = "";
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s += hexa(...P(i, j));
    const [a0, a1] = [P(0, 0), P(n - 1, 0)], [b0, b1] = [P(0, n - 1), P(n - 1, n - 1)];
    const borde = `<path d="M${a0[0] - 5} ${a0[1] - 8}H${a1[0] + 5}" stroke="${C.azul}" stroke-width="2.4" stroke-linecap="round"/><path d="M${b0[0] - 5} ${b0[1] + 8}H${b1[0] + 5}" stroke="${C.azul}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${a0[0] - 9} ${a0[1]}L${b0[0] - 9} ${b0[1]}" stroke="${C.rojo}" stroke-width="2.4" stroke-linecap="round"/><path d="M${a1[0] + 9} ${a1[1]}L${b1[0] + 9} ${b1[1]}" stroke="${C.rojo}" stroke-width="2.4" stroke-linecap="round"/>`;
    const fondo = `<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">${s}${borde}</svg>`;
    const R = (i, j) => h.ficha(...P(i, j), C.azul, { w: 8.5 }), A = (i, j) => h.ficha(...P(i, j), C.rojo, { w: 8.5 });
    return {
      fondo,
      pasos: [
        { t: "Cada uno tiene dos lados de su color: <b>azul</b> arriba y abajo, <b>terracota</b> a izquierda y derecha.", f: [{ t: h.txt(50, 8, "Tú: azul", { cl: "oscuro" }), _ms: 1500 }] },
        { t: "Por turnos pones una ficha en un hexágono vacío. Las fichas no se mueven ni se quitan.",
          f: [{ t: null }, toca(...P(2, 2), 250), { r1: R(2, 2), _ms: 500 }, vete(90, 95, 200), { a1: A(1, 2), _ms: 600 }, toca(...P(2, 1), 250), { r2: R(2, 1), _ms: 500 }, vete(90, 95, 200), { a2: A(2, 3), _ms: 600 }] },
        { t: "Gana quien una sus dos lados con una <b>cadena de fichas pegadas</b>. ¡Corta la cadena del otro por el camino!",
          f: [toca(...P(1, 3), 250), { r3: R(1, 3), _ms: 500 }, vete(90, 95, 200), { a3: A(3, 0), _ms: 500 }, toca(...P(2, 0), 250), { r4: R(2, 0), _ms: 500 }, vete(90, 95, 200), { a4: A(0, 4), _ms: 500 }, toca(...P(1, 4), 250), { r5: R(1, 4), _ms: 400 },
            Object.assign({ _ms: 500 }, ...[[2, 0], [2, 1], [2, 2], [1, 3], [1, 4]].map(([i, j], k) => ({ ["l" + k]: h.luz(...P(i, j), 10, { cl: "red" }) }))), { t: h.txt(50, 8, "¡Arriba y abajo unidos!", { cl: "bien" }), _ms: 1400 }] },
        { t: "Nunca hay empate: alguien acaba uniendo sus lados. El <b>centro</b> es buen sitio para empezar.", f: [{ _ms: 1500 }] },
      ],
    };
  });

  /* ================= HUNDIR LA FLOTA ================= */
  D("flota", () => {
    const g = h.rejilla(6, 6, 10, 12, 80, 80, "#a9c9e3", "borde");
    const P = (i, j) => g.p(i, j), cw = g.cw;
    const barco = (i, j, largo, vert) => ({ x: vert ? P(i, j)[0] : P(i, j)[0] + (largo - 1) * cw / 2, y: vert ? P(i, j)[1] + (largo - 1) * cw / 2 : P(i, j)[1], w: vert ? cw * 0.8 : cw * largo - cw * 0.2, ar: vert ? 0.8 / (largo - 0.2) : (largo - 0.2) / 0.8, cl: "vd-caja vdx-barco", bg: "#6b5848", z: 3, o: 1, html: "" });
    const agua = (i, j) => h.ficha(...P(i, j), "#2f5f9e", { w: 4 }), tocado = (i, j) => h.caja(...P(i, j), cw * 0.7, C.rojo, { r: 45, z: 5 });
    return {
      css: ".vdx-barco{border-radius:3cqw;box-shadow:inset 0 -.8cqw 0 rgba(0,0,0,.25)}",
      fondo: g.html,
      pasos: [
        { t: "Cada uno coloca sus barcos en su mar sin que el otro los vea. Los barcos <b>no pueden tocarse</b>.",
          f: [{ t: h.txt(50, 5, "Tu mar", { cl: "oscuro" }), b1: barco(0, 0, 4), b2: barco(5, 1, 3, 1), b3: barco(1, 3, 2, 1), b4: barco(3, 5, 3), _ms: 1100 }, toca(...P(1, 3), 300), { b3: barco(2, 3, 2, 1), _ms: 900 }] },
        { t: "Por turnos, disparas tocando una casilla del <b>mar del otro</b>.",
          f: [{ b1: null, b2: null, b3: null, b4: null, t: h.txt(50, 5, "Mar del rival", { cl: "oscuro" }), _ms: 700 }, toca(...P(1, 1), 300), { s1: agua(1, 1), m: h.txt(50, 52, "Agua", { cl: "grande" }), _ms: 1200 }, { m: null }] },
        { t: "Si das a un barco es <b>tocado</b> y <b>vuelves a disparar</b>. Si fallas, le toca al otro.",
          f: [toca(...P(4, 2), 300), { s2: tocado(4, 2), m: h.txt(50, 52, "¡Tocado! Repites", { cl: "mal grande" }), _ms: 1300 }, { m: null }, toca(...P(4, 3), 300), { s3: tocado(4, 3), _ms: 600 }] },
        { t: "Cuando le das a todas sus casillas, el barco está <b>hundido</b>. Gana quien hunda toda la flota del otro.",
          f: [toca(...P(4, 4), 300), { h1: Object.assign(barco(4, 2, 3, 1), { o: 0.8, z: 2 }), s4: tocado(4, 4), m: h.txt(50, 52, "¡Hundido!", { cl: "mal grande" }), _ms: 1600 }] },
      ],
    };
  });

  /* ================= PALILLOS ================= */
  D("palillos", () => {
    const filas = [1, 3, 5, 7], Y = (f) => 16 + f * 21;
    const pal = (f, i, n) => ({ x: 50 + (i - (n - 1) / 2) * 10, y: Y(f), w: 2.6, ar: 2.6 / 15, cl: "vd-caja vdx-pal", bg: "#c69255", z: 3, o: 1, html: "" });
    const todos = {}; filas.forEach((n, f) => { for (let i = 0; i < n; i++) todos[`p${f}${i}`] = pal(f, i, n); });
    const marca = (f, desde, n) => { const o = { _ms: 500 }; for (let i = desde; i < n; i++) o[`p${f}${i}`] = { bg: "#c8432b" }; return o; };
    const quita = (f, desde, n) => { const o = { _ms: 600 }; for (let i = desde; i < n; i++) o[`p${f}${i}`] = { y: Y(f) - 8, o: 0 }; return o; };
    return {
      css: ".vdx-pal{border-radius:1cqw;box-shadow:0 .5cqw 0 #8f6428}",
      fondo: "",
      pasos: [
        { t: "Hay varias filas de palillos. En tu turno eliges <b>una sola fila</b>.", f: [Object.assign({}, todos, { _ms: 1300 })] },
        { t: "Toca un palillo: se marcan ese y los de su derecha. Luego pulsa <b>Quitar</b>.", f: [toca(pal(3, 4, 7).x, Y(3), 300), marca(3, 4, 7), { q: h.txt(50, 97, "Quitar", { cl: "mal" }), _ms: 500 }, toca(50, 97, 300), quita(3, 4, 7), { q: null }] },
        { t: "Luego le toca al otro, que también quita los que quiera de una fila.", f: [vete(90, 5, 200), marca(2, 0, 5), quita(2, 0, 5)] },
        { t: "<b>Quien se lleve el último palillo pierde.</b> Intenta dejarle al otro sin salida.", f: [{ t: h.txt(50, 50, "¡No te quedes el último!", { cl: "oscuro grande" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= 10.000 ================= */
  D("diezmil", () => {
    const X = (i) => 12 + i * 15.2;
    const tira = (vals, ks) => { const f = []; for (let r = 0; r < 4; r++) { const o = { _ms: 110 }; ks.forEach((i) => (o["d" + i] = h.dado(X(i), 42, 1 + Math.floor(Math.random() * 6), { w: 12.5, r: Math.random() * 90 - 45 }))); f.push(o); }
      const o = { _ms: 600 }; ks.forEach((i, n) => (o["d" + i] = h.dado(X(i), 42, vals[n], { w: 12.5, r: 0 }))); f.push(o); return f; };
    const aparta = (i, x) => [toca(X(i), 42, 200), { ["d" + i]: { cl: "vd-dado sel", y: 78, x }, _ms: 400 }];
    return {
      fondo: h.rotulo(50, 64, "Apartados"),
      pasos: [
        { t: "En tu turno tiras los <b>6 dados</b>.", f: [{ b: h.txt(50, 12, "Tirar", { cl: "bien grande" }), _ms: 300 }, toca(50, 12, 200), ...tira([1, 3, 5, 3, 6, 2], [0, 1, 2, 3, 4, 5])] },
        { t: "Aparta al menos un dado que puntúe: cada <b>1 vale 100</b> y cada <b>5 vale 50</b>.", f: [...aparta(0, 22), ...aparta(2, 36), { p: h.txt(75, 78, "150", { cl: "bien" }), _ms: 1100 }] },
        { t: "Tres dados iguales valen su número × 100 (tres 1 = 1.000). Puedes <b>plantarte</b> o <b>tirar los que quedan</b>.",
          f: [toca(50, 12, 200), ...tira([3, 3, 3, 4], [1, 3, 4, 5]), { l1: h.luz(X(1), 42, 14), l3: h.luz(X(3), 42, 14), l4: h.luz(X(4), 42, 14), _ms: 800 }, { l1: null, l3: null, l4: null, d1: { y: 78, x: 50, cl: "vd-dado sel" }, d3: { y: 78, x: 64, cl: "vd-dado sel" }, d4: { y: 78, x: 78, cl: "vd-dado sel" }, p: h.txt(50, 94, "150 + 300 = 450", { cl: "bien" }), _ms: 1200 }] },
        { t: "Pero si en una tirada <b>no puntúa ningún dado</b>, pierdes lo de ese turno. Gana el primero en llegar a la meta.",
          f: [toca(50, 12, 200), ...tira([4], [5]), { p: h.txt(50, 94, "¡Sin puntos! Pierdes los 450", { cl: "mal" }), _ms: 1600 }] },
      ],
    };
  });

  /* ================= CÓDIGO DE COLORES ================= */
  D("colores", () => {
    const CL = ["#c8432b", "#2f5f9e", "#2e7d4a", "#e0a92e", "#7a5a86", "#fbf7ef"];
    const X = (i) => 16 + i * 14, Y = (r) => 36 + r * 19;
    const fila = (r, cs, pre) => Object.assign({}, ...cs.map((c, i) => ({ [pre + r + i]: h.ficha(X(i), Y(r), CL[c], { w: 10, cl: c === 5 ? "claro" : "" }) })));
    const pistas = (r, neg, bla) => { const o = {}; for (let k = 0; k < 4; k++) o[`k${r}${k}`] = h.ficha(80 + (k % 2) * 6, Y(r) - 3 + Math.floor(k / 2) * 6, k < neg ? "#2a1d15" : k < neg + bla ? "#fbf7ef" : "rgba(42,29,21,.15)", { w: 4.5 }); return o; };
    const COD = [0, 3, 1, 1];
    return {
      fondo: h.rect(8, 6, 60, 15, "#6b5848", "vdx-redondo") + h.rotulo(84, 14, "Código"),
      css: ".vdx-redondo{border-radius:2cqw}",
      pasos: [
        { t: "Uno <b>esconde un código</b> de 4 colores (se pueden repetir). El otro lo tiene que <b>adivinar</b>.",
          f: [Object.assign({}, ...COD.map((c, i) => ({ ["c" + i]: h.ficha(X(i), 13.5, CL[c], { w: 10 }) })), { _ms: 1200 }), Object.assign({}, ...COD.map((c, i) => ({ ["c" + i]: { bg: "#3f3027" } })), { _ms: 600 })] },
        { t: "Pones 4 colores y recibes pistas: <b>negra</b> = color bien puesto en su sitio, <b>blanca</b> = está, pero en otro sitio.",
          f: [toca(X(0), Y(0), 200), fila(0, [0, 1, 2, 4], "g"), { _ms: 600 }, pistas(0, 1, 1), { _ms: 1500 }] },
        { t: "Las pistas no dicen cuál es cuál. ¡A deducir!", f: [fila(1, [0, 3, 2, 1], "g"), { _ms: 500 }, pistas(1, 3, 0), { _ms: 1300 }, fila(2, [0, 3, 1, 1], "g"), { _ms: 500 }, pistas(2, 4, 0), { _ms: 400 }] },
        { t: "¡Cuatro negras! Luego se cambian los papeles. <b>Gana quien necesite menos intentos.</b>",
          f: [Object.assign({}, ...COD.map((c, i) => ({ ["c" + i]: { bg: CL[c] } })), { _ms: 400 }), { t: h.txt(50, 97, "¡En 3 intentos!", { cl: "bien" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= CARTAS DE COLORES ================= */
  D("colorines", () => {
    const CL = { r: "#c8432b", a: "#2f5f9e", v: "#2e7d4a", m: "#e0a92e", n: "#2a1d15" };
    const carta = (x, y, c, v, o = {}) => ({ x, y, w: o.w || 15, ar: 0.68, cl: "vd-carta vdx-col", bg: CL[c], z: o.z || 4, o: 1, r: o.r || 0, html: v === "Color" ? `<svg viewBox="0 0 20 20" width="62%" aria-hidden="true"><path d="M10 10V1a9 9 0 0 1 9 9z" fill="#c8432b"/><path d="M10 10h9a9 9 0 0 1-9 9z" fill="#2f5f9e"/><path d="M10 10v9a9 9 0 0 1-9-9z" fill="#2e7d4a"/><path d="M10 10H1a9 9 0 0 1 9-9z" fill="#e0a92e"/><circle cx="10" cy="10" r="9" fill="none" stroke="#fff" stroke-width="1.2"/></svg>` : `<span class="vdx-cn">${v}</span>` });
    const mesa = (k) => ({ [k]: { x: 58, y: 42, z: 4 + parseInt(k.slice(1), 10), r: (parseInt(k.slice(1), 10) * 17) % 20 - 10 } });
    return {
      css: ".vdx-col{box-shadow:inset 0 0 0 .8cqw #fbf7ef,0 .6cqw 0 #b89f82,0 1cqw 1.6cqw rgba(42,29,21,.3)}.vdx-cn{font:800 6.4cqw/1 var(--titulo,Georgia),serif;color:#fff;text-shadow:0 .4cqw 0 rgba(0,0,0,.35)}",
      fondo: h.rotulo(50, 68, "Tu mano"),
      pasos: [
        { t: "Cada uno empieza con <b>7 cartas</b>. Gana quien se quede <b>sin cartas</b> primero.",
          f: [{ mz: h.dorso(30, 42, { w: 15 }), c0: carta(58, 42, "a", 5), y1: carta(14, 85, "a", 2), y2: carta(32, 85, "r", 5), y3: carta(50, 85, "v", 7), y4: carta(68, 85, "m", "+2"), y5: carta(86, 85, "n", "Color", { w: 15 }), _ms: 1300 }] },
        { t: "Juega una carta del <b>mismo color</b> o con el <b>mismo número</b> que la de la mesa.",
          f: [toca(14, 85, 250), Object.assign(mesa("c1"), { _ms: 700 }), { c1: carta(58, 42, "a", 2, { z: 5, r: 6 }), y1: null, _ms: 500 }, vete(80, 12, 200), { c2: carta(58, 42, "r", 2, { z: 6, r: -5 }), _ms: 800 }, toca(32, 85, 250), { c3: carta(58, 42, "r", 5, { z: 7, r: 4 }), y2: null, _ms: 900 }] },
        { t: "Si no puedes (o no quieres), toca el <b>mazo</b>: robas una carta y pasa el turno.", f: [toca(30, 42, 250), { y6: Object.assign(h.dorso(30, 42, { w: 15 }), { z: 6 }), _ms: 200 }, mueve("y6", 32, 85, 500), { y6: carta(32, 85, "a", 9), _ms: 700 }] },
        { t: "Cartas especiales: <b>Salta</b> (el siguiente pierde turno), <b>Cambio</b> de sentido, <b>+2</b> (roba 2) y <b>Color</b> (eliges el color; con +4, roba 4).",
          f: [toca(86, 85, 250), { y5: { x: 58, y: 42, z: 9 }, _ms: 700 }, Object.assign({ _ms: 600 }, ...["r", "a", "v", "m"].map((c, i) => ({ ["e" + i]: h.caja(32 + i * 12, 18, 9, CL[c]) }))), toca(56, 18, 300), { y5: carta(58, 42, "v", "Color", { z: 9 }), e0: null, e1: null, e2: null, e3: null, _ms: 1300 }] },
      ],
    };
  });

  /* ================= PALABRA EN CLAVE ================= */
  D("clave", () => {
    const X = (i) => 13 + i * 13.5, Y = (r) => 14 + r * 16.5;
    const letra = (r, i, l, bg) => h.caja(X(i), Y(r), 12, bg || "#fbf7ef", { t: l, cl: "vdx-le" });
    const escribe = (r, w) => w.split("").map((l, i) => ({ [`l${r}${i}`]: letra(r, i, l), _ms: 180 }));
    const cuenta = (r, v, a, g) => ({ [`n${r}`]: { x: 87, y: Y(r), w: 19, cl: "vd-txt vdx-cnt", z: 5, o: 1, html: `<i style="background:#2e7d4a">${v}</i><i style="background:#e0a92e">${a}</i><i style="background:#8a7d70">${g}</i>` }, _ms: 1000 });
    return {
      css: ".vdx-le{color:#2a1d15;font:800 6cqw/1 var(--titulo,Georgia),serif;box-shadow:inset 0 0 0 .5cqw #d8cbb8,0 .5cqw 0 #b89f82}.vdx-cnt{padding:1cqw;gap:1cqw;display:flex}.vdx-cnt i{font:800 4cqw/1 'Jakarta',sans-serif;color:#fff;font-style:normal;width:5cqw;height:5cqw;border-radius:1cqw;display:flex;align-items:center;justify-content:center}",
      fondo: "",
      pasos: [
        { t: "Hay una <b>palabra secreta de 5 letras</b> y tienes <b>7 intentos</b>. Escribe una palabra y pulsa Enviar.", f: [...escribe(0, "PLATO"), { _ms: 500 }] },
        { t: "Te dice <b>cuántas</b> letras están bien colocadas (verde), cuántas están en otro sitio (amarillo) y cuántas no están (gris)… pero <b>no cuáles</b>.", f: [cuenta(0, 1, 1, 3), { _ms: 1200 }] },
        { t: "Toca las letras de tus intentos para <b>marcarlas</b> y deducir: verde, dudosa o descartada. Es solo para ti.",
          f: [toca(X(0), Y(0), 250), { l00: { bg: "#e7b3a4" }, _ms: 400 }, toca(X(3), Y(0), 250), { l03: { bg: "#e7b3a4" }, _ms: 400 }, ...escribe(1, "MANTA"), cuenta(1, 3, 0, 2)] },
        { t: "Con varios jugadores, todos buscáis <b>la misma palabra a la vez</b>: gana quien la acierte antes.",
          f: [...escribe(2, "MANGO"), cuenta(2, 5, 0, 0), Object.assign({ _ms: 1300 }, ...[0, 1, 2, 3, 4].map((i) => ({ [`l2${i}`]: { bg: "#9fd0ad" } })))] },
      ],
    };
  });

  /* ================= ¿QUÉ TENGO EN EL COCO? ================= */
  D("coco", () => {
    const movil = (palabra, r) => ({ x: 50, y: 30, w: 46, ar: 2, cl: "vd-caja vdx-movil", bg: "#2a1d15", z: 6, o: 1, r: r || 0, html: `<span>${palabra}</span>` });
    return {
      css: ".vdx-movil{border-radius:3cqw;background:#fbf7ef!important;border:1.4cqw solid #2a1d15;box-shadow:0 .8cqw 0 #000}.vdx-movil span{font:800 6.2cqw/1 var(--titulo,Georgia),serif;color:#2a1d15}.vdx-cara{border-radius:50%}",
      fondo: "",
      pasos: [
        { t: "Por turnos, uno <b>se pone el móvil en la frente</b>, con la pantalla hacia los demás. Él no la ve.",
          f: [{ cab: h.caja(50, 58, 44, "#e8b98f", { cl: "vdx-cara", z: 3, t: "<svg viewBox='0 0 40 40' width='60%'><circle cx='14' cy='22' r='2.2' fill='#2a1d15'/><circle cx='26' cy='22' r='2.2' fill='#2a1d15'/><path d='M14 30q6 4 12 0' stroke='#2a1d15' stroke-width='2' fill='none' stroke-linecap='round'/></svg>" }), _ms: 400 }, { m: movil("JIRAFA"), _ms: 1400 }] },
        { t: "Los demás le dan <b>pistas hablando</b>, sin decir la palabra.", f: [{ p1: h.txt(24, 88, "«Cuello muy largo»", { cl: "habla" }), _ms: 1200 }, { p2: h.txt(72, 96, "«Vive en África»", { cl: "oscuro" }), _ms: 1300 }] },
        { t: "Si acierta, <b>inclina el móvil hacia abajo</b> (o alguien pulsa ¡Acertó!): +1 punto.",
          f: [{ p1: null, p2: null, m: { r: 0, y: 34, s: 0.92 }, _ms: 400 }, { m: { y: 30, s: 1 }, ok: h.txt(50, 6, "¡Acertó! +1", { cl: "bien grande" }), _ms: 900 }, { ok: null, m: movil("TRACTOR"), _ms: 900 }] },
        { t: "Si se atasca, <b>inclínalo hacia arriba</b> para pasar. Cada ronda dura <b>60 segundos</b>.",
          f: [{ m: { y: 26, s: 0.92 }, _ms: 400 }, { m: { y: 30, s: 1 }, ok: h.txt(50, 6, "Pasa", { cl: "oscuro grande" }), _ms: 800 }, { ok: null, m: movil("PARAGUAS"), t: h.txt(86, 6, "0:42", { cl: "oscuro" }), _ms: 1200 }] },
      ],
    };
  });

  /* ================= MOSAICO VELOZ ================= */
  D("mosaico", () => {
    const CL = { R: "#c8432b", A: "#2f5f9e", V: "#2e7d4a", M: "#e0a92e" };
    const g = h.rejilla(5, 5, 16, 30, 68, 68, "#e3cfaf", "borde");
    const P = (i, j) => g.p(i, j), cw = g.cw;
    // tablero resuelto con el hueco en (4,2); se juega deshaciendo dos movimientos
    const SOL = ["MVAMR", "ARAR.", "AAVAM", "VRARV", "MMVRA"].map((f) => f.split(""));
    const ini = SOL.map((f) => f.slice());
    ini[2][4] = ini[2][3]; ini[2][3] = ini[1][3]; ini[1][3] = ".";
    // fichas con clave fija para que se deslicen
    const pos = {}; const fichas = {}; let n = 0;
    ini.forEach((f, j) => f.forEach((c, i) => { if (c !== ".") { const k = "t" + n++; pos[i + "," + j] = k; fichas[k] = h.caja(...P(i, j), cw - 1.2, CL[c], { cl: "vdx-tes" }); } }));
    const MUES = [["R", "A", "R"], ["A", "V", "A"], ["R", "A", "R"]];
    let fondo = g.html + `<div class="vd-cel" style="left:${16 + cw}%;top:${30 + cw}%;width:${cw * 3}%;height:${cw * 3}%;box-shadow:0 0 0 .9cqw #c9a24a"></div>`;
    MUES.forEach((f, j) => f.forEach((c, i) => (fondo += h.rect(41 + i * 6, 4 + j * 6, 5.4, 5.4, CL[c], "vdx-tes"))));
    fondo += h.rotulo(25, 13, "Dibujo:");
    const k1 = pos["3,2"], k2 = pos["4,2"];
    return {
      css: ".vdx-tes{border-radius:1cqw;box-shadow:inset 0 -.6cqw 0 rgba(0,0,0,.2)}",
      fondo,
      pasos: [
        { t: "Arriba ves el <b>dibujo de muestra</b>. Tienes que formarlo en el <b>cuadrado central</b> del tablero (el del marco dorado).", f: [Object.assign({}, fichas, { _ms: 1500 })] },
        { t: "Toca (o arrastra) una ficha de la misma fila o columna que el <b>hueco</b>: se desliza hacia él.", f: [toca(...P(3, 2), 300), mueve(k1, ...P(3, 1), 900)] },
        { t: "Ve moviendo fichas hasta que el centro sea igual que la muestra.", f: [toca(...P(4, 2), 300), mueve(k2, ...P(3, 2), 900), vete(95, 95, 200), { ok: h.luz(...P(2, 2), cw * 3 + 2), _ms: 900 }] },
        { t: "Todos jugáis a la vez, cada uno en su móvil. <b>Gana quien lo complete primero.</b>", f: [{ t: h.txt(80, 13, "¡Primero!", { cl: "bien" }), _ms: 1500 }] },
      ],
    };
  });

  /* ================= SOLITARIO ================= */
  D("klondike", () => {
    const X = (i) => 8 + i * 14, Yc = 36;
    const F = (x, y, v, p, o) => h.francesa(x, y, v, p, Object.assign({ w: 12.4 }, o || {}));
    const ini = {};
    const ARR = [["K", "♠"], ["7", "♠"], ["Q", "♥"], ["6", "♥"], ["9", "♣"], ["A", "♦"], ["4", "♣"]];
    for (let i = 0; i < 7; i++) { const nd = Math.min(i, 3); for (let d = 0; d < nd; d++) ini[`d${i}${d}`] = h.dorso(X(i), Yc + d * 4, { w: 12.4, ar: 0.7, z: 3 + d }); ini["c" + i] = F(X(i), Yc + nd * 4, ...ARR[i], { z: 3 + nd }); }
    ini.mazo = h.dorso(X(0), 11, { w: 12.4, ar: 0.7 });
    let fondo = ""; for (let k = 0; k < 4; k++) fondo += `<div class="vd-cel" style="left:${X(3 + k) - 6.2}%;top:${11 - 8.9}%;width:12.4%;height:17.7%;border-radius:1.4cqw;box-shadow:inset 0 0 0 .5cqw rgba(42,29,21,.25)"></div>`;
    return {
      fondo,
      pasos: [
        { t: "Objetivo: llevar todas las cartas a los <b>4 montones de arriba</b>, uno por palo, de la A a la K.", f: [Object.assign({}, ini, { _ms: 1400 })] },
        { t: "En las columnas se apilan en <b>orden descendente y alternando color</b>: un 6 rojo sobre un 7 negro.",
          f: [toca(X(3), Yc + 12, 250), { c3: { cl: "vd-carta fr sel" }, _ms: 300 }, toca(X(1), Yc + 4, 250), { c3: { x: X(1), y: Yc + 11, z: 9, cl: "vd-carta fr" }, _ms: 600 }, { d32: F(X(3), Yc + 8, "J", "♣", { z: 5 }), _ms: 1000 }] },
        { t: "Toca dos veces una carta para <b>subirla a su montón</b>. Los ases, siempre arriba.", f: [toca(X(5), Yc + 12, 150), toca(X(5), Yc + 12, 200), mueve("c5", X(3), 11, 900, { z: 9 }), { d52: F(X(5), Yc + 8, "5", "♦", { z: 5 }), _ms: 800 }] },
        { t: "Toca el <b>mazo</b> para robar. Si se acaba, tócalo otra vez para darle la vuelta.", f: [toca(X(0), 11, 250), { rb: F(X(0), 11, "3", "♥", { z: 6 }), _ms: 100 }, mueve("rb", X(1) + 2, 11, 900)] },
        { t: "Solo una <b>K</b> puede ir a una columna vacía. Si te equivocas, «Deshacer».", f: [{ _ms: 1500 }] },
      ],
    };
  });

  /* ================= SPIDER ================= */
  D("spider", () => {
    const X = (i) => 10 + i * 16, Y = (n) => 12 + n * 4.6;
    const F = (x, y, v, p, o) => h.francesa(x, y, v, p || "♠", Object.assign({ w: 13.5 }, o || {}));
    const col = (i, vs, d) => { const o = {}; for (let k = 0; k < d; k++) o[`d${i}${k}`] = h.dorso(X(i), Y(k), { w: 13.5, ar: 0.7, z: 3 + k }); vs.forEach((v, k) => (o[`c${i}${v}`] = F(X(i), Y(d + k), v, "♠", { z: 3 + d + k }))); return o; };
    const sec = ["K", "Q", "J", "10", "9", "8"], baja = ["7", "6", "5", "4", "3", "2"];
    const de = (v) => (sec.includes(v) ? "c0" : v === "A" ? "c4" : "c2") + v;
    return {
      fondo: "",
      pasos: [
        { t: "Objetivo: formar <b>escaleras completas del mismo palo, de K a A</b>. Cada una completa se retira sola.",
          f: [Object.assign(col(0, sec, 1), col(1, ["8"], 2), col(2, baja, 1), col(3, ["9"], 3), col(4, ["A"], 2), col(5, ["10"], 1), { _ms: 1500 })] },
        { t: "Pon una carta sobre otra <b>un número mayor</b>, del palo que sea. Pero solo se mueven <b>juntas</b> las cartas seguidas del mismo palo.",
          f: [toca(X(2), Y(1), 250), Object.assign({ _ms: 500 }, ...baja.map((v) => ({ [`c2${v}`]: { cl: "vd-carta fr sel" } }))),
            Object.assign({ _ms: 700 }, ...baja.map((v, k) => ({ [`c2${v}`]: { x: X(0), y: Y(7 + k), z: 10 + k, cl: "vd-carta fr" } }))), { d20: F(X(2), Y(0), "J", "♥", { z: 3 }), _ms: 700 }] },
        { t: "Al completar la escalera de K a A, <b>se retira</b> sola.",
          f: [toca(X(4), Y(2), 250), mueve("c4A", X(0), Y(13), 800, { z: 20 }), Object.assign({ _ms: 700 }, ...sec.concat(baja, ["A"]).map((v) => ({ [de(v)]: { x: 90, y: 92, s: 0.5, o: 0 } }))),
            { d00: F(X(0), Y(0), "4", "♥", { z: 3 }), d41: F(X(4), Y(1), "Q", "♠", { z: 4 }), _ms: 800 }] },
        { t: "Sin más jugadas, pulsa <b>Repartir</b>: cae una carta nueva en cada columna (antes no puede haber columnas vacías).",
          f: [{ rp: h.txt(50, 94, "Repartir", { cl: "oscuro grande" }), _ms: 400 }, toca(50, 94, 300),
            Object.assign({ _ms: 1300 }, ...[[0, 1], [1, 3], [2, 1], [3, 4], [4, 2], [5, 2]].map(([i, n], k) => ({ ["n" + i]: h.francesa(X(i), Y(n), ["5", "Q", "3", "8", "J", "6"][k], "♥", { w: 13.5, z: 30 }) })))] },
      ],
    };
  });
  /* ================= ZORROS EN EL BOSQUE ================= */
  D("zorros", () => {
    const REG = "2200022011220112203124444", N = 5, ZC = ["#e8a088", "#a9c49b", "#f0cb74", "#a3c2dc", "#c7b5de"];
    const g = h.rejilla(N, N, 10, 14, 80, 80, (i, j) => ZC[+REG[j * N + i]], "borde");
    const P = (k) => g.p(k % N, (k / N) | 0);
    const BQ = window.Iconos && Iconos.bosque;
    let lin = "";
    for (let k = 0; k < N * N; k++) { const r = (k / N) | 0, c = k % N; if (c < N - 1 && REG[k] !== REG[k + 1]) lin += `M${c + 1} ${r}V${r + 1}`; if (r < N - 1 && REG[k] !== REG[k + N]) lin += `M${c} ${r + 1}H${c + 1}`; }
    const zr = (k) => ({ x: P(k)[0], y: P(k)[1], w: 14, cl: "vd-caja vdx-zr", z: 5, o: 1, html: BQ ? BQ.zorro() : "" });
    const ex = (k) => ({ x: P(k)[0], y: P(k)[1], w: 10, cl: "vd-caja vdx-zr", z: 4, o: 1, html: BQ ? BQ.equis() : "" });
    const bell = (i, si) => ({ x: 74 + i * 8, y: 6.5, w: 7, cl: "vd-caja vdx-zr", z: 4, o: 1, html: BQ ? BQ.bellota(si) : "" });
    const xs = (...ks) => Object.assign({}, ...ks.map((k) => ({ ["x" + k]: ex(k) })));
    const doble = (k) => [{ dedo: h.dedo(P(k)[0], P(k)[1], 1), _ms: 180 }, { dedo: h.dedo(P(k)[0], P(k)[1], 0), _ms: 80 }, { dedo: h.dedo(P(k)[0], P(k)[1], 1), ["z" + k]: zr(k), _ms: 650 }];
    return {
      css: ".vdx-zr{background:none!important;box-shadow:none!important}.vdx-zr svg{width:100%;height:100%}.vdx-marco{border-radius:3cqw;background:linear-gradient(135deg,#8a5a30,#b07a46 30%,#7c4e28 60%,#9c6a3a 85%,#6e4422);box-shadow:0 1cqw 0 #5a3a22}",
      fondo: h.rect(7, 11, 86, 86, "#8a5a30", "vdx-marco") + g.html + `<svg viewBox="0 0 5 5" preserveAspectRatio="none" style="position:absolute;left:10%;top:14%;width:80%;height:80%"><path d="${lin}" stroke="#4a2e1a" stroke-width=".07" stroke-linecap="round" fill="none"/></svg>`,
      pasos: [
        { t: "Pon <b>un zorro en cada fila, cada columna y cada color</b>. Este color azul solo tiene una casilla: ahí va uno seguro.",
          f: [{ b0: bell(0, 1), b1: bell(1, 1), b2: bell(2, 1), _ms: 500 }, { l: h.luz(P(18)[0], P(18)[1], 16), _ms: 1200 }, { l: null }, ...doble(18), { dedo: h.dedo(97, 50, 0), _ms: 500 }] },
        { t: "Ese zorro ocupa su fila, su columna y su color, y <b>nadie puede tocarlo</b>. Toca o arrastra el dedo para tachar con ✕.",
          f: [{ dedo: h.dedo(P(15)[0], P(15)[1], 1), _ms: 250 }, Object.assign(xs(15), { _ms: 200 }), { dedo: h.dedo(P(17)[0], P(17)[1], 1), ...xs(16, 17), _ms: 300 }, { dedo: h.dedo(P(19)[0], P(19)[1], 1), ...xs(19), _ms: 300 }, { dedo: h.dedo(P(12)[0], P(12)[1], 0), _ms: 300 }, { ...xs(12, 13, 14, 22, 23, 24, 3, 8), _ms: 900 }] },
        { t: "Si pones un zorro donde no puede ir, <b>pierdes una bellota</b>. Tienes tres.",
          f: [...doble(0).slice(0, 2), { dedo: h.dedo(P(0)[0], P(0)[1], 1), m: h.luz(P(0)[0], P(0)[1], 16, { cl: "mal" }), _ms: 500 }, { b2: bell(2, 0), m: null, x0: ex(0), w: h.txt(50, 5.5, "¡Ahí no!", { cl: "mal" }), _ms: 1300 }, { w: null, dedo: h.dedo(97, 50, 0), _ms: 300 }] },
        { t: "<b>Doble toque</b> pone un zorro. «Pista» te señala la siguiente deducción si te atascas.",
          f: [...doble(9), { ...xs(4, 5, 6, 7), _ms: 600 }, ...doble(2), { ...xs(1), _ms: 400 }, ...doble(21), { ...xs(11, 20), _ms: 400 }, ...doble(10), { dedo: h.dedo(97, 50, 0), w: h.txt(30, 5.5, "¡Bosque en orden!", { cl: "bien" }), _ms: 1600 }] },
      ],
    };
  });

  /* ================= EL CASO DEL RELOJERO ================= */
  D("relojero", () => {
    const IR = window.Iconos && Iconos.relojero;
    const g = h.rejilla(3, 3, 22, 30, 66, 66, () => "#fffdf8", "borde");
    const P = (k) => g.p(k % 3, (k / 3) | 0);
    const X = '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#6b3f22" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
    const V = '<svg viewBox="0 0 24 24"><path d="M5 12.6l4.8 4.8L19 7.4" stroke="#2e6f40" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    const m = (k, svg, o) => ({ x: P(k)[0], y: P(k)[1], w: 11, cl: "vd-caja vdx-rj", z: 4, o: 1, html: svg, ...(o || {}) });
    const cab = (t, i, x, y) => ({ x, y, w: 10, cl: "vd-caja vdx-rj", z: 3, o: 1, html: IR ? IR[t](i) : "" });
    const cabeceras = {};
    [[ "lug", 3, 33 ], [ "lug", 4, 55 ], [ "lug", 2, 77 ]].forEach(([t, i, x], n) => (cabeceras["c" + n] = cab(t, i, x, 20)));
    [["sos", 1], ["sos", 4], ["sos", 5]].forEach(([t, i], n) => (cabeceras["r" + n] = cab(t, i, 11, P(n * 3)[1])));
    const xs = (...ks) => Object.assign({}, ...ks.map((k) => ({ ["x" + k]: m(k, X) })));
    return {
      css: ".vdx-rj{background:none!important;box-shadow:none!important}.vdx-rj svg{width:100%;height:100%}",
      fondo: h.rect(8, 8, 84, 88, "#f6efe4", "vdx-marco") + g.html,
      pasos: [
        { t: "Lee las <b>pistas</b> y rellena la matriz: cada sospechoso estuvo en un lugar distinto.",
          f: [{ ...cabeceras, w: h.txt(50, 8, "La Doctora no estuvo en la Cocina", { cl: "oscuro" }), _ms: 1600 }] },
        { t: "<b>Un toque</b> descarta con una ✕.",
          f: [{ w: null, dedo: h.dedo(P(3)[0], P(3)[1], 0), _ms: 400 }, { dedo: h.dedo(P(3)[0], P(3)[1], 1), ...xs(3), _ms: 700 }] },
        { t: "<b>Dos toques</b> confirman con una ✓ y el resto de su fila y columna se tacha solo.",
          f: [{ dedo: h.dedo(P(4)[0], P(4)[1], 1), _ms: 250 }, { x4: m(4, X), _ms: 200 }, { dedo: h.dedo(P(4)[0], P(4)[1], 1), x4: m(4, V), ...xs(1, 7, 3, 5), _ms: 1100 }] },
        { t: "Cuando lo tengas claro, pulsa <b>Acusar</b> y elige culpable, lugar y objeto.",
          f: [{ dedo: h.dedo(70, 97, 1), w: h.txt(50, 8, "¡Caso resuelto!", { cl: "bien" }), _ms: 1600 }] },
      ],
    };
  });
})();
