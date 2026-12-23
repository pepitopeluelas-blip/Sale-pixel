# Historias 3D (monitor en 3D con Three.js)

Videos verticales 1080x1920 que cuentan un caso de ejemplo (personajes ficticios, marcado "HISTORIA DE EJEMPLO") donde un negocio local necesita página web o chatbot.

| Video | Historia | Servicio | Duración |
|---|---|---|---|
| `estetica.mp4` | Lupita, estética en Tultitlán: no salía en Google; con su página la encuentran y agendan por WhatsApp | Página web $1,999 | 28 s |
| `taqueria.mp4` | Don Memo, taquería en Coacalco: el WhatsApp suena de noche; el chatbot contesta y anota pedidos | Chatbot $2,499 | 28.5 s |

## Cómo hacer una nueva
- `escena3d.js`: motor (piso, pedestal, monitor con pantalla en canvas, celular, tarjetas flotantes, pines 3D, cámara por puntos clave). Se controla con `window.seek(t)`.
- Copia `estetica.html` o `taqueria.html`: define `SC` (inicio de cada escena = inicio de cada frase de la voz + 0.4 s), `cam` (puntos de cámara), `setup` y `update(t, api)` (qué se dibuja en la pantalla y qué objetos aparecen).
- `historia.css`: textos de arriba, etiqueta, precio y botón de WhatsApp. `logo-data.js` lleva el logotipo para dibujarlo en la pantalla 3D.
- Grabar: `node ../herramientas/render.js <ruta absoluta> <seg> full <carpeta>` (≈3 min), luego `musica.py`, `colocar_voz.py` (voz en 0.4 s) y `mezclar.sh`.
- Voz: ElevenLabs, Arturo (`svrHd8NySjbCTALnWLoS`), `eleven_v4`; audios en `audio/`.

## Estilo caricatura (pedido por el dueño el 2026-11-29)
`caricatura/` — personajes 3D de figuras simples (cabeza grande, bigote, gorro, mandil con el nombre del negocio), cuarto cálido con mostrador, reloj y ventana (día/noche), subtítulos grandes palabra por palabra (blanco con contorno negro; la palabra que suena en amarillo).
- `caricatura/taqueria.html` → `taqueria.mp4`: Don Memo (misma voz que `audio/voz-taqueria.mp3`).
- `caricatura/estetica.html` → `estetica.mp4`: Lupita, estética (misma voz que `audio/voz-estetica.mp3`).
- Para otra historia: copia el archivo, cambia `FR` (frases con su inicio y fin), `SC`, la cámara `CAM`, el personaje (`guy({...})`) y los objetos del mostrador.
