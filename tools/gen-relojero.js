// Genera los 250 casos de «El Caso del Relojero» con semilla fija (100% deterministas).
// Cada caso se verifica con el solver: solución ÚNICA con todas las pistas, y ninguna pista sobra.
// Uso (desde la raíz del repo): node tools/gen-relojero.js js/juegos/relojero-logica.js datos/relojero.js
const RL = require(require("path").resolve(process.argv[2]));
const fs = require("fs");
const TOTAL = 250, POOL = 8;

let sem = 0;
const rnd = () => { sem = (sem + 0x6d2b79f5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (n) => Math.floor(rnd() * n);
const baraja = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rango = (n) => [...Array(n).keys()];
const eleccion = (pesos) => { const t = pesos.reduce((a, b) => a + b, 0); let r = rnd() * t; for (let i = 0; i < pesos.length; i++) { r -= pesos[i]; if (r < 0) return i; } return pesos.length - 1; };

/** perfil de dificultad del caso nº L (1..250): tamaño, nº de pistas y mezcla de tipos [A, noA, A o B, xor, si-entonces] */
function perfil(L) {
  const f = L / TOTAL;
  if (L <= 63) { // 3×3: pistas directas, 3-4
    const t = (L - 1) / 62;
    return { n: 3, min: 3, max: 4, pesos: [4 - 2 * t, 1.2 + 1.5 * t, 0, 0, 0], K: 6 };
  }
  if (L <= 163) { // 4×4: pistas combinadas, 5-6
    const t = (L - 64) / 99;
    return { n: 4, min: 5, max: 6, pesos: [3 - 1.8 * t, 2 + 0.5 * t, 0.3 + 1.2 * t, 0.2 + 0.8 * t, 0.2 + 1.2 * t], K: 10 };
  }
  // 4 y 5 elementos: indirectas, negativas y condicionales
  const t = (L - 164) / 86;
  const n = L >= 206 ? 5 : 4;
  return { n, min: n === 5 ? 7 : 6, max: n === 5 ? 9 : 8, pesos: [0.6, 2.2, 1.5 + t, 1.2 + t, 1.8 + t], K: 14 };
}

function atomoAzar(n) {
  const k = ri(3);
  return [k, ri(n), ri(n)];
}
function generaCaso(L) {
  const pf = perfil(L), n = pf.n, E = RL.espacio(n);
  for (let intento = 0; intento < 400; intento++) {
    const ip = ri(E.NP), io = ri(E.NP);
    const verdad = (c) => RL.cierta(E, c, ip, io);
    // candidata verdadera al azar según los pesos
    const candidata = () => {
      for (;;) {
        const t = eleccion(pf.pesos);
        const a = atomoAzar(n);
        let c;
        if (t <= 1) c = [t, ...a];
        else {
          const b = atomoAzar(n);
          if (b[0] === a[0] && ((b[1] === a[1]) !== (b[2] === a[2]) || (b[1] === a[1] && b[2] === a[2]))) continue; // mismo tipo: nada de pistas repetidas ni que se excluyan entre sí
          c = [t, ...a, ...b];
        }
        if (verdad(c)) return c;
      }
    };
    // supervivientes tras un conjunto de pistas
    let surv = [];
    for (let i = 0; i < E.NP; i++) for (let j = 0; j < E.NP; j++) surv.push(i * E.NP + j);
    const filtra = (s, c) => s.filter((v) => RL.cierta(E, c, (v / E.NP) | 0, v % E.NP));
    const pistas = [];
    while (surv.length > 1 && pistas.length < 14) {
      let mejor = null, mejorS = null;
      for (let k = 0; k < pf.K; k++) {
        const c = candidata(), s = filtra(surv, c);
        if (s.length < surv.length && (!mejorS || s.length < mejorS.length)) { mejor = c; mejorS = s; }
      }
      if (!mejor) continue;
      pistas.push(mejor); surv = mejorS;
    }
    if (surv.length !== 1) continue;
    // quita las que sobren
    for (const i of baraja(rango(pistas.length))) {
      const resto = pistas.filter((_, j) => j !== i && pistas[j] !== null);
      if (RL.contar(n, resto, 2).length === 1) pistas[i] = null;
    }
    const fin = pistas.filter(Boolean);
    if (fin.length < pf.min || fin.length > pf.max) continue;
    // en los casos difíciles exigimos mezcla real: al menos 2 pistas que no sean un hecho directo
    if (L > 163 && fin.filter((c) => c[0] >= 1).length < 3) continue;
    if (L > 63 && L <= 163 && fin.filter((c) => c[0] >= 2).length < (L > 110 ? 1 : 0)) continue;
    const sol = RL.resolver(n, fin);
    if (!sol || sol.l.join() !== E.P[ip].join() || sol.o.join() !== E.P[io].join()) continue;
    const S = baraja(rango(POOL)).slice(0, n), Lg = baraja(rango(POOL)).slice(0, n), O = baraja(rango(POOL)).slice(0, n);
    const tipo = ri(2), idx = ri(n); // a quién hay que acusar: «el que estaba en L» (0) o «el que llevaba O» (1)
    return [S, Lg, O, sol.l, sol.o, tipo, idx, baraja(fin).map((c) => c.slice(0, c[0] >= 2 ? 7 : 4))];
  }
  throw new Error("No se pudo generar el caso " + L);
}

const casos = [];
for (let L = 1; L <= TOTAL; L++) { sem = 20261219 + L * 7919; casos.push(generaCaso(L)); }
// verificación final
casos.forEach((c, i) => {
  const n = c[0].length, s = RL.resolver(n, c[7]);
  if (!s || s.l.join() !== c[3].join() || s.o.join() !== c[4].join()) throw new Error("Caso " + (i + 1) + " sin solución única");
  const pistas = c[7];
  pistas.forEach((_, j) => { if (RL.contar(n, pistas.filter((__, k) => k !== j), 2).length === 1) throw new Error("Caso " + (i + 1) + ": pista sobrante"); });
});
const cuenta = (a, b) => { const r = {}; casos.slice(a - 1, b).forEach((c) => { const k = c[0].length + "x" + c[7].length; r[k] = (r[k] || 0) + 1; }); return r; };
console.log("1-63", cuenta(1, 63), "\n64-163", cuenta(64, 163), "\n164-250", cuenta(164, 250));
fs.writeFileSync(process.argv[3], "/* Generado por tools/gen-relojero.js — no editar a mano. [sospechosos, lugares, objetos, lugar de cada sospechoso, objeto de cada sospechoso, tipo de acusación, índice, pistas] */\nwindow.RELOJERO_CASOS=[\n" + casos.map((c) => JSON.stringify(c)).join(",\n") + "\n];\n");
