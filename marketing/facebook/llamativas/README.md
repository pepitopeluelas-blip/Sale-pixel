# Publicaciones de colores llamativos + historia de Don Chuy (dic 2026)

Formatos tomados de lo que mejor funciona en cuentas de negocios y agencias: memes "POV", listas para **guardar**, votaciones "¿qué prefieres?", precio transparente, "etiqueta a alguien" y una historia animada con personajes.
Ninguna trae cifras inventadas ni testimonios; Don Chuy y Yola son personajes de **HISTORIA DE EJEMPLO**.

## Video: `marketing/video/historias3d/estilos/panaderia.mp4` (43 s, vertical)
Dos voces de ElevenLabs (Don Chuy: *Fausto*; Yola: *Yolanda*) y 5 estilos 3D: caricatura cálida, neón nocturno, plastilina en miniatura, cómic pop y holograma.

**Texto para Reels / TikTok / Facebook:**
> Don Chuy hace el mejor pan de la colonia… pero nadie lo encontraba 🥖😅 Hasta que Yola le explicó lo que pasa cuando no sales en Google.
> ¿Tu negocio ya aparece cuando te buscan? Página web desde $1,999, lista en 5 a 7 días 👉 WhatsApp 55 6780 7245
> #Tultitlán #Coacalco #Cuautitlán #Panadería #NegociosLocales #PáginaWeb #Emprendedores

## Imágenes (1080×1350)
| Archivo | Formato | Texto sugerido |
|---|---|---|
| `post-pov.png` | Meme POV | ¿Te ha pasado? 😅 Que tu página sea tu negocio, no "Tacos El Primo Oficial 2". Página web desde $1,999 👉 55 6780 7245 |
| `post-senales.png` | Lista para guardar | 📌 Guárdalo y dime en comentarios cuántas tienes. Si tienes 2 o más, ya es momento 😉 Diagnóstico gratis por WhatsApp. |
| `post-prefieres.png` | Votación A/B | ¿A o B? 👇 Comenta y te digo cómo pasar a la B. |
| `post-incluye.png` | Precio transparente | Precio publicado, sin letras chiquitas ✅ Tu página web lista en 5 a 7 días. Cotiza gratis 👉 55 6780 7245 |
| `post-chatbot.png` | Situación nocturna | Mientras tú descansas, tu chatbot contesta y toma pedidos 🤖🌙 Chatbot de WhatsApp $2,499. |
| `post-etiqueta.png` | Etiqueta a alguien | Etiqueta a ese negocio de la zona que merece que todo mundo lo conozca 💛 Apoyemos lo local. |
| `post-errores.png` | Lista de errores | ¿Cuál de estos te ha pasado? 😬 Un menú de WhatsApp ($1,499) o un chatbot ($2,499) los resuelve. |
| `post-donchuy.png` | Portada de la historia | ¿Te pasa como a Don Chuy? Mira cómo lo resolvió 👀 (publícala junto con el video o como portada del Reel) |

## Frases para grupos (llamativas)
- "¿Alguien más tiene un negocio buenísimo que nadie encuentra en Google? 🙋 Les dejo esto 👇"
- "Vecinos de Tultitlán: ¿qué negocio de la zona merece su página web? Etiquétenlo 💛"
- "Si te preguntan '¿dónde estás?' todos los días, esto es para ti 📌"
- "¿A o B? Les leo en comentarios 👇"
- "Mientras duermes, tu WhatsApp puede seguir vendiendo 🤖🌙"

## Cómo cubrir las tareas de Facebook (Panel para empresas)
- **4 reels:** la historia de Don Chuy + 3 de `marketing/video/reels/` que no hayas subido (r2 casos reales, r4 deja la libreta, r5 página web).
- **5 publicaciones con fotos:** pov, señales, prefieres, incluye, chatbot.
- **9 publicaciones públicas:** las 8 imágenes + el video.
- **5 en el grupo:** etiqueta, errores, señales, prefieres y donchuy, cada una con una frase de arriba.

## Cómo regenerar
- Imágenes: `node marketing/video/herramientas/render_post.js $PWD/src/posts.html $PWD/post pov senales prefieres incluye chatbot etiqueta errores donchuy` (desde esta carpeta).
- Video: `historias3d/estilos/panaderia.html` + `panaderia-timeline.js` (tiempos de cada palabra de las dos voces). Grabar con `herramientas/render.js` (43.69 s) y mezclar con `mezclar.sh`.

## Serie 2 (diciembre 2026)

Los textos para cada pieza y para la sección Información de la página están en `../DESCRIPCIONES-PAGINA.md`.

- `post2-*.png`: 7 imágenes sueltas (florería, libreta vs. punto de venta, menú, tienda, mantenimiento, giro, Don Teo). Fuente: `src/posts2.html`.
- `carruseles/c-*.png`: 4 carruseles (p = precios, g = giro, m = mitos, s = pasos). Fuente: `src/carruseles.html`.

Para volver a generarlos:
```bash
node ../../video/herramientas/render_post.js $PWD/src/posts2.html $PWD/post2 floreria libreta menu tienda mantenimiento giro donteo
node ../../video/herramientas/render_post.js $PWD/src/carruseles.html $PWD/carruseles/c p1 p2 p3 p4 p5 p6 p7 g1 g2 g3 g4 g5 g6 g7 m1 m2 m3 m4 m5 m6 m7 s1 s2 s3 s4 s5 s6
```
Videos 3D nuevos: `../../video/historias3d/estilos/floreria.html` y `abarrotes.html`. Comparten el motor `estilos/motor.js`.

## Serie 3 (17-dic-2026) · sin precios · WhatsApp solo mensajes 55 7401 7001
Fuente: `src/posts3.html`. Renderizar:
```
node ../../video/herramientas/render_post.js $PWD/src/posts3.html $PWD/post3 alerta reloj buscan noche bingo google corte proposito
```
| Archivo | Formato |
|---|---|
| `post3-alerta.png` | Gancho de la serie LA ALERTA (respaldos) |
| `post3-reloj.png` | Teaser de la serie LA ALERTA (cap. 1) |
| `post3-buscan.png` | Lista: lo que tu cliente busca antes de ir |
| `post3-noche.png` | Chat a las 11 pm (chatbot) |
| `post3-bingo.png` | Bingo para comentar |
| `post3-google.png` | Antes/después en Google |
| `post3-corte.png` | “¿Cuánto vendiste hoy?” (punto de venta) |
| `post3-proposito.png` | Propósitos 2027 del negocio |

## Serie 4 (19-dic-2026) · sin precios · WhatsApp solo mensajes 55 7401 7001
Fuente: `src/posts4.html`. Renderizar:
```
node ../../video/herramientas/render_post.js $PWD/src/posts4.html $PWD/post4 banco inbox redes olvidado regalo cobras odia mito
```
| Archivo | Formato |
|---|---|
| `post4-banco.png` | “El banco más peligroso de México” (va con el reel del fiado) |
| `post4-inbox.png` | “Precio por inbox™” (va con el reel del chatbot) |
| `post4-redes.png` | Anuncio del nuevo servicio de manejo de redes |
| `post4-olvidado.png` | Antes/después: Facebook abandonado vs activo |
| `post4-regalo.png` | Regalo de fin de año para tu negocio |
| `post4-cobras.png` | Encuesta A/B/C para comentar |
| `post4-odia.png` | 5 cosas que tu cliente odia |
| `post4-mito.png` | Mito vs realidad |
