/* ============================================================
   Laberinto de muros — llega al lado contrario del tablero
   antes que los demás. En tu turno mueves tu ficha una casilla
   o levantas un muro para alargarles el camino.
   De 2 a 4 jugadores.
   ============================================================ */
(function () {
  "use strict";
  const N = 9, U = 40, M = 10, V = N * U + 2 * M;
  const COLORES = ["#ff4f6d", "#3d8bff", "#27b97c", "#ffb300"];
  const OSC = ["#c2203f", "#1f58c9", "#118a55", "#c78500"];
  const SALIDA = [[4, 8], [4, 0], [0, 4], [8, 4]];
  const ROT = [0, 2, 3, 1];
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const meta = (s, x, y) => (s === 0 ? y === 0 : s === 1 ? y === 8 : s === 2 ? x === 8 : x === 0);

  App.util.css("laberinto", `
.lb{display:block;margin:0 auto;touch-action:manipulation;max-width:100%}
.lb .pz{transition:transform .35s cubic-bezier(.3,1.2,.5,1);pointer-events:none}
.lb .hit{cursor:pointer}
.lb .punto{animation:late 1s infinite;cursor:pointer}
.lb-pie{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:8px;width:100%}
.lb-pie .fila{width:100%;max-width:420px}
.lb-info{font-weight:800;color:#fff;text-shadow:0 2px 0 rgba(42,27,61,.3);text-align:center;font-size:.95rem;min-height:1.3em}
`);

  const sets = (muros) => { const h = new Set(), v = new Set(); muros.forEach((m) => (m.o === "h" ? h : v).add(m.x + "," + m.y)); return { h, v }; };
  function bloqueado(W, x, y, dx, dy) {
    if (dx === 1) return W.v.has(x + "," + y) || W.v.has(x + "," + (y - 1));
    if (dx === -1) return W.v.has(x - 1 + "," + y) || W.v.has(x - 1 + "," + (y - 1));
    if (dy === 1) return W.h.has(x + "," + y) || W.h.has(x - 1 + "," + y);
    return W.h.has(x + "," + (y - 1)) || W.h.has(x - 1 + "," + (y - 1));
  }
  const dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  function dist(W, s, x0, y0) {
    const d = Array.from({ length: N }, () => Array(N).fill(-1)), q = [[x0, y0]];
    d[y0][x0] = 0;
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (meta(s, x, y)) return d[y][x];
      for (const [dx, dy] of DIRS) {
        const a = x + dx, b = y + dy;
        if (dentro(a, b) && d[b][a] < 0 && !bloqueado(W, x, y, dx, dy)) { d[b][a] = d[y][x] + 1; q.push([a, b]); }
      }
    }
    return 1e9;
  }
  function movimientos(e, s) {
    const W = sets(e.muros), [x, y] = e.pos[s], r = [];
    const oc = (a, b) => e.pos.some((p, i) => i !== s && p[0] === a && p[1] === b);
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (!dentro(nx, ny) || bloqueado(W, x, y, dx, dy)) continue;
      if (!oc(nx, ny)) { r.push([nx, ny]); continue; }
      const jx = nx + dx, jy = ny + dy;
      if (dentro(jx, jy) && !bloqueado(W, nx, ny, dx, dy) && !oc(jx, jy)) { r.push([jx, jy]); continue; }
      for (const [ex, ey] of DIRS) {
        if (ex * dx + ey * dy !== 0) continue;
        const tx = nx + ex, ty = ny + ey;
        if (dentro(tx, ty) && !bloqueado(W, nx, ny, ex, ey) && !oc(tx, ty)) r.push([tx, ty]);
      }
    }
    return r;
  }
  /** Devuelve un texto con el motivo si el muro no se puede poner, o null si vale */
  function errorMuro(e, w) {
    if (!(w.x >= 0 && w.y >= 0 && w.x < N - 1 && w.y < N - 1) || (w.o !== "h" && w.o !== "v")) return "Fuera del tablero";
    for (const m of e.muros) {
      if (m.x === w.x && m.y === w.y) return "Ahí ya hay un muro";
      if (m.o === w.o && w.o === "h" && m.y === w.y && Math.abs(m.x - w.x) === 1) return "Se solapa con otro muro";
      if (m.o === w.o && w.o === "v" && m.x === w.x && Math.abs(m.y - w.y) === 1) return "Se solapa con otro muro";
    }
    const W = sets(e.muros.concat([w]));
    for (let s = 0; s < e.np; s++) if (dist(W, s, e.pos[s][0], e.pos[s][1]) >= 1e9) return "No puedes encerrar del todo a nadie";
    return null;
  }

  App.registrar({
    id: "laberinto",
    solo: true,
    jugadores: [2, 4],
    nombre: "Laberinto de muros",
    icono: "🧱",
    color: "linear-gradient(140deg,#8d6bff,#ff8a5c)",
    desc: "Corre a la meta y levanta muros para frenar a los demás.",
    reglas: [
      "Cada jugador tiene una ficha en el centro de un lado del tablero. Gana quien <b>llegue primero al lado contrario</b> (la fila o columna marcada con su color).",
      "En tu turno haces <b>una</b> de estas dos cosas: <b>mover tu ficha una casilla</b> (arriba, abajo, izquierda o derecha) o <b>poner un muro</b>.",
      "Los muros ocupan el hueco entre dos casillas y miden dos casillas de largo. Las fichas no pueden atravesarlos. Cada jugador tiene un número limitado de muros.",
      "Para poner un muro, toca <b>cerca del punto donde se cruzan cuatro casillas</b>; toca otra vez el mismo punto para girarlo. Luego pulsa «Poner muro».",
      "<b>No vale encerrar del todo a un jugador</b>: siempre tiene que quedarle algún camino hasta su meta.",
      "Si una ficha está justo delante de la tuya, puedes <b>saltarla</b>; y si detrás hay un muro u otra ficha, puedes ir en diagonal.",
      "Toca una casilla con punto para mover tu ficha.",
    ],
    opciones: [],
    preparar() { return {}; },
    iniciar(ctx) {
      const NP = ctx.jugadores.length, MUROS = NP === 2 ? 10 : 5;
      let sel = null, prev = {};
      return App.turnos(ctx, {
        fichas: COLORES.slice(0, NP).map((c) => `<span style="width:22px;height:22px;border-radius:6px;background:${c};display:inline-block"></span>`),
        retardo: 1000,
        textoTurno: () => "Te toca: mueve o levanta un muro",
        puntos: (e) => e.quedan.slice(),
        bot: (e, q) => {
          const W = sets(e.muros), misD = dist(W, q, e.pos[q][0], e.pos[q][1]);
          const rivales = e.pos.map((_, i) => i).filter((i) => i !== q);
          const dr = (Wx) => Math.min(...rivales.map((i) => dist(Wx, i, e.pos[i][0], e.pos[i][1])));
          const suD = dr(W);
          if (e.quedan[q] > 0 && misD >= suD && Math.random() < 0.85) {
            let mejor = null, mx = 1;
            const cand = [];
            for (let x = 0; x < N - 1; x++) for (let y = 0; y < N - 1; y++) for (const o of ["h", "v"]) cand.push({ x, y, o });
            for (const w of cand) {
              if (errorMuro(e, w)) continue;
              const W2 = sets(e.muros.concat([w])), g = dr(W2) - suD, p = dist(W2, q, e.pos[q][0], e.pos[q][1]) - misD, sc = g - p * 0.8 + Math.random() * 0.2;
              if (g >= 1 && sc > mx) { mx = sc; mejor = w; }
            }
            if (mejor) return { t: "m", ...mejor };
          }
          const ms = movimientos(e, q);
          if (!ms.length) return null;
          const [x, y] = App.ia.mejor(ms, ([a, b]) => -dist(W, q, a, b) + Math.random() * 0.3);
          return { t: "p", x, y };
        },
        inicial: () => ({ turno: 0, np: NP, pos: SALIDA.slice(0, NP).map((p) => p.slice()), muros: [], quedan: Array(NP).fill(MUROS), ult: null, ganador: -1 }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.ganador >= 0) return;
          if (mov.t === "p") {
            if (!movimientos(e, quien).some(([a, b]) => a === mov.x && b === mov.y)) return;
            e.pos[quien] = [mov.x, mov.y];
            e.ult = { q: quien, t: "p" };
            if (meta(quien, mov.x, mov.y)) { e.ganador = quien; return; }
          } else if (mov.t === "m") {
            const w = { x: mov.x | 0, y: mov.y | 0, o: mov.o };
            if (e.quedan[quien] <= 0 || errorMuro(e, w)) return;
            e.muros.push(w); e.quedan[quien]--;
            e.ult = { q: quien, t: "m", w };
          } else return;
          e.turno = (quien + 1) % e.np;
        },
        fin(e) { return e.ganador >= 0 ? { ganador: e.ganador, texto: "¡Ha llegado a su meta!" } : null; },
        pintar(el, e, api) {
          const lado = Math.floor(Math.min(App.ladoTablero(el, 1.2), 520));
          const rot = ROT[api.yo];
          const rp = ([x, y]) => { for (let i = 0; i < rot; i++) { const nx = N - y, ny = x; x = nx; y = ny; } return [x, y]; }; // puntos de la rejilla 0..9
          const P = ([x, y]) => [M + x * U, M + y * U];
          const celda = (x, y) => { const a = rp([x, y]), b = rp([x + 1, y + 1]); return [Math.min(a[0], b[0]), Math.min(a[1], b[1])]; };
          let s = `<rect x="0" y="0" width="${V}" height="${V}" rx="20" fill="#7a5a3a"/>`;
          // filas/columnas de meta
          for (let k = 0; k < NP; k++) {
            for (let i = 0; i < N; i++) {
              const [cx, cy] = k === 0 ? [i, 0] : k === 1 ? [i, 8] : k === 2 ? [8, i] : [0, i];
              const [a, b] = celda(cx, cy), [px, py] = P([a, b]);
              s += `<rect x="${px + 2}" y="${py + 2}" width="${U - 4}" height="${U - 4}" rx="9" fill="${COLORES[k]}" opacity=".5"/>`;
            }
          }
          for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const [a, b] = celda(x, y), [px, py] = P([a, b]);
            const esMeta = e.pos.some((_, k) => k < NP && meta(k, x, y));
            s += `<rect x="${px + 2}" y="${py + 2}" width="${U - 4}" height="${U - 4}" rx="9" fill="#f6e7c8" ${esMeta ? 'opacity=".55"' : ""}/>`;
          }
          const seg = (w, cls, col) => {
            const p1 = w.o === "h" ? [w.x, w.y + 1] : [w.x + 1, w.y], p2 = w.o === "h" ? [w.x + 2, w.y + 1] : [w.x + 1, w.y + 2];
            const [x1, y1] = P(rp(p1)), [x2, y2] = P(rp(p2));
            return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="9" stroke-linecap="round" pointer-events="none"/>`;
          };
          e.muros.forEach((w) => (s += seg(w, "", e.ult && e.ult.w === w ? "#ffe08a" : "#3b2a1a")));
          // jugadas legales
          const miTurno = api.miTurno;
          const legales = miTurno ? movimientos(e, api.yo) : [];
          let puntos = "";
          legales.forEach(([x, y]) => { const [a, b] = celda(x, y), [px, py] = P([a, b]); puntos += `<g class="hit" data-x="${x}" data-y="${y}"><rect x="${px + 2}" y="${py + 2}" width="${U - 4}" height="${U - 4}" rx="9" fill="rgba(46,196,160,.25)"/><circle class="punto" cx="${px + U / 2}" cy="${py + U / 2}" r="${U * 0.16}" fill="#27b97c"/></g>`; });
          // vista previa del muro
          let prevMuro = "", errSel = null;
          if (sel && miTurno && e.quedan[api.yo] > 0) { errSel = errorMuro(e, sel); prevMuro = seg(sel, "", errSel ? "#ff4f6d" : "#27b97c"); } else sel = null;
          // zonas para tocar los cruces
          let cruces = "";
          if (miTurno && e.quedan[api.yo] > 0) for (let x = 1; x < N; x++) for (let y = 1; y < N; y++) {
            const [cx, cy] = P(rp([x, y]));
            cruces += `<circle class="hit cruce" data-x="${x - 1}" data-y="${y - 1}" cx="${cx}" cy="${cy}" r="${U * 0.3}" fill="transparent"/>`;
          }
          // fichas
          let fich = "";
          const q = U * 1.05, nuevas = {};
          e.pos.forEach(([x, y], k) => {
            const [a, b] = celda(x, y), [px, py] = P([a, b]);
            const X = px + U / 2, Y = py + U / 2 - U * 0.06, ini = prev[k] || [X, Y];
            nuevas[k] = [X, Y];
            fich += `<g class="pz" data-x="${X}" data-y="${Y}" style="transform:translate(${ini[0]}px,${ini[1]}px)">
              <ellipse cy="${q * 0.36}" rx="${q * 0.34}" ry="${q * 0.12}" fill="rgba(42,27,61,.4)"/>
              <path d="M ${-q * 0.3} ${q * 0.34} Q ${-q * 0.3} ${q * 0.08} ${-q * 0.1} ${-q * 0.04} L ${q * 0.1} ${-q * 0.04} Q ${q * 0.3} ${q * 0.08} ${q * 0.3} ${q * 0.34} Z" fill="${COLORES[k]}" stroke="${OSC[k]}" stroke-width="1.8"/>
              <circle cy="${-q * 0.2}" r="${q * 0.21}" fill="${COLORES[k]}" stroke="${OSC[k]}" stroke-width="1.8"/>
              <circle cx="${-q * 0.07}" cy="${-q * 0.27}" r="${q * 0.07}" fill="#fff" opacity=".7"/>
              ${k === api.yo ? `<circle cy="${q * 0.05}" r="${q * 0.5}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 3"/>` : ""}</g>`;
          });
          el.innerHTML = `<svg class="lb" viewBox="0 0 ${V} ${V}" style="width:${lado}px;height:${lado}px">${s}${puntos}${prevMuro}${cruces}${fich}</svg>
            <div class="lb-pie"><div class="lb-info">${sel && !errSel ? "Muro listo: pulsa «Poner muro»" : sel ? errSel : miTurno ? `Tienes ${e.quedan[api.yo]} muro${e.quedan[api.yo] === 1 ? "" : "s"} · toca un punto con ● o un cruce para poner un muro` : `Muros que le quedan a ${api.esc(api.nombre(e.turno))}: ${e.quedan[e.turno]}`}</div>
            ${sel && !errSel ? `<div class="fila"><button class="btn crece" id="lb-no">Cancelar</button><button class="btn tomate crece" id="lb-si">🧱 Poner muro</button></div>` : ""}</div>`;
          requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll(".pz").forEach((g) => (g.style.transform = `translate(${g.dataset.x}px,${g.dataset.y}px)`))));
          prev = nuevas;
          el.querySelectorAll("g.hit").forEach((g) => (g.onclick = () => { sel = null; api.sonido.toc(); api.vibrar(15); api.jugar({ t: "p", x: +g.dataset.x, y: +g.dataset.y }); }));
          el.querySelectorAll(".cruce").forEach((c) => (c.onclick = (ev) => {
            const r = c.getBoundingClientRect(), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
            let o = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
            if (rot % 2 === 1) o = o === "h" ? "v" : "h";
            const x = +c.dataset.x, y = +c.dataset.y;
            sel = sel && sel.x === x && sel.y === y ? { x, y, o: sel.o === "h" ? "v" : "h" } : { x, y, o };
            api.sonido.toc(); api.refrescar();
          }));
          const si = el.querySelector("#lb-si"), no = el.querySelector("#lb-no");
          if (si) si.onclick = () => { const w = sel; sel = null; api.sonido.bien(); api.vibrar(30); api.jugar({ t: "m", x: w.x, y: w.y, o: w.o }); };
          if (no) no.onclick = () => { sel = null; api.refrescar(); };
        },
      });
    },
  });
})();
