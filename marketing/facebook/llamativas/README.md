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
