/* ============================================================
   conexion.js — módulo común de conexión entre dos móviles
   ------------------------------------------------------------
   - Sala por código de 4 letras. El canal MQTT es una huella del
     código y todos los mensajes van cifrados (AES-GCM) con una
     clave que sale del código (PBKDF2). El servidor no ve nada.
   - Se conecta a la vez a varios servidores MQTT y publica en
     todos: si uno falla, sigue funcionando con el otro.
   - Entrega fiable: cada mensaje lleva número; el otro móvil
     confirma lo último que ha recibido en cada latido y lo que
     falta se reenvía. Sobrevive a recargas y a que el móvil se
     duerma (la cola se guarda en el propio móvil).
   ============================================================ */
(function () {
  "use strict";

  const PARAMS = new URLSearchParams(location.search);
  const EMQX_HOST = "o1d15bd2.aka.eu-central-1.emqxsl.com";
  const SERVIDORES = PARAMS.get("broker")
    ? [{ url: PARAMS.get("broker") }]
    : [
        { url: "wss://" + EMQX_HOST + ":8084/mqtt", username: "Cerebritos", password: "hFSE0O40cS2Ott" },
        { url: "wss://broker.hivemq.com:8884/mqtt" },
      ];

  const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // sin I ni O para no confundir
  const LATIDO_MS = 4000;
  const AUSENTE_MS = 13000;
  const MAX_JUGADORES = 4;

  const TE = new TextEncoder(), TD = new TextDecoder();
  const hex = (a) => Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");

  function codigoNuevo() {
    const r = crypto.getRandomValues(new Uint8Array(4));
    return Array.from(r, (x) => LETRAS[x % LETRAS.length]).join("");
  }
  function limpiarCodigo(c) {
    return String(c || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  }

  async function claves(codigo) {
    const km = await crypto.subtle.importKey("raw", TE.encode(codigo), "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(
      await crypto.subtle.deriveBits({ name: "PBKDF2", salt: TE.encode("juegos-entre-moviles-v1"), iterations: 100000, hash: "SHA-256" }, km, 384)
    );
    return {
      // mismo prefijo que Cerebritos por si el servidor solo deja ese canal; la huella es distinta
      tema: "cerebritos/v5/jm" + hex(bits.slice(32, 44)),
      clave: await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["encrypt", "decrypt"]),
    };
  }
  async function cifrar(clave, txt) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, TE.encode(txt)));
    const o = new Uint8Array(12 + ct.length);
    o.set(iv); o.set(ct, 12);
    return o;
  }
  async function descifrar(clave, buf) {
    if (!buf || buf.length < 29) return null;
    try {
      const b = new Uint8Array(buf);
      return TD.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, clave, b.slice(12)));
    } catch (e) { return null; }
  }

  /* ---------- Sala ---------- */
  class Sala {
    /** @param codigo 4 letras  @param yo {id, nombre, color} */
    constructor(codigo, yo) {
      this.codigo = codigo;
      this.yo = yo;
      this.otros = {};              // los demás jugadores: id -> {id, nombre, color}
      this.visto = {};              // id -> última vez que se oyó
      this.clientes = [];
      this.oyentes = {};
      this.k = "jm_sala_" + codigo + "_" + yo.id;
      const g = JSON.parse(localStorage.getItem(this.k) || "null") || {};
      this.sal = g.sal || [];      // mensajes enviados sin confirmar [{s,t,d}]
      this.n = g.n || 0;            // último número enviado
      this.rec = g.rec || {};       // último número recibido de cada móvil
      this.acks = g.acks || {};     // último número que ha confirmado cada móvil
      this.otros = g.otros || (g.rival ? { [g.rival.id]: g.rival } : {});
      this._pres = {};
      this.cola = Promise.resolve();
    }
    _guardar() {
      localStorage.setItem(this.k, JSON.stringify({ sal: this.sal.slice(-200), n: this.n, rec: this.rec, acks: this.acks, otros: this.otros }));
    }
    on(tipo, fn) { (this.oyentes[tipo] = this.oyentes[tipo] || []).push(fn); return () => this.off(tipo, fn); }
    off(tipo, fn) { const l = this.oyentes[tipo]; if (l) { const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); } }
    _emitir(tipo, ...a) { (this.oyentes[tipo] || []).slice().forEach((f) => { try { f(...a); } catch (e) { console.error(e); } }); }

    get conectado() { return this.clientes.some((c) => c.connected); }
    /** El primer otro jugador (para los juegos de dos) */
    get rival() { const l = Object.values(this.otros); return l[0] || null; }
    presente(id) { return !!this.otros[id] && Date.now() - (this.visto[id] || 0) < AUSENTE_MS; }
    get rivales() { return Object.values(this.otros); }
    get rivalPresente() { return this.rivales.some((o) => this.presente(o.id)); }

    async conectar() {
      const c = await claves(this.codigo);
      this.tema = c.tema; this.clave = c.clave;
      if (typeof mqtt === "undefined") throw new Error("Falta la librería MQTT");
      SERVIDORES.forEach((sv) => this._abrir(sv));
      clearInterval(this._t);
      this._t = setInterval(() => this._latido(), LATIDO_MS);
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") this._latido(true); });
      // espera a que al menos un servidor conteste (o 9 s)
      await new Promise((res) => {
        const t0 = Date.now();
        const mira = () => (this.conectado || Date.now() - t0 > 9000 ? res() : setTimeout(mira, 150));
        mira();
      });
      if (!this.conectado) throw new Error("No hay conexión");
    }
    _abrir(sv) {
      const opts = Object.assign(
        { clientId: "jm_" + Math.random().toString(16).slice(2, 12), clean: true, reconnectPeriod: 2500, connectTimeout: 8000, keepalive: 30 },
        sv.username ? { username: sv.username, password: sv.password } : {}
      );
      let cl;
      try { cl = mqtt.connect(sv.url, opts); } catch (e) { return; }
      this.clientes.push(cl);
      cl.on("error", () => {});
      cl.on("connect", () => {
        cl.subscribe(this.tema, { qos: 1 });
        this._emitir("conexion", true);
        this._latido(true);
      });
      cl.on("close", () => this._emitir("conexion", this.conectado));
      cl.on("message", (t, msg) => {
        this.cola = this.cola.then(async () => {
          const txt = await descifrar(this.clave, msg);
          if (txt == null) return;
          let m; try { m = JSON.parse(txt); } catch (e) { return; }
          this._recibir(m);
        }).catch(() => {});
      });
    }
    async _publicar(obj) {
      if (!this.clave) return;
      const b = await cifrar(this.clave, JSON.stringify(obj));
      this.clientes.forEach((c) => { if (c.connected) try { c.publish(this.tema, b, { qos: 1 }); } catch (e) {} });
    }
    _latido(reenviar) {
      this._publicar({ de: this.yo.id, hb: 1, yo: this.yo, ack: this.rec });
      if (reenviar) this.sal.forEach((m) => this._publicar({ de: this.yo.id, ...m }));
      this._avisaCambios();
    }
    _avisaCambios() {
      this.rivales.forEach((o) => {
        const ahora = this.presente(o.id);
        if (this._pres[o.id] !== ahora) { this._pres[o.id] = ahora; this._emitir("rival", o, ahora); }
      });
    }
    _recibir(m) {
      if (!m || m.de === this.yo.id) return;
      if (m.llena) { if (m.llena === this.yo.id) this._emitir("llena"); return; }
      let nuevo = false;
      if (!this.otros[m.de]) {
        // Máximo 4 jugadores: si está llena, solo entra quien sustituya a alguien que se fue hace rato
        if (this.rivales.length >= MAX_JUGADORES - 1) {
          const ausente = this.rivales.find((o) => !this.presente(o.id));
          if (!ausente) { if (m.hb) this._publicar({ de: this.yo.id, llena: m.de }); return; }
          delete this.otros[ausente.id]; delete this.rec[ausente.id]; delete this.acks[ausente.id]; delete this._pres[ausente.id];
        }
        this.otros[m.de] = m.yo || { id: m.de, nombre: "Jugador", color: "#999" };
        this.acks[m.de] = this.n; // lo enviado antes de que llegara no se le debe
        nuevo = true;
      }
      if (m.yo) this.otros[m.de] = m.yo;
      const estabaAusente = !this.presente(m.de);
      this.visto[m.de] = Date.now();
      if (nuevo) { this._guardar(); this._latido(true); }
      this._avisaCambios();
      if (!nuevo && estabaAusente) this._latido(true);
      if (m.ack != null && typeof m.ack === "object") {
        const a = m.ack[this.yo.id];
        if (a != null) {
          if (a > (this.acks[m.de] || 0)) this.acks[m.de] = a;
          const ids = this.rivales.map((o) => o.id);
          const antes = this.sal.length;
          this.sal = this.sal.filter((x) => ids.some((id) => (this.acks[id] || 0) < x.s));
          if (antes !== this.sal.length) this._guardar();
          // si ese móvil no tiene lo último, reenviárselo
          if (m.hb) this.sal.filter((x) => x.s > a).forEach((x) => this._publicar({ de: this.yo.id, ...x }));
        }
      }
      if (m.s != null) {
        const ult = this.rec[m.de] || 0;
        if (m.s > ult) {
          this.rec[m.de] = m.s;
          this._guardar();
          this._emitir("mensaje", m.t, m.d, m.de);
          this._emitir("t:" + m.t, m.d, m.de);
        }
        this._publicar({ de: this.yo.id, ack: { [m.de]: this.rec[m.de] } });
      }
    }
    /** Envía un mensaje fiable al otro móvil */
    enviar(t, d) {
      const m = { s: ++this.n, t, d };
      this.sal.push(m);
      this._guardar();
      this._publicar({ de: this.yo.id, ...m });
    }
    cerrar() {
      clearInterval(this._t);
      this.clientes.forEach((c) => { try { c.end(true); } catch (e) {} });
      this.clientes = [];
    }
    olvidar() { localStorage.removeItem(this.k); }
  }

  window.Conexion = { Sala, codigoNuevo, limpiarCodigo, MAX_JUGADORES };
})();
