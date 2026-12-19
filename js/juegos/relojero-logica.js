/* ============================================================
   relojero-logica.js — reglas, solver y redacción de las pistas de
   «El Caso del Relojero». Sin dependencias: lo usan el juego y el
   generador de casos (tools/gen-relojero.js, en Node), que así puede
   garantizar que cada caso tiene UNA sola solución.

   Un caso: n sospechosos, n lugares, n objetos. La solución son dos
   permutaciones: l[s] = lugar del sospechoso s, o[s] = objeto que llevaba.
   Un «átomo» es un hecho [k, x, y]:
     k=0  sospechoso x estuvo en el lugar y
     k=1  sospechoso x llevaba el objeto y
     k=2  quien llevaba el objeto y estaba en el lugar x   (x lugar, y objeto)
   Una pista es [t, k1, x1, y1, k2, x2, y2]:
     t=0 A · 1 no A · 2 A o B · 3 o A o B (solo una) · 4 si A entonces B
   ============================================================ */
(function (raiz) {
  "use strict";

  const perms = (n) => {
    const out = [], p = [], usado = Array(n).fill(false);
    (function rec() {
      if (p.length === n) { out.push(p.slice()); return; }
      for (let i = 0; i < n; i++) if (!usado[i]) { usado[i] = true; p.push(i); rec(); p.pop(); usado[i] = false; }
    })();
    return out;
  };
  const inversa = (p) => { const r = []; p.forEach((v, i) => (r[v] = i)); return r; };
  const _cache = {};
  const espacio = (n) => {
    if (!_cache[n]) { const P = perms(n); _cache[n] = { P, INV: P.map(inversa), NP: P.length }; }
    return _cache[n];
  };

  /** ¿es cierto el átomo en la solución (ip = permutación de lugares, io = de objetos)? */
  const atomo = (E, k, x, y, ip, io) =>
    k === 0 ? E.P[ip][x] === y : k === 1 ? E.P[io][x] === y : E.P[io][E.INV[ip][x]] === y;

  const cierta = (E, c, ip, io) => {
    const A = atomo(E, c[1], c[2], c[3], ip, io);
    if (c[0] === 0) return A;
    if (c[0] === 1) return !A;
    const B = atomo(E, c[4], c[5], c[6], ip, io);
    return c[0] === 2 ? A || B : c[0] === 3 ? A !== B : !A || B;
  };

  /** soluciones (pares ip*NP+io) que cumplen todas las pistas; se detiene en `tope` */
  function contar(n, pistas, tope) {
    const E = espacio(n), res = [];
    for (let ip = 0; ip < E.NP; ip++) for (let io = 0; io < E.NP; io++) {
      let ok = true;
      for (let i = 0; i < pistas.length && ok; i++) ok = cierta(E, pistas[i], ip, io);
      if (ok) { res.push([ip, io]); if (tope && res.length >= tope) return res; }
    }
    return res;
  }
  /** solución única → {l:[...], o:[...]}; si no es única, null */
  function resolver(n, pistas) {
    const r = contar(n, pistas, 2), E = espacio(n);
    return r.length === 1 ? { l: E.P[r[0][0]].slice(), o: E.P[r[0][1]].slice() } : null;
  }

  /* ---------- texto de las pistas ---------- */
  // datos = {S:[{a,n}], L:[{a,n}], O:[{a,n}]}  (a = artículo en minúscula, n = nombre)
  const nom = (e) => `${e.a} ${e.n}`;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function fraseAtomo(d, k, x, y, neg) {
    if (k === 0) return `${nom(d.S[x])} ${neg ? "no estuvo" : "estuvo"} en ${nom(d.L[y])}`;
    if (k === 1) return `${nom(d.S[x])} ${neg ? "no llevaba" : "llevaba"} ${nom(d.O[y])}`;
    return `quien llevaba ${nom(d.O[y])} ${neg ? "no estaba" : "estaba"} en ${nom(d.L[x])}`;
  }
  function texto(d, c) {
    const a = fraseAtomo(d, c[1], c[2], c[3], c[0] === 1);
    if (c[0] <= 1) return cap(a) + ".";
    const b = fraseAtomo(d, c[4], c[5], c[6], false);
    if (c[0] === 2) return `${cap(a)}, o ${b}, o ambas cosas.`;
    if (c[0] === 3) return `O ${a}, o ${b}, pero no las dos cosas.`;
    return `Si ${a}, entonces ${b}.`;
  }
  /** entidades que aparecen en una pista: [["S"|"L"|"O", índice], …] sin repetir */
  function entidades(c) {
    const out = [], ya = new Set();
    const mete = (t, i) => { const k = t + i; if (!ya.has(k)) { ya.add(k); out.push([t, i]); } };
    const at = (k, x, y) => { if (k === 0) { mete("S", x); mete("L", y); } else if (k === 1) { mete("S", x); mete("O", y); } else { mete("O", y); mete("L", x); } };
    at(c[1], c[2], c[3]);
    if (c[0] >= 2) at(c[4], c[5], c[6]);
    return out;
  }

  const L = { perms, espacio, atomo, cierta, contar, resolver, texto, entidades, fraseAtomo };
  if (typeof module !== "undefined" && module.exports) module.exports = L;
  else raiz.RelojeroLogica = L;
})(typeof window !== "undefined" ? window : this);
