/* ============================================================
   zorros-logica.js — reglas y deducciones de «Zorros en el bosque».
   Sin dependencias: lo usan el juego (pistas) y el generador de
   niveles (tools/gen-zorros.js, en Node) para garantizar que cada
   nivel tiene una única solución y se resuelve solo con lógica.
   Tablero N×N, reg = cadena de N*N dígitos (zona de color de cada casilla).
   ============================================================ */
(function (raiz) {
  "use strict";
  const toca = (N, a, b) => a !== b && Math.abs(((a / N) | 0) - ((b / N) | 0)) <= 1 && Math.abs((a % N) - (b % N)) <= 1;
  /** ¿choca un zorro en a con otro en b? (misma fila, columna, zona o vecinos) */
  const choca = (N, reg, a, b) => a !== b && (((a / N) | 0) === ((b / N) | 0) || a % N === b % N || reg[a] === reg[b] || toca(N, a, b));

  /** Cuenta soluciones (hasta `tope`). Devuelve {n, sol} con la primera solución encontrada. */
  function contar(N, reg, tope) {
    tope = tope || 2;
    const R = Array.from(reg, (c) => +c);
    let n = 0, sol = null;
    const fila = new Array(N);
    const usadaC = new Array(N).fill(false), usadaR = new Array(N).fill(false);
    (function va(r) {
      if (n >= tope) return;
      if (r === N) { n++; if (!sol) sol = fila.map((c, i) => i * N + c); return; }
      for (let c = 0; c < N; c++) {
        if (usadaC[c] || usadaR[R[r * N + c]]) continue;
        if (r > 0 && Math.abs(fila[r - 1] - c) <= 1) continue;
        usadaC[c] = usadaR[R[r * N + c]] = true; fila[r] = c;
        va(r + 1);
        usadaC[c] = usadaR[R[r * N + c]] = false;
        if (n >= tope) return;
      }
    })(0);
    return { n, sol };
  }

  /** Unidades: filas, columnas y zonas de color (cada una con su lista de casillas) */
  function unidades(N, reg) {
    const U = [];
    for (let r = 0; r < N; r++) U.push({ t: "fila", i: r, c: Array.from({ length: N }, (_, k) => r * N + k) });
    for (let c = 0; c < N; c++) U.push({ t: "col", i: c, c: Array.from({ length: N }, (_, k) => k * N + c) });
    for (let z = 0; z < N; z++) U.push({ t: "zona", i: z, c: [] });
    for (let k = 0; k < N * N; k++) U[2 * N + +reg[k]].c.push(k);
    return U;
  }
  const NOMBRE = { fila: "fila", col: "columna", zona: "zona de color" };

  function combis(arr, k, f) {
    const s = [];
    (function va(i) {
      if (s.length === k) return f(s.slice());
      for (let j = i; j < arr.length; j++) { s.push(arr[j]); if (va(j + 1)) return true; s.pop(); }
    })(0);
  }

  /**
   * Busca la siguiente deducción. est = {zorro: Set de casillas, cand: Array<bool>}
   * Devuelve {k:"zorro"|"quita", celdas, foco, nivel, msg} o null si no sabe seguir.
   * maxNivel limita las técnicas (para medir la dificultad).
   */
  function paso(N, reg, est, maxNivel) {
    maxNivel = maxNivel == null ? 9 : maxNivel;
    const U = est.U || (est.U = unidades(N, reg));
    const { zorro, cand } = est;
    const vivos = (u) => u.c.filter((k) => cand[k] && !zorro.has(k));
    const conZorro = (u) => u.c.some((k) => zorro.has(k));
    // 0) casillas que choca con un zorro ya puesto
    for (const z of zorro) {
      const q = [];
      for (let k = 0; k < N * N; k++) if (cand[k] && !zorro.has(k) && choca(N, reg, z, k)) q.push(k);
      if (q.length) return { k: "quita", celdas: q, foco: [z], nivel: 0, msg: "Este zorro ya ocupa su fila, su columna y su color, y ningún otro zorro puede tocarlo: tacha esas casillas." };
    }
    // 1) unidad con una sola casilla posible
    for (const u of U) {
      if (conZorro(u)) continue;
      const v = vivos(u);
      if (v.length === 1) return { k: "zorro", celdas: v, foco: u.c, nivel: 1, msg: `En esta ${NOMBRE[u.t]} solo queda una casilla posible: ahí va un zorro.` };
    }
    if (maxNivel < 2) return null;
    // 2) una zona encerrada en una fila/columna (o al revés)
    for (const u of U) {
      if (conZorro(u)) continue;
      const v = vivos(u);
      if (!v.length) continue;
      const otras = u.t === "zona" ? ["fila", "col"] : ["zona"];
      for (const t of otras) {
        const clave = (k) => (t === "fila" ? (k / N) | 0 : t === "col" ? k % N : +reg[k]);
        const c0 = clave(v[0]);
        if (!v.every((k) => clave(k) === c0)) continue;
        const w = U.find((x) => x.t === t && x.i === c0);
        const q = vivos(w).filter((k) => !u.c.includes(k));
        if (q.length) return { k: "quita", celdas: q, foco: v, nivel: 2,
          msg: u.t === "zona" ? `El zorro de esta zona de color tiene que ir en esta ${NOMBRE[t]}, así que el resto de la ${NOMBRE[t]} sobra.`
            : `El zorro de esta ${NOMBRE[u.t]} tiene que ir en este color, así que el resto de ese color sobra.` };
      }
    }
    if (maxNivel < 3) return null;
    // 3) poner un zorro aquí dejaría a una fila/columna/zona sin sitio
    for (let k = 0; k < N * N; k++) {
      if (!cand[k] || zorro.has(k)) continue;
      for (const u of U) {
        if (conZorro(u) || u.c.includes(k)) continue;
        const v = vivos(u);
        if (v.length && v.every((x) => choca(N, reg, k, x)))
          return { k: "quita", celdas: [k], foco: v, nivel: 3, msg: `Un zorro aquí dejaría a esta ${NOMBRE[u.t]} sin ningún sitio libre.` };
      }
    }
    if (maxNivel < 4) return null;
    // 4) grupos: k zonas metidas en k filas (o columnas), y al revés
    const pares = [["zona", "fila"], ["zona", "col"], ["fila", "zona"], ["col", "zona"]];
    for (let n = 2; n <= N - 2; n++) {
      for (const [a, b] of pares) {
        const libresA = U.filter((u) => u.t === a && !conZorro(u) && vivos(u).length);
        if (libresA.length < n) continue;
        const clave = (k) => (b === "fila" ? (k / N) | 0 : b === "col" ? k % N : +reg[k]);
        let res = null;
        combis(libresA, n, (grupo) => {
          const lineas = new Set();
          grupo.forEach((u) => vivos(u).forEach((k) => lineas.add(clave(k))));
          if (lineas.size !== n) return false;
          const dentro = new Set(grupo.flatMap((u) => u.c));
          const q = [];
          lineas.forEach((l) => vivos(U.find((x) => x.t === b && x.i === l)).forEach((k) => { if (!dentro.has(k)) q.push(k); }));
          if (q.length) { res = { k: "quita", celdas: q, foco: grupo.flatMap(vivos), nivel: 4,
            msg: a === "zona" ? `Estas ${n} zonas de color solo caben en ${n} ${b === "fila" ? "filas" : "columnas"}: sus zorros las llenan, así que el resto de esas ${b === "fila" ? "filas" : "columnas"} sobra.`
              : `Estas ${n} ${a === "fila" ? "filas" : "columnas"} solo tocan ${n} colores: sus zorros son los de esos colores, así que el resto de esos colores sobra.` }; return true; }
          return false;
        });
        if (res) return res;
      }
    }
    if (maxNivel < 5) return null;
    // 5) probar: si un zorro aquí lleva (con lo sencillo) a una contradicción, la casilla sobra
    for (let k = 0; k < N * N; k++) {
      if (!cand[k] || zorro.has(k)) continue;
      const e2 = { zorro: new Set(zorro), cand: cand.slice(), U };
      e2.zorro.add(k);
      if (contradice(N, reg, e2)) return { k: "quita", celdas: [k], foco: [k], nivel: 5, msg: "Si pruebas a poner un zorro aquí, unos pasos después alguna fila, columna o color se queda sin sitio. Esta casilla sobra." };
    }
    return null;
  }
  function aplica(est, p) {
    if (p.k === "zorro") p.celdas.forEach((k) => est.zorro.add(k));
    else p.celdas.forEach((k) => (est.cand[k] = false));
  }
  function contradice(N, reg, est) {
    for (let i = 0; i < 4 * N * N; i++) {
      for (const u of est.U) {
        if (u.c.some((k) => est.zorro.has(k))) continue;
        if (!u.c.some((k) => est.cand[k])) return true;
      }
      const zs = [...est.zorro];
      for (let a = 0; a < zs.length; a++) for (let b = a + 1; b < zs.length; b++) if (choca(N, reg, zs[a], zs[b])) return true;
      const p = paso(N, reg, est, 2);
      if (!p) return false;
      aplica(est, p);
    }
    return false;
  }
  /** Resuelve solo con lógica. Devuelve {ok, pasos, nivelMax, puntos} */
  function resolver(N, reg, maxNivel) {
    const est = { zorro: new Set(), cand: new Array(N * N).fill(true) };
    const pasos = [];
    let nivelMax = 0, puntos = 0;
    const PESO = [0, 1, 2, 6, 12, 25];
    while (est.zorro.size < N) {
      const p = paso(N, reg, est, maxNivel);
      if (!p) return { ok: false, pasos, nivelMax, puntos };
      nivelMax = Math.max(nivelMax, p.nivel); puntos += PESO[p.nivel];
      pasos.push(p); aplica(est, p);
    }
    return { ok: true, pasos, nivelMax, puntos, sol: [...est.zorro].sort((a, b) => a - b) };
  }

  const ZL = { toca, choca, contar, unidades, paso, aplica, resolver };
  if (typeof module !== "undefined" && module.exports) module.exports = ZL;
  else raiz.ZorrosLogica = ZL;
})(typeof window !== "undefined" ? window : this);
