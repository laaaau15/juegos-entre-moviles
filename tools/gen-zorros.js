// Genera los 100 niveles de «Zorros en el bosque» con semilla fija.
// Uso (desde la raíz del repo): node tools/gen-zorros.js ./js/juegos/zorros-logica.js datos/zorros.js
const ZL = require(require("path").resolve(process.argv[2]));
const fs = require("fs");
let a = 20261219;
const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = (n) => Math.floor(rnd() * n);

function permutacion(N) {
  for (;;) {
    const p = [], usada = new Set();
    let ok = true;
    for (let r = 0; r < N; r++) {
      const op = [...Array(N).keys()].filter((c) => !usada.has(c) && (r === 0 || Math.abs(p[r - 1] - c) > 1));
      if (!op.length) { ok = false; break; }
      const c = op[ri(op.length)]; p.push(c); usada.add(c);
    }
    if (ok) return p;
  }
}
const vec4 = (N, k) => { const r = (k / N) | 0, c = k % N, o = []; if (r) o.push(k - N); if (r < N - 1) o.push(k + N); if (c) o.push(k - 1); if (c < N - 1) o.push(k + 1); return o; };
function crecer(N, sol) {
  const reg = new Array(N * N).fill(-1);
  sol.forEach((k, z) => (reg[k] = z));
  let libres = N * N - N;
  while (libres) {
    const z = ri(N);
    const borde = [];
    for (let k = 0; k < N * N; k++) if (reg[k] === z) vec4(N, k).forEach((v) => { if (reg[v] === -1) borde.push(v); });
    if (!borde.length) continue;
    reg[borde[ri(borde.length)]] = z; libres--;
  }
  return reg;
}
const conexa = (N, reg, z) => {
  const cs = []; for (let k = 0; k < N * N; k++) if (reg[k] === z) cs.push(k);
  if (!cs.length) return false;
  const vis = new Set([cs[0]]), q = [cs[0]];
  while (q.length) { const k = q.pop(); vec4(N, k).forEach((v) => { if (reg[v] === z && !vis.has(v)) { vis.add(v); q.push(v); } }); }
  return vis.size === cs.length;
};
const S = (reg) => reg.join("");
function genera(N, maxNivel) {
  for (let intento = 0; intento < 400; intento++) {
    const sol = permutacion(N).map((c, r) => r * N + c);
    let reg = crecer(N, sol);
    let n = ZL.contar(N, S(reg), 60).n;
    for (let it = 0; it < 600 && n > 1; it++) {
      const k = ri(N * N);
      if (sol.includes(k)) continue;
      const vs = vec4(N, k).filter((v) => reg[v] !== reg[k]);
      if (!vs.length) continue;
      const nuevo = reg.slice(), viejo = reg[k];
      nuevo[k] = reg[vs[ri(vs.length)]];
      if (!conexa(N, nuevo, viejo)) continue;
      const m = ZL.contar(N, S(nuevo), 60).n;
      if (m >= 1 && m <= n) { reg = nuevo; n = m; }
    }
    if (n !== 1) continue;
    const r = ZL.resolver(N, S(reg), maxNivel);
    if (!r.ok) continue;
    return { N, reg: S(reg), sol: ZL.contar(N, S(reg), 2).sol, nivelMax: r.nivelMax, puntos: r.puntos, pasos: r.pasos.length };
  }
  throw new Error("no sale " + N);
}
const TRAMOS = [[5, 15], [6, 20], [7, 25], [8, 25], [9, 15]];
const niveles = [];
for (const [N, cuantos] of TRAMOS) {
  const pool = [];
  const extra = cuantos * 3;
  const vistos = new Set();
  while (pool.length < extra) {
    const p = genera(N, 5);
    if (vistos.has(p.reg)) continue;
    vistos.add(p.reg); pool.push(p);
  }
  pool.sort((x, y) => x.puntos - y.puntos);
  // dentro de cada tamaño: reparto de fácil a difícil cogiendo del montón ordenado
  const [lo, hi] = { 5: [0, 0.6], 6: [0.1, 0.75], 7: [0.2, 0.85], 8: [0.3, 1], 9: [0.4, 1] }[N];
  const elegidos = [];
  for (let i = 0; i < cuantos; i++) elegidos.push(pool[Math.round((pool.length - 1) * (lo + (hi - lo) * i / (cuantos - 1)))]);
  const uniq = [...new Set(elegidos)];
  while (uniq.length < cuantos) uniq.push(pool.find((p) => !uniq.includes(p)));
  uniq.sort((x, y) => x.puntos - y.puntos);
  console.error(N, uniq.map((p) => p.nivelMax + ":" + p.puntos).join(" "));
  niveles.push(...uniq);
}
const out = `/* Niveles de «Zorros en el bosque»: generados con semilla fija por tools/gen-zorros.js.
   Cada uno: [tamaño, zonas de color (N*N dígitos)]. Todos tienen UNA sola solución
   y se pueden resolver con deducciones, sin adivinar. */
window.ZORROS_NIVELES = ${JSON.stringify(niveles.map((p) => [p.N, p.reg]))};
`;
fs.writeFileSync(process.argv[3], out);
