# DigiSurvivor — Mundo Digital

Fan game de **Digimon** de supervivencia 2D en pixel art (estilo *survivors-like*), hecho con
**React + TypeScript + Canvas 2D**. Elige a tu Digimon compañero (Agumon, Gabumon, Palmon…), aguanta oleadas
de Digimon virus durante 15 minutos, sube de nivel para mejorar tus ataques y **digievoluciona**
de Novato a Campeón, Ultra y Mega.

> Proyecto de fans sin ánimo de lucro, para uso personal. Digimon y todos sus personajes son propiedad
> de Bandai / Toei Animation. Los sprites se generan por código; no se incluye arte oficial.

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

- **16 Digimon compañeros** con su línea de digievolución, 5 rarezas, elementos y atributos:
  Agumon, Gabumon, Palmon, Tentomon, Gomamon, Wormmon, Biyomon, Hagurumon, Armadillomon, Patamon,
  DemiDevimon, Guilmon, Renamon, Salamon, Veemon y Terriermon.
- **Digievoluciones alternativas**: al llegar a la etapa indicada eliges camino.
  Greymon → MetalGreymon **o** SkullGreymon → BlackWarGreymon; WarGrowlmon → Gallantmon **o** Megidramon;
  Angewomon → Magnadramon **o** Ophanimon.
- **Digievolución en partida** en los niveles 10, 25 y 45: cura total, más estadísticas, ataque firma potenciado y
  un **ataque especial** distinto en cada etapa (Mega Flama → Gigadestructor → Terra Force…).
- **Triángulo de atributos**: Vacuna > Virus > Datos > Vacuna (×1,5 / ×0,75).
- **13 ataques** (bola ígnea, burbujas, látigo, cadena de rayos, lanzas de hielo, orbes, aura, sierra,
  tornados, temblor, aguijones, aliento de dragón, meteoros) con 7 niveles, y **11 chips pasivos**.
- **Digimon enemigos** (Kuramon, Gazimon, Ogremon, Devidramon…) que escalan con el tiempo, élites con cofre, hordas en círculo,
  jefes (Kuwagamon, Etemon, MegaSeadramon, Piedmon) y el jefe final **Apocalymon**.
- **Digihuevos (gacha)** con probabilidades, garantía de Épica en ×10, *pity* a los 70 huevos y variantes de color al 1%.
- **12 mejoras permanentes**, 3 dificultades (Difícil y Pesadilla se desbloquean al ganar),
  ajustes de sonido, gráficos y controles, y guardado automático en `localStorage`.
- Música y efectos chiptune sintetizados con WebAudio.

## Sprites personalizados

El juego genera sprites provisionales, pero puedes poner los tuyos (32×32, mirando a la derecha):

1. **Editor integrado**: en *Digivice*, pulsa **✏️ Sprite** bajo cualquier forma. Tiene lápiz, goma, cubo,
   cuentagotas, simetría, **contorno automático** y **sombreado automático** (luz arriba, sombra abajo),
   importar/exportar PNG. Se guarda en el navegador y se usa en partida, menús y Digihuevos.
2. **Archivos**: copia tus PNG a `public/sprites/` y añádelos a `public/sprites/sprites.json`:
   ```json
   { "Agumon": "agumon.png", "Greymon": "greymon.png", "Kuwagamon": "kuwagamon.png" }
   ```
   Sirve también para enemigos y jefes (usa su nombre). Los sprites del editor tienen prioridad.

## Estructura

```
src/
  game/
    data.ts      Digimon, ataques, chips, mejoras, enemigos y jefes
    sprites.ts   generador procedural de sprites pixel art
    engine.ts    motor: bucle, entidades, armas, IA, evolución y render
    audio.ts     efectos y música sintetizados
    save.ts      guardado y estado global
    customSprites.ts  sprites del editor y de public/sprites
  ui/            pantallas React (menú, Digihuevos, Digivice, mejoras, ajustes, partida)
```
