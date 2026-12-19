/* ============================================================
   mosaico-logica.js — los 300 niveles del Mosaico veloz en solitario.
   Sin dependencias (también se carga con require en Node para probarlo).
   Cada nivel se genera siempre igual a partir de su número (semilla fija,
   sin red) y tiene solución garantizada: se parte del tablero ya resuelto
   y se desordena SOLO con movimientos legales, así que deshacerlos lleva
   de vuelta al dibujo de muestra.
   Valores del tablero: -1 = hueco, -2 = ficha bloqueada, 0.. = color.
   ============================================================ */
(function (raiz) {
  "use strict";
  const TOTAL = 300;
  /* tramos de 50 niveles, como en los demás puzles */
  const TRAMOS = [["Calentamiento", 1, 50], ["Fácil", 51, 100], ["Normal", 101, 150], ["Difícil", 151, 200], ["Experto", 201, 250], ["Maestro", 251, 300]];

  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const lerp = (a, b, t) => Math.round(a + (b - a) * t);

  /** Ficha del nivel n: tamaño del tablero B, lado m de la muestra, colores, pasos de desorden, bloqueadas, variedad mínima de la muestra */
  function ficha(n) {
    let B, m, nc, p0, p1, desde, hasta, bloq = 0, var0, var1;
    if (n <= 30) { B = 3; m = 2; nc = n <= 12 ? 3 : 4; p0 = 2; p1 = 14; desde = 1; hasta = 30; var0 = 2; var1 = 4; }
    else if (n <= 80) { B = 4; m = 2; nc = 5; p0 = 3; p1 = 34; desde = 31; hasta = 80; var0 = 2; var1 = 4; }
    else if (n <= 130) { B = 4; m = 3; nc = 5; p0 = 8; p1 = 44; desde = 81; hasta = 130; var0 = 3; var1 = 5; }
    else if (n <= 200) { B = 5; m = 3; nc = 6; p0 = 10; p1 = 80; desde = 131; hasta = 200; var0 = 3; var1 = 6; }
    else { B = 5; m = 3; nc = 6; p0 = 40; p1 = 140; desde = 201; hasta = 300; var0 = 5; var1 = 6; bloq = Math.min(5, 1 + Math.floor((n - 201) / 20)); }
    const t = (n - desde) / (hasta - desde);
    return { B, m, nc, pasos: lerp(p0, p1, t), bloq, variedad: Math.min(nc, m * m, lerp(var0, var1, t)), off: Math.floor((B - m) / 2) };
  }

  const regionDe = (B, m, off) => { const r = []; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) r.push((off + i) * B + off + j); return r; };
  const aciertos = (tab, region, objetivo) => region.reduce((a, c, k) => a + (tab[c] === objetivo[k] ? 1 : 0), 0);

  /** Desliza hacia el hueco desde la casilla i (todas las fichas de la línea). false si no se puede (otra línea, bloqueada...). */
  function desliza(tab, B, i) {
    const h = tab.indexOf(-1), r = (i / B) | 0, c = i % B, hr = (h / B) | 0, hc = h % B;
    if (i === h || (r !== hr && c !== hc)) return false;
    const dr = Math.sign(hr - r), dc = Math.sign(hc - c);
    for (let rr = r, cc = c; rr !== hr || cc !== hc; rr += dr, cc += dc) if (tab[rr * B + cc] === -2) return false;
    let rr = hr, cc = hc;
    while (rr !== r || cc !== c) { tab[rr * B + cc] = tab[(rr - dr) * B + cc - dc]; rr -= dr; cc -= dc; }
    tab[i] = -1;
    return true;
  }

  /** Casillas desde las que se puede deslizar ahora mismo */
  function movibles(tab, B) {
    const h = tab.indexOf(-1), hr = (h / B) | 0, hc = h % B, o = [];
    const dir = (dr, dc) => { let r = hr + dr, c = hc + dc; while (r >= 0 && r < B && c >= 0 && c < B && tab[r * B + c] !== -2) { o.push(r * B + c); r += dr; c += dc; } };
    dir(-1, 0); dir(1, 0); dir(0, -1); dir(0, 1);
    return o;
  }

  const FACTOR = { 3: 1.8, 4: 2.2, 5: 2.8 };

  /** Nivel n (1..300) → {n, B, m, off, region, tab, objetivo, solucion, par, obj, calma, bloq, nc, ...} */
  function nivel(n) {
    n = Math.max(1, Math.min(TOTAL, n | 0));
    const f = ficha(n), { B, m, off, nc } = f;
    const r = rng(n * 7919 + 104729), region = regionDe(B, m, off);
    // bloqueadas: fuera de la muestra y fuera de la última fila/columna (donde empieza el hueco)
    const libres = [];
    for (let i = 0; i < B * B - 1; i++) if (!region.includes(i) && ((i / B) | 0) < B - 1 && i % B < B - 1) libres.push(i);
    const bloqueadas = [];
    for (let k = 0; k < f.bloq && libres.length; k++) bloqueadas.push(libres.splice(Math.floor(r() * libres.length), 1)[0]);
    // tablero resuelto: colores repartidos a partes iguales; la muestra debe tener suficiente variedad
    const huecos = [];
    for (let i = 0; i < B * B - 1; i++) if (!bloqueadas.includes(i)) huecos.push(i);
    let resuelto = null;
    for (let intento = 0; intento < 300; intento++) {
      const cols = huecos.map((_, k) => k % nc);
      for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
      const t = new Array(B * B).fill(-1);
      bloqueadas.forEach((i) => (t[i] = -2));
      huecos.forEach((i, k) => (t[i] = cols[k]));
      resuelto = t;
      if (new Set(region.map((c) => t[c])).size >= f.variedad) break;
    }
    const objetivo = region.map((c) => resuelto[c]);
    // desorden con movimientos legales (se puede mover una línea entera) sin deshacer el anterior
    const tab = resuelto.slice(), hist = [];
    let ant = -1;
    const total = m * m, tope = total <= 4 ? total - 2 : total - 3; // la muestra nunca empieza casi hecha, salvo en los primeros niveles
    const minPar = n <= 6 ? 1 : Math.max(2, Math.round(f.pasos * 0.6)); // y la solución no puede ser un atajo de 1 o 2 movimientos
    // solución: deshacer en orden inverso, parando en cuanto la muestra queda igual
    const resolver = () => {
      const sim = tab.slice(), sol = [];
      for (let k = hist.length - 1; k >= 0 && aciertos(sim, region, objetivo) < total; k--) { desliza(sim, B, hist[k]); sol.push(hist[k]); }
      return sol;
    };
    let solucion = [];
    for (let k = 0; k < f.pasos + 500; k++) {
      if (k >= f.pasos) {
        const ac = aciertos(tab, region, objetivo);
        if (n <= 6 ? ac < total : ac <= Math.max(tope, 0)) { solucion = resolver(); if (solucion.length >= minPar) break; }
      }
      const op = movibles(tab, B).filter((x) => x !== ant);
      if (!op.length) { solucion = resolver(); break; }
      const e = op[Math.floor(r() * op.length)], h = tab.indexOf(-1);
      desliza(tab, B, e); hist.push(h); ant = h;
    }
    const par = solucion.length;
    const obj = Math.round(5 + par * FACTOR[B]);
    return { n, B, m, off, nc, region, tab, objetivo, bloqueadas, solucion, par, obj, calma: Math.round(obj * 2.2 + 10), pasos: f.pasos };
  }

  /** Estrellas según el tiempo en segundos */
  const estrellas = (niv, seg) => (seg <= niv.obj ? 3 : seg <= niv.calma ? 2 : 1);
  const tramoDe = (n) => TRAMOS.findIndex(([, a, z]) => n >= a && n <= z);

  const ML = { TOTAL, TRAMOS, ficha, nivel, desliza, movibles, aciertos, regionDe, estrellas, tramoDe };
  if (typeof module !== "undefined" && module.exports) module.exports = ML;
  else raiz.MosaicoLogica = ML;
})(typeof window !== "undefined" ? window : this);
