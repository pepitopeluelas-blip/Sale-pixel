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

## Serie 5 (22-dic-2026) · sin precios · WhatsApp solo mensajes 55 7401 7001
Fuente: `src/posts5.html`. Renderizar:
```
node ../../video/herramientas/render_post.js $PWD/src/posts5.html $PWD/post5 santa tipos semaforo adivina publicamos quehaces descansa enero
```
Reels que van con esta serie (1080×1920, con gancho viral y voz de ElevenLabs): `marketing/video/reels-serie5/` → `santa.mp4`, `tipos.mp4` y `semaforo.mp4`. Sus descripciones, con el gancho en la primera línea, están en `marketing/video/reels-serie5/README.md`.

| Archivo | Formato | Cuándo |
|---|---|---|
| `post5-santa.png` | Carta a Santa del negocio (va con el reel `santa.mp4`) | Antes del 24 |
| `post5-tipos.png` | Meme: tipos de cliente en WhatsApp (va con el reel `tipos.mp4`) | Cualquier día |
| `post5-semaforo.png` | Semáforo digital para comentar (va con el reel `semaforo.mp4`) | Cualquier día |
| `post5-adivina.png` | Juego: adivina el negocio con emojis | Cualquier día |
| `post5-publicamos.png` | Servicio de manejo de redes | Cualquier día |
| `post5-quehaces.png` | ¿Tú qué haces? A/B para comentar | Cualquier día |
| `post5-descansa.png` | Tú descansas el 25, tu página no | 24 o 25 de diciembre |
| `post5-enero.png` | Tu primer cliente de 2027 te busca en Google | 30-dic al 2-ene |

### Descripciones (copiar y pegar)

**post5-santa.png / santa.mp4**
> Querido Santa 🎅: este año mi negocio se portó bien y para 2027 quiere aparecer en Google, que alguien conteste el WhatsApp, dejar la libreta y que alguien le haga las publicaciones.
> Santa no puede… nosotros sí 😉
> 💬 WhatsApp (solo mensajes): 55 7401 7001 · 📞 Llamadas: 55 6780 7245 · safepixels.com.mx
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #Navidad #Propósitos2027 #PáginasWeb #ChatbotWhatsApp #PuntoDeVenta

**post5-tipos.png / tipos.mp4**
> ¿Cuál te toca más? 😂👇
> El «¿precio?», el del audio de 4 minutos, el de las 2 de la mañana o el «mañana paso».
> Un chatbot de WhatsApp les contesta a todos al instante con tu catálogo y tu horario, aunque estés dormido 🤖
> 💬 WhatsApp (solo mensajes): 55 7401 7001
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #ChatbotWhatsApp #WhatsAppBusiness #AtenciónAClientes #Emprendedores

**post5-semaforo.png / semaforo.mp4**
> 🚦 ¿En qué color está tu negocio?
> 🔴 No apareces en Google y nadie sabe tu horario
> 🟡 Tienes Facebook… pero no publicas desde hace mucho
> 🟢 Página, WhatsApp y redes trabajando por ti
> Comenta tu color y te decimos cómo llegar al verde 👇
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #MarketingDigital #PáginasWeb #RedesSociales

**post5-adivina.png**
> 🤔 Adivina el negocio con emojis:
> 1️⃣ 🌮🔥🌶️  2️⃣ ✂️💈🧔  3️⃣ 🎂🧁🎉  4️⃣ 🔧🚗🛞
> Comenta tus respuestas… ¡y el emoji de TU negocio! Te decimos qué le conviene 👇
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #Juego #Comenta #Emprendedores

**post5-publicamos.png**
> Tú atiendes tu negocio. Nosotros tus redes 📲
> Diseñamos tus publicaciones, hacemos reels con tu negocio, escribimos los textos con hashtags y dejamos todo programado.
> Pregunta por el manejo de redes: 💬 55 7401 7001
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #ManejoDeRedes #CommunityManager #MarketingDigital #RedesSociales

**post5-quehaces.png**
> 11:47 p.m. 🌙 «¿Hacen pedidos para mañana?»
> ¿Tú qué haces?
> 🅰️ Le contestas mañana… si te acuerdas
> 🅱️ Tu chatbot le contesta y toma el pedido
> Comenta A o B 👇
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #ChatbotWhatsApp #Pedidos #WhatsAppBusiness

**post5-descansa.png**
> Tú descansas el 25 😴. Tu página no.
> Muestra tu horario y ubicación, enseña tus productos, recibe mensajes y aparece cuando te buscan… las 24 horas.
> ¡Feliz Navidad de parte de Safe Pixel! 🎄
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #Navidad #PáginasWeb #FelizNavidad

**post5-enero.png**
> Tu primer cliente de 2027 te va a buscar en Google 🔎
> ¿Vas a aparecer? Hagamos tu página web para que te encuentren desde el primer día del año 🎆
> 💬 WhatsApp (solo mensajes): 55 7401 7001 · safepixels.com.mx
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #AñoNuevo #Propósitos2027 #PáginasWeb #Google
