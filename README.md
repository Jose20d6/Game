# Faro Hondo

Juego de exploración submarina en pixel art. La lente del faro se rompió y cayó al fondo: baja, reúne
los cuatro fragmentos y vuelve a encenderlo. Cada fragmento da un color nuevo a tu linterna, y cada
color cambia cómo reacciona el mar.

Para jugar, abre `index.html`. No hay que instalar ni compilar nada.

| Acción | Teclado y ratón | Táctil |
| --- | --- | --- |
| Nadar | WASD o flechas | arrastra en la pantalla |
| Arpón | clic o J | botón Arpón |
| Color de la luz | Q, rueda o 1-4 | botones de color |
| Impulso | espacio o Mayúsculas | botón Impulso |
| Usar, mapa, pausa | E, M, Esc | botones |

- `js/world.js`: generación del mundo (sin dibujo)
- `js/pixel.js`, `js/sprites.js`: escultor de pixel art y todos los sprites
- `js/render.js`: terreno, agua, plantas y luz
- `js/game.js`: buceadora, criaturas, jefa y progreso
- `js/audio.js`, `js/ui.js`: sonido, menús y controles
- `node tools/probar.js`: comprueba que el mundo se puede completar
- `node tools/jugar.js`: un bot hace el tutorial y juega la partida entera (necesita Playwright)

El prototipo anterior, Tizne, sigue en `tizne/`.
