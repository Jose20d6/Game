# Bajamar

Metroidvania de PC para una o dos personas en el mismo teclado o con mandos. Ocho, un pulpo que maneja un traje de buzo, cruza una ciudad que se quedó sin mar. Con la Caracola llama a la marea: el agua sube unos segundos y cambia la sala, las criaturas y la pelea final.

Una zona, nueve salas, un jefe. Se abre con `index.html` en un navegador con WebGL 2; no hay nada que compilar.

## Archivos

- `js/gl.js`: luces con sombras, agua, niebla y color, en WebGL 2
- `js/escena.js`, `js/actores.js`: escenarios y personajes, dibujados por código
- `js/fisica.js`, `js/mundo.js`: movimiento y salas
- `js/criaturas.js`, `js/juego.js`: enemigos, jefe, combate, marea, guardado
- `js/audio.js`, `js/ui.js`: música y efectos, menús y marcador

## Pruebas

- `node tools/alcance.js`: recorre el mapa con la física real y comprueba que todo se alcanza en orden
- `node tools/probar.js [guion|jefe|caos]`: mecánicas, peleas automáticas y entradas al azar (usa Playwright)

## Juegos anteriores

`savia/`, `faro-hondo/` y `tizne/`, cada uno con su propio `index.html`.
