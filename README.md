# BitBeasts Survivor — Mundo Digital

Juego de supervivencia 2D en pixel art (estilo *survivors-like*) hecho con **React + TypeScript + Canvas 2D**.
Elige a tu compañero digital, aguanta oleadas de virus durante 15 minutos, sube de nivel para mejorar tus
ataques y **evoluciona** de Novato a Campeón, Supremo y Mega.

Todas las criaturas, nombres y sprites son originales (los sprites se generan por código, sin imágenes externas).
Las mecánicas se inspiran en los juegos de supervivencia por oleadas y en los monstruos digitales de los 90.

## Cómo ejecutarlo

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # build de producción en dist/
npm run preview  # sirve el build
```

## Controles

| Acción | Teclado | Móvil |
| --- | --- | --- |
| Moverse | WASD / flechas | Arrastrar el dedo (joystick virtual) |
| Ataque definitivo | Espacio / E | Botón redondo |
| Pausa | Esc / P | Botón ⏸ |
| Elegir mejora | 1-4 | Tocar la carta |

## Contenido

- **13 especies** con 4 etapas cada una (52 formas), 5 rarezas, elementos y atributos.
- **Evolución en partida** en los niveles 10, 25 y 45: cura total, más estadísticas, ataque firma potenciado y,
  desde Campeón, un **ataque definitivo** propio de cada especie.
- **Triángulo de atributos**: Vacuna > Virus > Datos > Vacuna (×1,5 / ×0,75).
- **13 ataques** (bola ígnea, burbujas, látigo, cadena de rayos, lanzas de hielo, orbes, aura, sierra,
  tornados, temblor, aguijones, aliento de dragón, meteoros) con 7 niveles, y **11 chips pasivos**.
- **Enemigos** que escalan con el tiempo, élites con cofre, hordas en círculo, **4 jefes** y un jefe final.
- **Incubadora (gacha)** con probabilidades, garantía de Épica en ×10, *pity* a los 70 huevos y variantes de color al 1%.
- **12 mejoras permanentes**, 3 dificultades (Difícil y Pesadilla se desbloquean al ganar),
  ajustes de sonido, gráficos y controles, y guardado automático en `localStorage`.
- Música y efectos chiptune sintetizados con WebAudio.

## Estructura

```
src/
  game/
    data.ts      especies, ataques, chips, mejoras, enemigos y jefes
    sprites.ts   generador procedural de sprites pixel art
    engine.ts    motor: bucle, entidades, armas, IA, evolución y render
    audio.ts     efectos y música sintetizados
    save.ts      guardado y estado global
  ui/            pantallas React (menú, incubadora, compañeros, mejoras, ajustes, partida)
```
