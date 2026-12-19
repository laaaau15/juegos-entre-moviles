/* ============================================================
   10.000 — juego de dados. Tiras 6 dados, apartas los que puntúan
   y decides: plantarte (te apuntas lo acumulado) o tirar los que
   quedan arriesgándote a perderlo todo si no sale nada que puntúe.
   ============================================================ */
(function () {
  "use strict";
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  App.util.css("diezmil", `
.dz{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px}
.dz-info{display:flex;gap:8px;width:100%}
.dz-info>div{flex:1;background:var(--marfil);border-radius:14px;padding:6px 10px;display:flex;align-items:baseline;justify-content:space-between;gap:6px;box-shadow:inset 0 0 0 1.5px var(--marco),0 3px 0 var(--canto)}
.dz-info b{font-size:1.35rem;line-height:1.1;font-family:var(--titulo)}
.dz-info small{font-size:.72rem;font-weight:800;color:#5c4a3d;text-transform:uppercase;letter-spacing:.03em}
.dz-mesa{width:100%;padding:14px 12px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;justify-items:center}
.dz-d{width:100%;max-width:92px;aspect-ratio:1;background:linear-gradient(150deg,#fffdf8,var(--marfil) 55%,#ece2d2);border-radius:18%;border:0;padding:9%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);box-shadow:inset 0 0 0 1.5px #d9ccb8,0 5px 0 #b8a78f,0 8px 10px rgba(0,0,0,.3);cursor:pointer;transition:transform .12s;position:relative;touch-action:manipulation}
.dz-d i{border-radius:50%;margin:9%}
.dz-d i.on{background:radial-gradient(circle at 35% 30%,#4a3a30,#111 70%);box-shadow:inset 0 1px 1px rgba(255,255,255,.15)}
.dz-d.uno i.on{background:radial-gradient(circle at 35% 30%,#d06a40,var(--terracota) 55%,#7f3418);margin:2%}
.dz-d.sel{transform:translateY(-6px);box-shadow:inset 0 0 0 1.5px #d9ccb8,0 0 0 5px #e7b53c,0 0 0 7px #7a5a12,0 8px 12px rgba(0,0,0,.35)}
.dz-d.ap{cursor:default;box-shadow:inset 0 0 0 1.5px #d9ccb8,0 0 0 5px #e7b53c,0 0 0 7px #7a5a12;filter:saturate(.85)}
.dz-d.ap::after{content:"";position:absolute;right:-9px;top:-9px;width:22px;height:22px;border-radius:50%;background:#e7b53c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232a1d15' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 8 0v4'/%3E%3C/svg%3E") center/13px no-repeat;box-shadow:0 0 0 2px #7a5a12}
.dz-d.vacio{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35);cursor:default;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:1.6rem}
.dz-d.rueda{animation:rueda .45s ease-out}
@keyframes rueda{0%{transform:translateY(-40px) rotate(-200deg);opacity:0}70%{transform:rotate(12deg)}100%{transform:none;opacity:1}}
.dz.bloq .dz-d{cursor:default}
.dz.fallo .dz-d:not(.ap):not(.vacio){opacity:.55;filter:grayscale(.5)}
.dz-msg{font-weight:800;text-align:center;color:var(--tinta);min-height:1.4em;margin:-2px 0}
.dz-msg.mal{color:#fff;background:var(--terracota);border-radius:999px;padding:4px 16px}
.dz-acc{width:100%;display:flex;flex-direction:column;gap:6px}
.dz-acc .fila .btn{flex:1;min-height:56px}
.dz-acc .lema{text-align:center;margin:0;font-size:1rem}
@media (max-height:700px){.dz-mesa{padding:10px 12px;gap:10px}.dz-d{max-width:78px}}
`);

  function contar(v) { const c = Array(7).fill(0); v.forEach((x) => c[x]++); return c; }
  function puntuar(v) {
    const c = contar(v);
    if (v.length === 6) {
      if ([1, 2, 3, 4, 5, 6].every((k) => c[k] === 1)) return 1500;
      if (c.filter((x) => x === 2).length === 3) return 1000;
    }
    let s = 0;
    for (let k = 1; k <= 6; k++) {
      const n = c[k]; if (!n) continue;
      if (n >= 3) s += (k === 1 ? 1000 : k * 100) * Math.pow(2, n - 3);
      else if (k === 1) s += 100 * n;
      else if (k === 5) s += 50 * n;
      else return 0; // hay un dado que no puntúa
    }
    return s;
  }
  function hayPuntos(v) {
    const c = contar(v);
    if (c[1] || c[5]) return true;
    if (c.some((n) => n >= 3)) return true;
    return v.length === 6 && ([1, 2, 3, 4, 5, 6].every((k) => c[k] === 1) || c.filter((x) => x === 2).length === 3);
  }
  const dado = (v, cls, i, etq) => `<button class="dz-d ${v === 1 ? "uno" : ""} ${cls || ""}" ${i == null ? 'tabindex="-1" aria-disabled="true"' : `data-i="${i}"`} aria-label="${etq || "Dado " + v}" ${cls && cls.includes("sel") ? 'aria-pressed="true"' : i != null ? 'aria-pressed="false"' : ""}>${Array.from({ length: 9 }, (_, k) => `<i class="${PIPS[v].includes(k) ? "on" : ""}"></i>`).join("")}</button>`;
  const vacio = () => `<span class="dz-d vacio" aria-hidden="true">?</span>`;
  const fmt = (n) => n.toLocaleString("es-ES");

  /** Máquina: aparta lo que más rinde y se planta según los dados que le quedan */
  function botDiezmil(e, q, meta) {
    if (e.fase === "fallo") return { a: "pasa" };
    if (e.fase === "tirar") return { a: "tira", d: Array.from({ length: e.n }, () => 1 + Math.floor(Math.random() * 6)) };
    const v = e.dados, n = v.length;
    let mejor = null;
    for (let m = 1; m < 1 << n; m++) {
      const idx = []; for (let i = 0; i < n; i++) if (m >> i & 1) idx.push(i);
      const p = puntuar(idx.map((i) => v[i]));
      if (!p) continue;
      const sc = p - 45 * idx.length;
      if (!mejor || sc > mejor.sc) mejor = { idx, p, sc };
    }
    if (!mejor) return null;
    const tot = e.pts + mejor.p, quedan = e.n - mejor.idx.length;
    const umbral = { 1: 300, 2: 350, 3: 500, 4: 1000, 5: 2000 }[quedan] || 99999;
    const banca = quedan > 0 && (tot >= umbral || e.tot[q] + tot >= meta);
    return { a: "guarda", i: mejor.idx, banca: banca || e.tot[q] + tot >= meta };
  }

  App.registrar({
    id: "diezmil",
    solo: true,
    jugadores: [2, 4],
    nombre: "10.000",
    icono: "🎲",
    color: "linear-gradient(140deg,#1fd1a5,#4d7cff)",
    desc: "Tira dados y decide: ¿te plantas o arriesgas?",
    reglas: [
      "Gana el primero que llegue a la meta (10.000 puntos, o menos si eliges la partida corta).",
      "En tu turno tiras 6 dados. Debes <b>apartar al menos un dado que puntúe</b>: cada <b>1</b> vale 100, cada <b>5</b> vale 50.",
      "Tres dados iguales valen su número × 100 (tres 1 valen 1.000). Cada dado extra del mismo número dobla el valor. Escalera del 1 al 6: 1.500. Tres parejas: 1.000.",
      "Tras apartar, puedes <b>plantarte</b> (te apuntas lo acumulado en el turno) o <b>tirar los dados que quedan</b> para sumar más.",
      "Si en una tirada <b>no sale ningún dado que puntúe</b>, es un <b>fallo</b>: pierdes lo acumulado en ese turno y tienes que <b>pasar el turno</b> (sale un botón para hacerlo).",
      "Si puntúan los 6 dados, ¡vuelves a tirar los 6!",
      "Toca los dados que quieras apartar: se rodean de dorado y quedan bloqueados con un candado. Tienen que puntuar todos.",
    ],
    opciones: [{ id: "m", nombre: "Meta", valores: [[10000, "10.000 puntos"], [5000, "5.000 (más corta)"], [2500, "2.500 (rápida)"]] }],
    preparar(op) { return { m: +op.m || 10000 }; },
    iniciar(ctx) {
      const meta = ctx.config.m || 10000;
      let sel = new Set();
      let ultVisto = -1;
      return App.turnos(ctx, {
        fichas: ["🎲", "🎲"],
        bot: (e, q) => botDiezmil(e, q, meta),
        textoTurno: (e) => (e.fase === "tirar" ? "Te toca tirar" : e.fase === "fallo" ? "Sin puntos: pasa el turno" : "Aparta los dados que puntúan"),
        puntos: (e) => e.tot,
        inicial: () => ({ turno: 0, np: ctx.jugadores.length, q: 0, tot: Array(ctx.jugadores.length).fill(0), dados: [], pts: 0, n: 6, fase: "tirar", farkle: false, nt: 0, ap: [] }),
        aplicar(e, mov, quien) {
          if (e.turno !== quien) return;
          e.q = quien;
          if (mov.a === "tira" && e.fase === "tirar") {
            if (!Array.isArray(mov.d) || mov.d.length !== e.n) return;
            e.dados = mov.d.map((x) => Math.min(6, Math.max(1, x | 0))); e.nt++;
            e.farkle = false; e.banco = null;
            // Fallo: ningún dado puntúa. Se pierde lo del turno y el jugador lo ve antes de pasar el turno
            if (!hayPuntos(e.dados)) { e.farkle = true; e.perdido = e.pts; e.pts = 0; e.n = 6; e.apF = e.ap || []; e.ap = []; e.fase = "fallo"; }
            else e.fase = "elegir";
          } else if (mov.a === "pasa" && e.fase === "fallo") {
            e.fase = "tirar"; e.turno = (quien + 1) % e.np;
          } else if (mov.a === "guarda" && e.fase === "elegir") {
            const idx = [...new Set(mov.i)].filter((i) => i >= 0 && i < e.dados.length);
            if (!idx.length) return;
            const p = puntuar(idx.map((i) => e.dados[i]));
            if (!p) return;
            e.pts += p; e.n -= idx.length;
            e.ap = (e.ap || []).concat(idx.map((i) => e.dados[i]));
            if (e.n === 0) { e.n = 6; e.cal = true; e.ap = []; } else e.cal = false;
            if (mov.banca) { e.tot[quien] += e.pts; e.banco = e.pts; e.pts = 0; e.n = 6; e.dados = []; e.ap = []; e.fase = "tirar"; e.turno = (quien + 1) % e.np; }
            else { e.dados = []; e.fase = "tirar"; }
          }
        },
        fin(e) {
          if (e.tot.some((t) => t >= meta)) return { ganador: e.tot.indexOf(Math.max(...e.tot)), texto: `Ha llegado a ${fmt(Math.max(...e.tot))} puntos.` };
          return null;
        },
        pintar(el, e, api) {
          const mesaHTML = (e, nueva) => {
            const fijos = (e.farkle ? e.apF : e.ap) || [];
            const h = fijos.map((x) => dado(x, "ap", null, `Dado ${x}, apartado`));
            if (e.dados.length && (e.fase === "elegir" || e.farkle)) h.push(...e.dados.map((x, i) => dado(x, nueva ? "rueda" : "", e.farkle ? null : i)));
            while (h.length < 6) h.push(vacio());
            return h.join("");
          };
          const eligiendo = api.miTurno && e.fase === "elegir";
          if (!eligiendo) sel = new Set();
          const nueva = e.nt !== ultVisto; ultVisto = e.nt;
          const v = e.dados;
          const suyo = e.q === api.yo, quienF = api.esc(api.nombre(e.q));
          const msg = e.farkle ? (suyo ? `💥 ¡Sin puntos! Ningún dado puntúa` : `💥 ${quienF}: ningún dado puntúa`) : e.banco ? (suyo ? `✅ Te apuntas ${fmt(e.banco)}` : `✅ ${quienF} se apunta ${fmt(e.banco)}`) : e.cal && !v.length ? "🔥 ¡Los 6 dados puntúan! Tira otra vez los 6" : "";
          el.innerHTML = `<div class="dz ${api.miTurno ? "" : "bloq"} ${e.farkle ? "fallo" : ""}">
            <div class="dz-info"><div><small>En el turno</small><b id="dz-pts">${fmt(e.pts)}</b></div><div><small>Meta</small><b>${fmt(meta)}</b></div></div>
            <div class="dz-msg ${e.farkle ? "mal" : ""}" role="status">${msg}</div>
            <div class="dz-mesa marco-madera tapete" id="dz-mesa" role="group" aria-label="Dados">${mesaHTML(e, nueva)}</div>
            <div class="dz-acc" id="dz-acc"></div></div>`;
          const acc = el.querySelector("#dz-acc");
          const mesa = el.querySelector("#dz-mesa");
          const perdio = (e.perdido ? `pierde${suyo ? "s" : ""} los ${fmt(e.perdido)} puntos de este turno` : "");
          if (api.miTurno && e.fase === "fallo") {
            acc.innerHTML = `<p class="lema" role="status">${perdio ? "Mala suerte: " + perdio + "." : "Mala suerte: esta vez no sumas nada."}</p><button class="btn grande tomate" id="dz-pasa">Pasar el turno</button>`;
            acc.querySelector("#dz-pasa").onclick = () => { api.sonido.toc(); api.jugar({ a: "pasa" }); };
          } else if (api.miTurno && e.fase === "tirar") {
            acc.innerHTML = `<button class="btn grande tomate" id="dz-tira">🎲 Tirar ${e.n} dado${e.n > 1 ? "s" : ""}</button>${e.pts ? `<p class="lema">Llevas ${fmt(e.pts)} sin apuntar</p>` : e.farkle && !suyo && e.perdido ? `<p class="lema">${quienF} ${perdio}.</p>` : ""}`;
            acc.querySelector("#dz-tira").onclick = () => {
              api.sonido.toc(); api.vibrar(25);
              api.jugar({ a: "tira", d: Array.from({ length: e.n }, () => 1 + Math.floor(Math.random() * 6)) });
            };
          } else if (eligiendo) {
            acc.innerHTML = `<div class="fila"><button class="btn" id="dz-sigue" disabled>🎲 Apartar y tirar</button><button class="btn mostaza" id="dz-planta" disabled>✋ Plantarme</button></div><p class="lema" id="dz-sel" role="status">Toca los dados que puntúan</p>`;
            const sg = acc.querySelector("#dz-sigue"), pl = acc.querySelector("#dz-planta"), tx = acc.querySelector("#dz-sel");
            const act = () => {
              const p = sel.size ? puntuar([...sel].map((i) => v[i])) : 0;
              sg.disabled = pl.disabled = !p;
              tx.textContent = !sel.size ? "Toca los dados que puntúan" : p ? `Apartas +${fmt(p)}` : "Tienen que puntuar todos los dados que marques";
              if (p) { pl.textContent = `✋ Plantarme: +${fmt(e.pts + p)}`; }
              else pl.textContent = "✋ Plantarme";
              if (p && sel.size === v.length) sg.textContent = "🔥 Apartar y tirar los 6";
              else sg.textContent = p ? `🎲 Apartar y tirar ${v.length - sel.size}` : "🎲 Apartar y tirar";
            };
            mesa.querySelectorAll(".dz-d[data-i]").forEach((b) => (b.onclick = () => {
              const i = +b.dataset.i;
              if (sel.has(i)) sel.delete(i); else sel.add(i);
              b.classList.toggle("sel", sel.has(i)); b.setAttribute("aria-pressed", sel.has(i)); api.sonido.toc(); act();
            }));
            sg.onclick = () => { const i = [...sel]; sel = new Set(); api.sonido.bien(); api.jugar({ a: "guarda", i, banca: false }); };
            pl.onclick = () => { const i = [...sel]; sel = new Set(); api.sonido.bien(); api.vibrar(30); api.jugar({ a: "guarda", i, banca: true }); };
          } else {
            acc.innerHTML = `<p class="lema">${e.fase === "fallo" ? `${quienF} ${perdio ? perdio + " y " : ""}pasa el turno…` : e.fase === "elegir" ? "Está eligiendo qué dados aparta…" : `${api.esc(api.nombre(e.turno))} va a tirar…`}</p>`;
          }
        },
      });
    },
  });
})();
