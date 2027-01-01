# Lanterumble

Prototipo de un juego de fiesta 3D para móvil. Hasta cuatro personas recorren un festival nocturno sobre el lomo de un ajolote gigante dormido, ganan monedas en 34 minijuegos y encienden faroles.

**Jugar:** https://darkblader36.github.io/lanterumble/

- Contra bots, o en línea con un código de sala y sin cuenta.
- Las salas conectan los teléfonos directamente (WebRTC) con ayuda del servicio público de PeerJS.

## Código
Se edita en `src/` y se une con `python3 armar.py`, que genera `index.html`.

| Archivo | Qué contiene |
|---|---|
| `mundo.js` | Primer mapa y personajes |
| `mapa2.js` | Lista de mapas y el taller de Jack |
| `bosque.js` | El bosque de Mapo: mapa, escondite y eventos |
| `caras.js` | Retratos, caras en los faroles, objetos de la tienda y pantallas de carga (fotos en `fotos/`) |
| `ropa.js` | Atuendos: gorros, lentes, cuello y espalda |
| `perfil.js` | Nombre y guardarropa de cada jugador |
| `niveles.js` | Experiencia, niveles y retos diarios |
| `taller.js` | Reglas y 3 minijuegos del taller |
| `motor.js` | Cámara, sonido, controles y marcador |
| `minijuegos.js` | Los primeros 13 minijuegos |
| `minijuegos2.js` | Otros 8 minijuegos |
| `minijuegos3.js` | 10 minijuegos más, 4 de ellos en equipos |
| `correr.js` | Reglas, botones y premios de cada minijuego |
| `partida.js` | Tablero, turnos y reglas |
| `malla.js` | Conexión entre teléfonos |
| `red.js` | Salas, relevo y pantallas |
| `prueba.js` | Prueba de sonido para teléfonos reales (enlace con `?prueba`) |

Usa [three.js](https://threejs.org) 0.159.0 y [PeerJS](https://peerjs.com) 1.5.4, ambos con licencia MIT.
