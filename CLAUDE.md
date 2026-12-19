# Reglas del proyecto

- NUNCA dibujes personajes, caras, animales ni objetos complejos escribiendo código SVG a mano. Descarga siempre iconos vectoriales reales de Iconify (`game-icons` o `lucide`) o usa archivos `.png` en `assets/`.
- Los iconos se guardan como archivos `.svg` reales en `assets/iconos/`. Si `api.iconify.design` no está permitido en la red, el paquete npm `@iconify-json/game-icons` trae los mismos iconos (ver `tools/iconos-relojero.js`).
- Game Icons es CC BY 3.0: mantén los créditos en el README y en `assets/iconos/LICENCIA.txt`.
- Sin emojis en la interfaz; estilo madera clara (`--madera`) y marfil (`--marfil`).
- Cada juego debe caber en una sola pantalla de móvil (360×640 y 390×844) y pasar axe-core.
