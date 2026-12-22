# Reels serie 5 (22-dic-2026)

1080×1920, música sin voz, sin precios. WhatsApp solo mensajes: 55 7401 7001. Van con las imágenes de la serie 5 (`marketing/facebook/llamativas/README.md`, ahí están las descripciones con hashtags).

| Archivo | Tema | Duración |
|---|---|---|
| `santa.mp4` | Carta a Santa del negocio → «Santa no puede. Nosotros sí.» | 19 s |
| `tipos.mp4` | Tipos de cliente en WhatsApp → el chatbot les contesta a todos | 23 s |
| `semaforo.mp4` | Semáforo digital (rojo, amarillo, verde) → te ayudamos a llegar al verde | 20 s |

Regenerar (desde esta carpeta):
```
node ../herramientas/render.js $PWD/santa.html 19 full /ruta/frames
python3 ../herramientas/musica.py musica.wav 19 '[2.6,5,11.4,13.8,15.4]'
ffmpeg -framerate 30 -i /ruta/frames/f%04d.jpg -i musica.wav -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest -movflags +faststart santa.mp4
```
