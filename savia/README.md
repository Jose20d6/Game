# Juegos

Tres juegos de navegador, sin instalación ni compilación: abre el `index.html` de cada uno.

## Savia (raíz del repositorio)

Metroidvania de plataformas en pixel art para PC, para una persona o hasta cuatro en la misma pantalla. Cuatro guardianes enmascarados despiertan en un árbol gigante cuyas estaciones se han detenido.

- 40 salas conectadas en cinco zonas, mapa, 15 altares con viaje rápido y partida guardada.
- Cuatro habilidades que abren caminos: doble salto, impulso, zarpa (paredes) y canto.
- Cuatro sellos de estación, guardados en desafíos de oleadas, abren la puerta de la última jefa.
- Cinco jefes, doce criaturas, 8 reliquias, 23 recuerdos, 7 corazones y 5 gotas antiguas. Parte está tras paredes falsas.

| | Solo | Mando |
|---|---|---|
| Moverse | WASD o flechas | Palanca o cruceta |
| Saltar | Espacio, Z | A |
| Atacar (con arriba o abajo, hacia allí) | J, X | X |
| Impulso | K, C, Mayús izquierda | B, RB |
| Altar, hablar | Arriba | Arriba |
| Curarse | Mantener abajo | Mantener abajo |
| Mapa, pausa | M, Escape | Select, Start |

En cooperativo cada persona usa un mando o una de las cuatro zonas del teclado; la sala «¿Quién juega?» muestra las teclas. Muchos teclados no registran tantas teclas a la vez: para tres o cuatro personas es mejor usar mandos.

Código: `js/fisica.js` (movimiento), `js/mundo.js` (mapa), `js/arte.js` (personajes), `js/escena.js` (fondos, terreno y luz), `js/juego.js`, `js/jefes.js`, `js/control.js`, `js/audio.js`, `js/ui.js`.

Pruebas:

- `node tools/alcance.js`: recorre el mapa con la física real y comprueba qué se alcanza con cada habilidad.
- `node tools/probar.js`: bots contra los jefes, bots contra los desafíos, guion de mecánicas y cuatro jugadores al azar (necesita Playwright).

## Otros

- `faro-hondo/`: exploración submarina.
- `tizne/`: rompecabezas.
