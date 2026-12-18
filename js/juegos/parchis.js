/* ============================================================
   Parchís — versión compacta y propia: circuito de 48 casillas,
   casas en las esquinas y pasillo hacia la meta del centro.
   De 2 a 4 jugadores, 2 ó 4 fichas cada uno.
   ============================================================ */
(function () {
  "use strict";
  const N = 48, META = 54;
  const SAL = [7, 19, 31, 43];        // casilla de salida de cada color
  const ENT = [6, 18, 30, 42];        // desde aquí se entra al pasillo
  const SEG = new Set([0, 12, 24, 36, 6, 18, 30, 42, 7, 19, 31, 43]); // casillas seguras
  const COLORES = ["#ff4f6d", "#3d8bff", "#27b97c", "#ffb300"];
  const OSC = ["#c2203f", "#1f58c9", "#118a55", "#c78500"];
  const POR_ASIENTO = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
  const CARA = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  const CASA = [[1, 1], [8, 1], [8, 8], [1, 8]]; // esquina de la casa de cada color
  const SLOT = [[1, 1], [2, 1], [1, 2], [2, 2]];

  App.util.css("parchis", `
.pc-marco{display:block;margin:0 auto;border-width:9px;border-radius:18px;--fondo-marco:linear-gradient(var(--marfil),var(--marfil));line-height:0;position:relative;left:50%;transform:translateX(-50%)}
.pc{display:block;touch-action:manipulation}
.pc .pz{transition:transform .5s cubic-bezier(.3,1.2,.5,1);cursor:default}
.pc .pz.mov{cursor:pointer}
.pc .aro{animation:pcBrilla .9s ease-in-out infinite alternate}
@keyframes pcBrilla{from{opacity:.55}to{opacity:1}}
.pc .fant{animation:late 1.2s infinite;cursor:pointer}
.pc-pie{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:8px;width:100%}
.pc-fila{display:flex;align-items:center;gap:12px;width:100%;justify-content:center}
.pc-fila .btn{flex:1}
.pc-dado{width:64px;height:64px;flex:none;background:linear-gradient(150deg,#fffdf8,var(--marfil) 55%,#ece2d2);border-radius:14px;padding:8px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);box-shadow:inset 0 0 0 1.5px #d9ccb8,0 5px 0 #b8a78f,0 8px 10px rgba(42,29,21,.25)}
.pc-dado.vacio{opacity:.45}
.pc-dado i{border-radius:50%;margin:10%}.pc-dado i.on{background:radial-gradient(circle at 35% 30%,#4a3a30,#111 70%)}
.pc-dado.rueda{animation:pcRueda .45s ease-out}
@keyframes pcRueda{0%{transform:rotate(-220deg) scale(.6)}70%{transform:rotate(10deg)}}
.pc-msg{font-weight:800;text-align:center;color:var(--tinta);text-shadow:none;min-height:2.3em;line-height:1.2;font-size:.98rem;display:flex;align-items:center}
`);

  const abs = (k, r) => (SAL[k] + r - 1) % N;
  function anillo(i) {
    if (i <= 12) return [i, 0];
    if (i <= 24) return [12, i - 12];
    if (i <= 36) return [36 - i, 12];
    return [0, 48 - i];
  }
  function celdaPieza(e, s, r, p) {
    const k = e.cols[s];
    if (r === 0) return [CASA[k][0] + SLOT[p][0], CASA[k][1] + SLOT[p][1]];
    if (r <= 48) return anillo(abs(k, r));
    if (r < META) { const j = r - 48; return [[6, j], [12 - j, 6], [6, 12 - j], [j, 6]][k]; }
    return [[5.45, 5.45], [6.55, 5.45], [6.55, 6.55], [5.45, 6.55]][k];
  }
  function ocupantes(e, a) {
    const r = [];
    e.pz.forEach((ps, s) => ps.forEach((rr, p) => { if (rr >= 1 && rr <= 48 && abs(e.cols[s], rr) === a) r.push({ s, p }); }));
    return r;
  }
  function intento(e, s, p, d) {
    const r = e.pz[s][p], k = e.cols[s];
    if (r >= META || d < 1) return null;
    if (r === 0) {
      if (d !== 5) return null;
      if (ocupantes(e, abs(k, 1)).length >= 2) return null;
      return { a: 1, cap: null, meta: false };
    }
    const t = r + d;
    if (t > META) return null;
    for (let q = r + 1; q <= t; q++) {
      if (q > 48) break;
      const oc = ocupantes(e, abs(k, q));
      const barrera = oc.length >= 2 && oc[0].s === oc[1].s;
      if (q < t && barrera) return null;
      if (q === t && oc.length >= 2) return null;
    }
    let cap = null;
    if (t <= 48) {
      const a = abs(k, t), oc = ocupantes(e, a);
      if (oc.length === 1 && oc[0].s !== s && !SEG.has(a)) cap = oc[0];
    }
    return { a: t, cap, meta: t === META };
  }
  const movibles = (e, s, d) => e.pz[s].map((_, p) => p).filter((p) => intento(e, s, p, d));

  App.registrar({
    id: "parchis",
    solo: true,
    jugadores: [2, 4],
    nombre: "Parchís",
    icono: "🏠",
    color: "linear-gradient(140deg,#ff4f6d,#ffb300)",
    desc: "Saca tus fichas de casa y llévalas a la meta.",
    reglas: [
      "Cada jugador tiene un color y sus fichas empiezan en su <b>casa</b> (la esquina). Gana quien lleve <b>todas sus fichas a la meta</b> (el centro del tablero).",
      "Por turnos tiras el dado. <b>Solo con un 5 puedes sacar una ficha de casa</b> a tu casilla de salida (la de tu color).",
      "Las fichas avanzan por el circuito en el sentido de las agujas del reloj y, al dar toda la vuelta, entran por el <b>pasillo de su color</b> hasta la meta. Para entrar en la meta hace falta el número exacto.",
      "Si sacas un <b>6</b>, vuelves a tirar (pero con tres 6 seguidos pierdes el turno).",
      "<b>Comer</b>: si caes en una casilla donde hay una sola ficha de otro color, se va a su casa y tú ganas un <b>premio de 10 casillas</b> para mover con cualquier ficha. Llegar a la meta da un premio de 6.",
      "Las casillas con ⭐ son <b>seguras</b>: ahí nadie te puede comer. Dos fichas del mismo color juntas forman una <b>barrera</b> que nadie puede pasar.",
      "En tu turno, toca la ficha que quieres mover: las que pueden moverse parpadean y se marca adónde llegarían.",
    ],
    opciones: [{ id: "f", nombre: "Fichas por jugador", valores: [[4, "4 fichas (completa, la de siempre)"], [2, "2 fichas (partida corta)"]] }],
    preparar(op) { return { f: +op.f || 4 }; },
    iniciar(ctx) {
      const NP = ctx.jugadores.length, nf = ctx.config.f || 4, cols = POR_ASIENTO[NP];
      let prev = {}, ultDado = 0;
      const colorSeat = cols.map((k) => COLORES[k]);
      return App.turnos(ctx, {
        fichas: colorSeat.map((c) => `<span style="width:22px;height:22px;border-radius:50%;background:${c};display:inline-block;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)"></span>`),
        retardo: 1300,
        textoTurno: (e) => (e.fase === "tirar" ? "Te toca tirar el dado" : e.fase === "bonus" ? "¡Premio! Mueve con una ficha" : "Toca la ficha que quieres mover"),
        bot: (e, q) => {
          if (e.fase === "tirar") return { t: "tira", d: 1 + Math.floor(Math.random() * 6) };
          const n = e.fase === "mover" ? e.dado : e.bonus;
          const ms = movibles(e, q, n);
          if (!ms.length) return null;
          return { t: "mueve", p: App.ia.mejor(ms, (p) => {
            const it = intento(e, q, p, n), r = e.pz[q][p];
            let sc = Math.random() * 2 + r * 0.05;
            if (it.cap) sc += 100; if (it.meta) sc += 80; if (r === 0) sc += 60; if (it.a > 48 && r <= 48) sc += 30;
            if (it.a <= 48 && SEG.has(abs(e.cols[q], it.a))) sc += 6;
            return sc;
          }) };
        },
        inicial: () => ({ turno: 0, np: NP, cols, nt: 0, pz: Array.from({ length: NP }, () => Array(nf).fill(0)), fase: "tirar", dado: 0, bonus: 0, seis: 0, re6: false, ult: null, ganador: -1 }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien || e.ganador >= 0) return;
          const sig = () => { e.turno = (quien + 1) % e.np; e.fase = "tirar"; e.dado = 0; e.bonus = 0; e.seis = 0; e.re6 = false; };
          if (e.fase === "tirar") {
            if (mov.t !== "tira") return;
            const d = Math.min(6, Math.max(1, mov.d | 0));
            e.dado = d; e.nt++; e.re6 = false;
            if (d === 6) e.seis++; else e.seis = 0;
            if (e.seis >= 3) { e.ult = { q: quien, d, tres: true, nt: e.nt }; sig(); return; }
            const ms = movibles(e, quien, d);
            e.ult = { q: quien, d, sin: !ms.length, nt: e.nt };
            if (!ms.length) { if (d === 6) e.dado = 0; else sig(); return; }
            e.fase = "mover";
            return;
          }
          if (mov.t !== "mueve") return;
          const n = e.fase === "mover" ? e.dado : e.bonus;
          const it = intento(e, quien, mov.p, n);
          if (!it) return;
          e.pz[quien][mov.p] = it.a;
          if (it.cap) e.pz[it.cap.s][it.cap.p] = 0;
          e.nt++;
          e.ult = { q: quien, d: n, p: mov.p, cap: !!it.cap, meta: it.meta, bonus: e.fase === "bonus", nt: e.nt };
          if (e.pz[quien].every((r) => r === META)) { e.ganador = quien; return; }
          if (e.fase === "mover") e.re6 = e.dado === 6;
          const b = (it.cap ? 10 : 0) + (it.meta ? 6 : 0);
          if (b && movibles(e, quien, b).length) { e.fase = "bonus"; e.bonus = b; return; }
          if (e.re6) { e.fase = "tirar"; e.dado = 0; e.bonus = 0; e.re6 = false; } else sig();
        },
        fin(e) { return e.ganador >= 0 ? { ganador: e.ganador, texto: "¡Ha llevado todas sus fichas a la meta!" } : null; },
        pintar(el, e, api) {
          const U = 30, V = 13 * U;
          const arriba = el.getBoundingClientRect().top + window.scrollY;
          const lado = Math.floor(Math.max(220, Math.min(window.innerWidth * 0.95, window.innerHeight - arriba - 128, 560)));
          const rot = (2 - e.cols[api.yo] + 4) % 4;
          const vista = ([x, y]) => { for (let i = 0; i < rot; i++) { const nx = 12 - y, ny = x; x = nx; y = ny; } return [x, y]; };
          const px = (c) => { const [x, y] = vista(c); return [(x + 0.5) * U, (y + 0.5) * U]; };
          let s = `<rect x="0" y="0" width="${V}" height="${V}" rx="6" fill="#faf6f0"/>`;
          // casas
          for (let k = 0; k < 4; k++) {
            const jug = cols.includes(k);
            const [cx0, cy0] = CASA[k];
            const a = vista([cx0, cy0]), b = vista([cx0 + 3, cy0 + 3]);
            const x0 = Math.min(a[0], b[0]) * U, y0 = Math.min(a[1], b[1]) * U;
            s += `<rect x="${x0 + 2}" y="${y0 + 2}" width="${4 * U - 4}" height="${4 * U - 4}" rx="16" fill="${COLORES[k]}" opacity="${jug ? 0.35 : 0.12}"/>`;
            for (let p = 0; p < 4; p++) { const [sx, sy] = px([cx0 + SLOT[p][0], cy0 + SLOT[p][1]]); s += `<circle cx="${sx}" cy="${sy}" r="${U * 0.36}" fill="#fff" opacity="${jug && p < nf ? 0.9 : 0.35}"/>`; }
            // pasillo
            for (let j = 1; j <= 5; j++) { const c = [[6, j], [12 - j, 6], [6, 12 - j], [j, 6]][k]; const [x, y] = vista(c); s += `<rect x="${x * U + 2}" y="${y * U + 2}" width="${U - 4}" height="${U - 4}" rx="7" fill="${COLORES[k]}" opacity="${jug ? 0.7 : 0.2}"/>`; }
          }
          // circuito
          for (let i = 0; i < N; i++) {
            const [x, y] = vista(anillo(i));
            const sal = SAL.indexOf(i);
            const fill = sal >= 0 ? COLORES[sal] : "#fff";
            s += `<rect x="${x * U + 1.5}" y="${y * U + 1.5}" width="${U - 3}" height="${U - 3}" rx="7" fill="${fill}" stroke="#d8c59a" stroke-width="1.5" ${sal >= 0 && !cols.includes(sal) ? 'opacity=".35"' : ""}/>`;
            if (SEG.has(i) && sal < 0) s += `<svg x="${(x + 0.5) * U - 8}" y="${(y + 0.5) * U - 8}" width="16" height="16" viewBox="0 0 64 64" opacity=".85">${Iconos.emo("⭐")}</svg>`;
          }
          // meta
          { const [x, y] = vista([6, 6]); s += `<rect x="${x * U - 4}" y="${y * U - 4}" width="${U + 8}" height="${U + 8}" rx="12" fill="#2a1d15"/><svg x="${(x + 0.5) * U - 13}" y="${(y + 0.5) * U - 13}" width="26" height="26" viewBox="0 0 64 64">${Iconos.emo("🏁")}</svg>`; }
          // fichas
          const mias = (e.turno === api.yo && e.ganador < 0 && (e.fase === "mover" || e.fase === "bonus")) ? movibles(e, api.yo, e.fase === "mover" ? e.dado : e.bonus) : [];
          const dN = e.fase === "mover" ? e.dado : e.bonus;
          // reparto cuando hay varias en la misma casilla
          const grupos = {};
          const lista = [];
          e.pz.forEach((ps, sI) => ps.forEach((r, p) => { const c = celdaPieza(e, sI, r, p); const key = c.join(","); (grupos[key] = grupos[key] || []).push({ sI, p, r, c }); lista.push(0); }));
          let fich = "", fant = "";
          const nuevas = {};
          Object.values(grupos).forEach((g) => g.forEach((o, i) => {
            const [bx, by] = px(o.c);
            const off = g.length > 1 && o.r !== META && o.r !== 0 ? (i === 0 ? -U * 0.2 : U * 0.2) : 0;
            const X = bx + off, Y = by - U * 0.1;
            const key = o.sI + "-" + o.p; nuevas[key] = [X, Y];
            const k = e.cols[o.sI], c = COLORES[k], d = OSC[k], q = U * 1.24;
            const mov = o.sI === api.yo && mias.includes(o.p);
            const ini = prev[key] || [X, Y];
            fich += `<g class="pz ${mov ? "mov" : ""}" data-s="${o.sI}" data-p="${o.p}" data-x="${X}" data-y="${Y}" style="transform:translate(${ini[0]}px,${ini[1]}px)">
              ${mov ? `<circle r="${q * 0.6}" cy="${q * 0.08}" fill="#ffe08a" opacity=".55"/><circle class="aro" r="${q * 0.6}" cy="${q * 0.08}" fill="none" stroke="#e7b53c" stroke-width="4.5"/><circle class="aro" r="${q * 0.6 + 3}" cy="${q * 0.08}" fill="none" stroke="#7a5a12" stroke-width="1.5"/>` : ""}
              <ellipse cy="${q * 0.38}" rx="${q * 0.36}" ry="${q * 0.13}" fill="rgba(42,29,21,.35)"/>
              <path d="M ${-q * 0.3} ${q * 0.36} Q ${-q * 0.3} ${q * 0.1} ${-q * 0.1} ${-q * 0.02} L ${q * 0.1} ${-q * 0.02} Q ${q * 0.3} ${q * 0.1} ${q * 0.3} ${q * 0.36} Z" fill="${c}" stroke="${d}" stroke-width="1.6"/>
              <circle cy="${-q * 0.17}" r="${q * 0.21}" fill="${c}" stroke="${d}" stroke-width="1.6"/>
              <circle cx="${-q * 0.07}" cy="${-q * 0.24}" r="${q * 0.07}" fill="#fff" opacity=".7"/></g>`;
            if (mov) { const it = intento(e, o.sI, o.p, dN); const [gx, gy] = px(celdaPieza(e, o.sI, it.a, o.p)); fant += `<circle class="fant" data-p="${o.p}" cx="${gx}" cy="${gy}" r="${U * 0.42}" fill="${c}" opacity=".35" stroke="#2a1d15" stroke-width="2.5" stroke-dasharray="4 3"/>`; }
          }));
          // el dado y los mensajes
          const u = e.ult;
          const msg = e.ganador >= 0 ? "" : u && u.tres ? `${api.esc(api.nombre(u.q))}: ¡tres seises seguidos! Pierde el turno`
            : u && u.sin ? `${api.esc(api.nombre(u.q))}: ${u.d}, no puede mover`
            : e.fase === "mover" ? (api.miTurno ? `Ha salido ${e.dado}: toca una ficha que brille` : `${api.esc(api.nombre(e.turno))} ha sacado ${e.dado}`)
            : e.fase === "bonus" ? (api.miTurno ? `¡Premio de ${e.bonus}! Mueve una ficha` : `${api.esc(api.nombre(e.turno))} tiene un premio de ${e.bonus}`)
            : u && u.p != null ? `${api.esc(api.nombre(u.q))} movió ${u.d}${u.cap ? " y se comió una ficha 💥" : ""}${u.meta ? " ¡y llega a la meta! 🏁" : ""}` : "¡A jugar! Con un 5 sales de casa";
          const dv = e.dado || (u && u.d && u.p == null ? u.d : 0);
          const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
          const dadoH = `<div class="pc-dado ${dv ? "" : "vacio"} ${dv && dv !== ultDado ? "rueda" : ""}" role="img" aria-label="${dv ? "Dado: " + dv : "Dado sin tirar"}">${Array.from({ length: 9 }, (_, i) => `<i class="${dv && PIPS[dv].includes(i) ? "on" : ""}"></i>`).join("")}</div>`;
          ultDado = dv;
          el.innerHTML = `<div class="pc-marco marco-madera" style="width:${lado}px;height:${lado}px"><svg class="pc" viewBox="0 0 ${V} ${V}" style="width:${lado - 18}px;height:${lado - 18}px" role="img" aria-label="Tablero de parchís">${s}${fant}${fich}</svg></div>
            <div class="pc-pie"><div class="pc-msg" role="status">${msg}</div>
            <div class="pc-fila">${dadoH}${api.miTurno && e.fase === "tirar" ? `<button class="btn grande tomate" id="pc-tira">🎲 Tirar el dado</button>` : ""}</div></div>`;
          // las fichas se deslizan desde donde estaban
          requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll(".pz").forEach((g) => (g.style.transform = `translate(${g.dataset.x}px,${g.dataset.y}px)`))));
          prev = nuevas;
          const go = (p) => { api.sonido.toc(); api.vibrar(20); api.jugar({ t: "mueve", p }); };
          el.querySelectorAll(".pz.mov").forEach((g) => (g.onclick = () => go(+g.dataset.p)));
          el.querySelectorAll(".fant").forEach((g) => (g.onclick = () => go(+g.dataset.p)));
          const b = el.querySelector("#pc-tira");
          if (b) b.onclick = () => { api.sonido.toc(); api.vibrar(25); api.jugar({ t: "tira", d: 1 + Math.floor(Math.random() * 6) }); };
        },
      });
    },
  });
})();
