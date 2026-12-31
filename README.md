# Tizne

Rompecabezas por turnos. Eres un bicho de hollín en un patio soleado: cada paso adelanta el día
(mañana, mediodía, tarde, noche), las sombras giran y hay que terminar cada turno a oscuras.

Para jugar, abre `index.html` en el navegador. No hay que instalar ni compilar nada.

- `js/core.js`: reglas, solver y generador de niveles
- `js/levels.js`: los 20 niveles (generado)
- `js/draw.js`: dibujo en canvas
- `js/game.js`: partida, controles, sonido y progreso
- `node tools/probar.js`: comprueba las reglas y que todos los niveles tengan solución
- `node tools/generar.js`: vuelve a crear los niveles (tarda alrededor de un minuto)
