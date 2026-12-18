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
})();
