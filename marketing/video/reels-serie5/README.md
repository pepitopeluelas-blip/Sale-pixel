# Reels serie 5 (22-dic-2026): con gancho viral y voz

1080×1920, sin precios. WhatsApp: 55 6780 7245.
- **Voz:** ElevenLabs, Arturo (`svrHd8NySjbCTALnWLoS`), modelo `eleven_v4`, acelerada 10% para que tenga ritmo de reel. Los audios están en `audio/` y ya traen el cierre con el WhatsApp 55 6780 7245 (pegado con `../herramientas/cambiar_cierre.py`).
- **Mezcla:** música que baja cuando habla la voz, más efectos (pop, whoosh, ding).
- **Ganchos:** salen de la investigación en `marketing/GANCHOS-VIRALES.md`. El gancho se ve completo desde el primer cuadro y lo dice la voz en los primeros 3 a 5 segundos.

| Archivo | Gancho (lo primero que se ve y se oye) | Tipo de gancho | Duración |
|---|---|---|---|
| `santa.mp4` | «Le escribí una carta a Santa pidiéndole 4 cosas para mi negocio… ¡y me contestó!» | Curiosidad / historia | 29 s |
| `tipos.mp4` | «Si tienes negocio, estos 4 clientes ya te escribieron. Y el último… te va a doler» | Identificación y promesa al final | 31 s |
| `semaforo.mp4` | «Haz esta prueba de 10 segundos y descubre si tu negocio está perdiendo clientes» | Prueba / test | 28 s |

## Guiones (voz)

**santa.mp4**
> Le escribí una carta a Santa pidiéndole cuatro cosas para mi negocio… ¡y me contestó! Querido Santa: este año mi negocio se portó bien. Para 2027 quiero: que me encuentren en Google. Que alguien conteste el WhatsApp por mí. Dejar la libreta de una vez. Y que alguien me haga las publicaciones. Santa me contestó: no puedo. Pero nosotros sí. Safe Pixel. Escríbenos al 55 6780 7245.

**tipos.mp4**
> Si tienes negocio, estos cuatro clientes ya te escribieron. Y el último… te va a doler. Uno: el que solo pone «¿precio?». Dos: el que manda un audio de cuatro minutos… para preguntar el horario. Tres: el que te escribe a las dos de la mañana. Y cuatro: el clásico «mañana paso»… desde marzo. A todos les puede contestar un chatbot. Al instante, aunque estés dormido. Safe Pixel. Escríbenos al 55 6780 7245.

**semaforo.mp4**
> Haz esta prueba de diez segundos y descubre si tu negocio está perdiendo clientes. Rojo: no apareces en Google y nadie sabe tu horario. Amarillo: tienes Facebook… pero tu última publicación fue en 2023. Verde: página, WhatsApp y redes trabajando por ti. ¿En qué color estás? Dímelo en los comentarios. Si no estás en verde, te ayudamos a llegar. Safe Pixel. Escríbenos al 55 6780 7245.

## Descripciones para los reels (la primera línea también es gancho)

**santa.mp4**
> Le escribí a Santa por mi negocio… y me contestó 🎅😱
> Lo que Santa no puede, nosotros sí: página web, chatbot de WhatsApp, punto de venta y manejo de redes.
> 💬 WhatsApp: 55 6780 7245 · safepixels.com.mx
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #Navidad #Propósitos2027 #PáginasWeb #ChatbotWhatsApp #PuntoDeVenta

**tipos.mp4**
> Si tienes negocio, estos 4 clientes ya te escribieron 📱 (el último duele 😬)
> ¿Cuál te toca más? Coméntalo 👇 A todos les puede contestar un chatbot de WhatsApp al instante, aunque estés dormido 🤖
> 💬 WhatsApp: 55 6780 7245
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #ChatbotWhatsApp #WhatsAppBusiness #AtenciónAClientes #Emprendedores

**semaforo.mp4**
> Prueba de 10 segundos: ¿tu negocio está perdiendo clientes? 🚦
> 🔴 No apareces en Google · 🟡 Tienes Facebook pero no publicas · 🟢 Página, WhatsApp y redes trabajando por ti
> Comenta tu color y te decimos cómo llegar al verde 👇
>
> #SafePixel #Tultitlán #NegociosLocales #EmprendedoresMexicanos #EdoMex #MarketingDigital #PáginasWeb #RedesSociales

## Regenerar

```
bash construir.sh /ruta/temporal
```
Graba los cuadros (`../herramientas/render.js`), hace la música (`musica.py`) y los efectos (`sonidos.py`), acelera la voz y mezcla todo con ffmpeg. Los tiempos de cada escena en los `.html` están sincronizados con los tiempos por palabra que da ElevenLabs: tiempo en el video = 0.1 + tiempo en el audio / 1.1.
