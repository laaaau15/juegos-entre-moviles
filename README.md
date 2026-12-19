# Mano a mano

Juegos para dos personas en la misma habitación, cada una con su móvil. Sin tele, sin instalar nada: uno crea la sala, el otro escribe el código de 4 letras (o abre el enlace) y a jugar.

## Juegos

- **Quién es quién de famosos** 🕵️: con foto de cada famoso (la imagen principal de su página en la Wikipedia en español, que siempre es libre, de Wikimedia Commons; se piden al empezar y se guardan en el móvil; si no hay foto salen sus iniciales). Futbolistas, cantantes, actores, deportistas y personajes históricos. Los dos móviles ven el mismo tablero y cada uno tiene su famoso secreto. Las preguntas se hacen en voz alta; el móvil sirve para bajar caras, pasar el turno y decir «¡Ya lo sé!» (si fallas, pierdes). Los famosos van rotando: no se repiten hasta haber salido los demás.
- **Hundir la flota** 🚢: 10×10, cinco barcos (5, 4, 3, 3 y 2) que no pueden tocarse. Si das, vuelves a disparar. Al hundir un barco se marca el agua de alrededor.

- **Chapas** ⚽: fútbol de chapas por turnos (campo vertical, 5 chapas por bando y balón, tirachinas, gana el primero a 3 goles; solo contra la máquina con 3 niveles o en sala; `js/juegos/chapas.js`).
- **4 en raya** 🔴, **Puntos y cajas** 🔲 (4×4, 5×5 o 6×6), **Reversi** ⚫ y **Damas** 👑 (reglas españolas: los peones comen solo hacia delante, damas voladoras, comer es obligatorio y hay que comer el máximo). Todos usan `js/turnos.js`, la base común de juegos por turnos (marcador, rendirse, revancha).

Pronto: ¿Qué tengo en el coco?, palabras en el tablero, mentiroso con dados, cartas españolas, cartas de colores.

## Cómo está hecho

Web estática (sin compilar), pensada para GitHub Pages.

- `index.html`: la página.
- `css/estilo.css`: el estilo común («tarde de verano»: fondo de atardecer, tarjetas blancas redondas y botones de caramelo en 3D).
- `js/conexion.js`: **módulo común de conexión**. Sala por código; canal MQTT que es una huella del código y mensajes cifrados con AES-GCM (clave PBKDF2 sacada del código). Se conecta a dos servidores MQTT a la vez y publica en los dos. Cada mensaje va numerado y se reenvía hasta que el otro móvil confirma, así que aguanta recargas y móviles que se duermen.
- `js/app.js`: pantallas comunes (nombre, crear/unirse, menú de juegos, opciones, marcador) y el arranque de cada juego.
- `js/juegos/*.js`: **un archivo por juego**. Cada juego se registra con `App.registrar({ id, nombre, icono, color, desc, opciones, preparar, iniciar })`.
- `datos/famosos.js`: la lista de famosos (una línea `Nombre|quién es` por persona; si el nombre no lleva a su página de Wikipedia, se añade `|Título exacto de la página`).

Para probar con otro servidor MQTT: `?broker=wss://servidor/mqtt`.

## Créditos

- Fuentes Fraunces y Plus Jakarta Sans (licencia OFL), servidas desde la propia web.
- Iconos: [Game Icons](https://game-icons.net) (CC BY 3.0, de Lorc, Delapouite y colaboradores) para sustituir emojis dentro de las partidas, [Lucide](https://lucide.dev) (ISC) para la interfaz, e ilustraciones propias de cada juego en `js/iconos.js`.
- MQTT.js (MIT).
- Fotos de los famosos: Wikimedia Commons vía Wikipedia. El autor y la licencia de cada foto salen en el juego, en «📷 Créditos de las fotos».

## El Caso del Relojero

Deducción lógica al estilo Murdle (`js/juegos/relojero.js`). 250 casos fijos en `datos/relojero.js`, generados con `node tools/gen-relojero.js js/juegos/relojero-logica.js datos/relojero.js` (semilla fija) y verificados con el solver de `js/juegos/relojero-logica.js`: cada caso tiene una única solución y ninguna pista sobra. Casos 1–63 con 3×3, 64–163 con 4×4 y 164–250 con 4 o 5 elementos y pistas negativas, «o… o…» y condicionales.

Los iconos de El Caso del Relojero son de [Game Icons](https://game-icons.net) (CC BY 3.0), guardados como `.svg` reales en `assets/iconos/` (se regeneran con `tools/iconos-relojero.js`). Regla del proyecto en `CLAUDE.md`: nada de dibujar personajes o escenas con `<path>` a mano.
