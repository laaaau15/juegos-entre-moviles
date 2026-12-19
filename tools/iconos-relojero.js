// Extrae de @iconify-json/game-icons (CC BY 3.0, GameIcons) los iconos de «El Caso del Relojero»
// y los guarda como .svg reales en assets/iconos/ (color #2A1D15).
// Uso: npm i --no-save @iconify-json/game-icons && node tools/iconos-relojero.js
const fs = require("fs");
const j = require("@iconify-json/game-icons/icons.json");
const COLOR = "#2A1D15";
const svg = (n) => {
  const i = j.icons[n]; if (!i) throw new Error("No existe " + n);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${i.body.replace(/currentColor/g, COLOR)}</svg>\n`;
};
const MAPA = {
  "sos-0": "woman-elf-face", "sos-1": "captain-hat-profile", "sos-2": "chef-toque", "sos-3": "farmer", "sos-4": "doctor-face", "sos-5": "top-hat", "sos-6": "palette", "sos-7": "scroll-quill",
  "lug-0": "bookshelf", "lug-1": "water-fountain", "lug-2": "desk", "lug-3": "gas-stove", "lug-4": "barrel", "lug-5": "greenhouse", "lug-6": "armchair", "lug-7": "gears",
  "obj-0": "key", "obj-1": "lit-candelabra", "obj-2": "envelope", "obj-3": "pocket-watch", "obj-4": "briefcase", "obj-5": "umbrella", "obj-6": "poison-bottle", "obj-7": "compass",
};
const dir = "assets/iconos/";
for (const [k, n] of Object.entries(MAPA)) fs.writeFileSync(dir + k + ".svg", svg(n));
// tarjeta del menú: lupa + llave (dos iconos reales colocados uno junto a otro)
const hijo = (n, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 512 512">${j.icons[n].body.replace(/currentColor/g, COLOR)}</svg>`;
fs.writeFileSync(dir + "relojero.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${hijo("key", 150, 190, 360)}${hijo("magnifying-glass", 0, 0, 400)}</svg>\n`);
fs.writeFileSync(dir + "LICENCIA.txt", "Iconos de Game Icons (https://game-icons.net), de GameIcons y colaboradores (Lorc, Delapouite, Skoll…), con licencia CC BY 3.0: https://creativecommons.org/licenses/by/3.0/\nObtenidos del paquete npm @iconify-json/game-icons con tools/iconos-relojero.js.\n");
console.log(Object.keys(MAPA).length + " iconos escritos");
