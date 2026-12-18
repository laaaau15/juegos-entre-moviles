/* ============================================================
   Hex — tablero de hexágonos 11×11. Uno une arriba con abajo,
   el otro izquierda con derecha. Nunca hay empate.
   ============================================================ */
(function () {
  "use strict";
  const COL = ["#b4502a", "#1f3a5f"]; // terracota y azul tinta
  const CLARO = ["#e08a64", "#5a7aa3"];
  const VEC = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  App.util.css("hex", `.hx-base{margin:0 auto;border-width:10px;border-radius:18px;line-height:0;position:relative;left:50%;transform:translateX(-50%);--fondo-marco:radial-gradient(ellipse at 50% 40%,#e8cfae,#d8b894 70%,#caa67c)}
.hx{display:block;touch-action:manipulation}
.hx .h{cursor:pointer;transition:fill .15s}
.hx.bloq .h{cursor:default}
.hx .pieza{filter:drop-shadow(0 2px 0 rgba(42,29,21,.35))}
.hx .ult{animation:late 1.2s infinite}`);

  // distancia mínima para unir los lados de j (casillas propias cuestan 0, vacías 1, del otro no se pasa)
  function distancia(g, n, j) {
    const INF = 1e9, d = Array.from({ length: n }, () => Array(n).fill(INF)), cola = [];
    const ini = [];
    for (let i = 0; i < n; i++) ini.push(j === 0 ? [i, 0] : [0, i]);
    ini.forEach(([x, y]) => { const v = g[y][x]; if (v === 1 - j) return; d[y][x] = v === j ? 0 : 1; });
    // Dijkstra sencillo (el tablero es pequeño)
    const hecho = Array.from({ length: n }, () => Array(n).fill(false));
    for (;;) {
      let m = INF, mx = -1, my = -1;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!hecho[y][x] && d[y][x] < m) { m = d[y][x]; mx = x; my = y; }
      if (mx < 0) break;
      hecho[my][mx] = true;
      if ((j === 0 && my === n - 1) || (j === 1 && mx === n - 1)) return m;
      for (const [dx, dy] of VEC) {
        const a = mx + dx, b = my + dy;
        if (a < 0 || b < 0 || a >= n || b >= n || g[b][a] === 1 - j) continue;
        const c = m + (g[b][a] === j ? 0 : 1);
        if (c < d[b][a]) d[b][a] = c;
      }
    }
    return INF;
  }
  function gana(g, n, j) {
    const vis = Array.from({ length: n }, () => Array(n).fill(false)), pila = [];
    for (let i = 0; i < n; i++) { const [x, y] = j === 0 ? [i, 0] : [0, i]; if (g[y][x] === j) { vis[y][x] = true; pila.push([x, y]); } }
    while (pila.length) {
      const [x, y] = pila.pop();
      if ((j === 0 && y === n - 1) || (j === 1 && x === n - 1)) return true;
      for (const [dx, dy] of VEC) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n && !vis[b][a] && g[b][a] === j) { vis[b][a] = true; pila.push([a, b]); } }
    }
    return false;
  }
  function botHex(g, n, q) {
    const libres = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (g[y][x] == null) libres.push([x, y]);
    const c = (n - 1) / 2;
    return App.ia.mejor(libres, ([x, y]) => {
      g[y][x] = q;
      const mio = distancia(g, n, q), suyo = distancia(g, n, 1 - q);
      g[y][x] = null;
      return suyo - mio * 1.15 - (Math.abs(x - c) + Math.abs(y - c)) * 0.02 + Math.random() * 0.3;
    });
  }

  App.registrar({
    id: "hex",
    solo: true,
    nombre: "Hex",
    icono: "🔷",
    color: "linear-gradient(140deg,#3d8bff,#ff4f6d)",
    desc: "Une tus dos lados del tablero con una cadena.",
    reglas: [
      "El tablero es de hexágonos. Cada uno tiene dos lados del color de sus fichas: <b>terracota</b> a izquierda y derecha, <b>azul</b> arriba y abajo.",
      "Por turnos, tocas un hexágono vacío y pones ahí una ficha tuya. No se pueden mover ni quitar.",
      "Gana quien consiga <b>una cadena de fichas pegadas</b> que una sus dos lados. Pegadas = se tocan por un borde.",
      "Nunca hay empate: al llenarse el tablero, uno de los dos habrá unido sus lados.",
      "Truco: mientras haces tu cadena, vas bloqueando la del otro. ¡Y el centro es un buen sitio para empezar!",
    ],
    opciones: [{ id: "n", nombre: "Tamaño", valores: [[9, "9×9 (rápida)"], [11, "11×11 (clásico)"], [7, "7×7 (muy rápida)"]] }],
    preparar(op) { return { n: +op.n || 9 }; },
    iniciar(ctx) {
      const n = ctx.config.n || 9;
      return App.turnos(ctx, {
        fichas: COL.map((c) => `<span style="width:22px;height:22px;border-radius:50%;background:${c};display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>`),
        textoTurno: (e, mio) => (e.turno === 0 ? "Te toca: une izquierda con derecha" : "Te toca: une arriba con abajo"),
        bot: (e, q) => { const m = botHex(e.g, n, q); return m ? { x: m[0], y: m[1] } : null; },
        inicial: () => ({ turno: 0, g: Array.from({ length: n }, () => Array(n).fill(null)), ult: null }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          if (!(mov.x >= 0 && mov.y >= 0 && mov.x < n && mov.y < n) || e.g[mov.y][mov.x] != null) return;
          e.g[mov.y][mov.x] = quien; e.ult = [mov.x, mov.y];
          e.turno = 1 - quien;
        },
        fin(e) {
          for (const j of [0, 1]) if (gana(e.g, n, j)) return { ganador: j, texto: j === 0 ? "Ha unido izquierda con derecha." : "Ha unido arriba con abajo." };
          return null;
        },
        pintar(el, e, api) {
          const R = 20, W = Math.sqrt(3) * R, pad = 12;
          const cx = (x, y) => pad + W * (x + y / 2 + 0.5), cy = (y) => pad + R + y * 1.5 * R;
          const vw = pad * 2 + W * (n + (n - 1) / 2), vh = pad * 2 + R * 2 + (n - 1) * 1.5 * R;
          const vert = (x, y, i) => { const a = ((-90 + 60 * i) * Math.PI) / 180; return [cx(x, y) + R * Math.cos(a), cy(y) + R * Math.sin(a)]; };
          const pts = (x, y) => [0, 1, 2, 3, 4, 5].map((i) => vert(x, y, i).map((v) => v.toFixed(1)).join(",")).join(" ");
          let bordes = "";
          const linea = (lista, color) => `<polyline points="${lista.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`;
          for (let i = 0; i < n; i++) {
            bordes += linea([vert(i, 0, 5), vert(i, 0, 0), vert(i, 0, 1)], COL[0]) + linea([vert(i, n - 1, 2), vert(i, n - 1, 3), vert(i, n - 1, 4)], COL[0]);
            bordes += linea([vert(0, i, 4), vert(0, i, 5)], COL[1]) + linea([vert(n - 1, i, 1), vert(n - 1, i, 2)], COL[1]);
          }
          let h = "";
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const v = e.g[y][x], ult = e.ult && e.ult[0] === x && e.ult[1] === y;
            h += `<polygon class="h" data-x="${x}" data-y="${y}" points="${pts(x, y)}" fill="#faf6f0" stroke="#9c8164" stroke-width="1.6"/>`;
            if (v != null) h += `<g class="pieza"><circle cx="${cx(x, y)}" cy="${cy(y)}" r="${R * 0.8}" fill="${COL[v]}" stroke="${CLARO[v]}" stroke-width="2.5"/><circle cx="${cx(x, y) - R * 0.2}" cy="${cy(y) - R * 0.24}" r="${R * 0.2}" fill="#fff" opacity=".4"/></g>`;
            if (ult) h += `<circle class="ult" cx="${cx(x, y)}" cy="${cy(y)}" r="${R * 0.9}" fill="none" stroke="#2a1d15" stroke-width="2.5" pointer-events="none"/>`;
          }
          // El rombo se gira 90° para que ocupe el alto del móvil: las casillas salen mucho más grandes
          const arriba = el.getBoundingClientRect().top + window.scrollY, M = 20;
          const maxW = Math.min(window.innerWidth * 0.96, 620) - M, maxH = window.innerHeight - arriba - 20 - M;
          const esc = Math.max(0.3, Math.min(maxW / vh, maxH / vw));
          const sw = Math.floor(vh * esc), sh = Math.floor(vw * esc);
          el.innerHTML = `<div class="hx-base marco-madera" style="width:${sw + M}px"><svg class="hx ${api.miTurno ? "" : "bloq"}" viewBox="0 0 ${vh.toFixed(1)} ${vw.toFixed(1)}" style="width:${sw}px;height:${sh}px" role="img" aria-label="Tablero de hex ${n} por ${n}"><g transform="translate(${vh.toFixed(1)},0) rotate(90)">${bordes}${h}</g></svg></div>`;
          el.querySelectorAll(".h").forEach((p) => (p.onclick = () => {
            if (!api.miTurno) return api.aviso("Espera tu turno");
            const x = +p.dataset.x, y = +p.dataset.y;
            if (e.g[y][x] != null) return;
            api.sonido.toc(); api.vibrar(15);
            api.jugar({ x, y });
          }));
        },
      });
    },
  });
})();
