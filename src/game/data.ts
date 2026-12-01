// ─────────────────────────────────────────────────────────────
//  Datos del juego: Digimon (líneas de digievolución), ataques,
//  chips pasivos, mejoras permanentes y enemigos.
//  Fan game sin ánimo de lucro. Digimon es propiedad de
//  Bandai / Toei Animation.
// ─────────────────────────────────────────────────────────────

export type Element =
  | 'fuego' | 'agua' | 'planta' | 'rayo' | 'hielo' | 'luz' | 'oscuridad'
  | 'metal' | 'viento' | 'tierra' | 'insecto' | 'dragon' | 'cosmos';

export type Attribute = 'vacuna' | 'datos' | 'virus';
export type Rarity = 'comun' | 'pococomun' | 'rara' | 'epica' | 'legendaria';
export type Arch =
  | 'blob' | 'dino' | 'beast' | 'bird' | 'fish' | 'plant'
  | 'golem' | 'insect' | 'knight' | 'dragon' | 'angel' | 'star';

export type WeaponId =
  | 'fireball' | 'bubble' | 'whip' | 'chain' | 'frost' | 'orbs' | 'aura'
  | 'saw' | 'tornado' | 'quake' | 'stinger' | 'breath' | 'meteor';

export type PassiveId =
  | 'might' | 'haste' | 'area' | 'speed' | 'vital' | 'armor'
  | 'magnet' | 'luck' | 'regen' | 'growth' | 'amount';

export const STAGES = ['Novato', 'Campeón', 'Ultra', 'Mega'] as const;
/** Nivel en el que se alcanza cada etapa. */
export const EVOLVE_LEVELS = [1, 10, 25, 45];

export interface Palette {
  base: string;
  accent: string;
  belly: string;
}

export interface Form {
  name: string;
  arch: Arch;
  desc: string;
  palette: Palette;
}

export interface Line {
  id: string;
  element: Element;
  attribute: Attribute;
  rarity: Rarity;
  forms: [Form, Form, Form, Form];
  signature: WeaponId;
  /** Nombre del ataque firma (el arma inicial) de esta línea. */
  sigName: string;
  /** Ataque especial en Campeón, Ultra y Mega. */
  ultimates: [string, string, string];
  /** Modificadores de estadísticas base (1 = normal). */
  stats: { hp: number; speed: number; might: number };
  /** Digievolución alternativa: a partir de la etapa `from` se puede elegir otro camino. */
  alt?: { from: number; name: string; desc: string; forms: Form[]; ultimates: string[] };
}

export type Path = 'main' | 'alt';

export const ELEMENT_INFO: Record<Element, { name: string; color: string }> = {
  fuego: { name: 'Fuego', color: '#ff7a3d' },
  agua: { name: 'Agua', color: '#4aa8ff' },
  planta: { name: 'Planta', color: '#5fd45a' },
  rayo: { name: 'Rayo', color: '#ffd23f' },
  hielo: { name: 'Hielo', color: '#9fe8ff' },
  luz: { name: 'Luz', color: '#fff1a8' },
  oscuridad: { name: 'Oscuridad', color: '#a07ad8' },
  metal: { name: 'Metal', color: '#c2cbd6' },
  viento: { name: 'Viento', color: '#7ff0c0' },
  tierra: { name: 'Tierra', color: '#d6a060' },
  insecto: { name: 'Insecto', color: '#b8d84a' },
  dragon: { name: 'Dragón', color: '#ff5a6a' },
  cosmos: { name: 'Místico', color: '#ff8af5' },
};

export const ATTRIBUTE_INFO: Record<Attribute, { name: string; color: string; beats: Attribute }> = {
  vacuna: { name: 'Vacuna', color: '#5ad1ff', beats: 'virus' },
  virus: { name: 'Virus', color: '#ff5a7a', beats: 'datos' },
  datos: { name: 'Datos', color: '#7aff9a', beats: 'vacuna' },
};

/** Multiplicador de daño según el triángulo de atributos. */
export function attributeMultiplier(att: Attribute, def: Attribute): number {
  if (ATTRIBUTE_INFO[att].beats === def) return 1.5;
  if (ATTRIBUTE_INFO[def].beats === att) return 0.75;
  return 1;
}

export const RARITY_INFO: Record<Rarity, { name: string; color: string; rate: number; dupCoins: number }> = {
  legendaria: { name: 'Legendaria', color: '#ffc94a', rate: 1.5, dupCoins: 1500 },
  epica: { name: 'Épica', color: '#c57aff', rate: 6.5, dupCoins: 500 },
  rara: { name: 'Rara', color: '#5ab8ff', rate: 17, dupCoins: 200 },
  pococomun: { name: 'Poco común', color: '#6ee08a', rate: 30, dupCoins: 80 },
  comun: { name: 'Común', color: '#cfd6e6', rate: 45, dupCoins: 40 },
};
export const RARITY_ORDER: Rarity[] = ['legendaria', 'epica', 'rara', 'pococomun', 'comun'];
export const SHINY_RATE = 1; // %

export const LINES: Line[] = [
  {
    id: 'agumon', element: 'fuego', attribute: 'vacuna', rarity: 'comun',
    forms: [
      { name: 'Agumon', arch: 'dino', desc: 'Pequeño dinosaurio valiente. Escupe bolas de fuego.', palette: { base: '#f2a23a', accent: '#ffffff', belly: '#ffd88a' } },
      { name: 'Greymon', arch: 'dino', desc: 'Dinosaurio con casco de hueso. Su Mega Flama lo derrite todo.', palette: { base: '#f28a2a', accent: '#3a6ad8', belly: '#ffd0a0' } },
      { name: 'MetalGreymon', arch: 'dragon', desc: 'Cyborg con brazo metálico y alas. Dispara misiles Gigadestructor.', palette: { base: '#f07a2a', accent: '#c0c8d0', belly: '#ffd0a0' } },
      { name: 'WarGreymon', arch: 'knight', desc: 'Guerrero dragón con armadura de Chrome Digizoid.', palette: { base: '#f5c242', accent: '#ff5a2a', belly: '#ffe8a0' } },
    ],
    signature: 'fireball', sigName: 'Llama Bebé', ultimates: ['Mega Flama', 'Gigadestructor', 'Terra Force'],
    stats: { hp: 1, speed: 1, might: 1.05 },
    alt: {
      from: 2, name: 'Camino oscuro', desc: 'Greymon pierde el control y se convierte en un esqueleto furioso.',
      forms: [
      { name: 'SkullGreymon', arch: 'dragon', desc: 'Esqueleto de dinosaurio con un misil a la espalda. Puro instinto.', palette: { base: '#f0ece0', accent: '#3a8a4a', belly: '#c8c0b0' } },
      { name: 'BlackWarGreymon', arch: 'knight', desc: 'Guerrero de armadura negra que busca un rival digno.', palette: { base: '#4a4a5a', accent: '#ffd23f', belly: '#c89a70' } },
      ],
      ultimates: ['Ground Zero', 'Terra Destroyer'],
    },
  },
  {
    id: 'gabumon', element: 'hielo', attribute: 'datos', rarity: 'comun',
    forms: [
      { name: 'Gabumon', arch: 'beast', desc: 'Tímido reptil que viste la piel de un Garurumon.', palette: { base: '#f2d24a', accent: '#4a7ad8', belly: '#ffffff' } },
      { name: 'Garurumon', arch: 'beast', desc: 'Lobo de pelaje azul y blanco, rápido como el viento.', palette: { base: '#e8f0ff', accent: '#4a7ad8', belly: '#ffffff' } },
      { name: 'WereGarurumon', arch: 'knight', desc: 'Hombre lobo luchador con puños demoledores.', palette: { base: '#4a6ab8', accent: '#e85a5a', belly: '#c8d8ff' } },
      { name: 'MetalGarurumon', arch: 'beast', desc: 'Lobo cubierto de metal que congela todo a su paso.', palette: { base: '#8fb0d8', accent: '#ffd23f', belly: '#e8f0ff' } },
    ],
    signature: 'frost', sigName: 'Fuego Azul', ultimates: ['Aullido Explosivo', 'Garra de Lobo', 'Aliento Glacial'],
    stats: { hp: 1.05, speed: 1.02, might: 1 },
  },
  {
    id: 'palmon', element: 'planta', attribute: 'datos', rarity: 'comun',
    forms: [
      { name: 'Palmon', arch: 'plant', desc: 'Digimon planta con una flor en la cabeza.', palette: { base: '#6ad86a', accent: '#ff6aa0', belly: '#e8ffd0' } },
      { name: 'Togemon', arch: 'plant', desc: 'Cactus boxeador que dispara agujas.', palette: { base: '#4ab84a', accent: '#ff4a6a', belly: '#d8f5a2' } },
      { name: 'Lillymon', arch: 'angel', desc: 'Hada de las flores con un cañón floral.', palette: { base: '#a8f088', accent: '#ff8ac8', belly: '#ffffff' } },
      { name: 'Rosemon', arch: 'angel', desc: 'Reina de las rosas, bella y letal.', palette: { base: '#e8326a', accent: '#ffd23f', belly: '#ffc0d0' } },
    ],
    signature: 'whip', sigName: 'Hiedra Venenosa', ultimates: ['Agujas Espinosas', 'Cañón de Flor', 'Tentación Prohibida'],
    stats: { hp: 1.15, speed: 0.95, might: 1 },
  },
  {
    id: 'tentomon', element: 'rayo', attribute: 'vacuna', rarity: 'pococomun',
    forms: [
      { name: 'Tentomon', arch: 'insect', desc: 'Mariquita sabia que lanza descargas eléctricas.', palette: { base: '#d83a2a', accent: '#3a2a1a', belly: '#ffd8a0' } },
      { name: 'Kabuterimon', arch: 'insect', desc: 'Escarabajo gigante con poder eléctrico.', palette: { base: '#3a6ad8', accent: '#ffd23f', belly: '#a8c0ff' } },
      { name: 'MegaKabuterimon', arch: 'insect', desc: 'Escarabajo colosal de caparazón rojo.', palette: { base: '#d82a2a', accent: '#3a2a1a', belly: '#ffa08a' } },
      { name: 'HerculesKabuterimon', arch: 'knight', desc: 'El insecto definitivo. Su Giga Blaster lo arrasa todo.', palette: { base: '#f5c242', accent: '#3a3a5a', belly: '#fff0a0' } },
    ],
    signature: 'chain', sigName: 'Súper Choque', ultimates: ['Electrochoque', 'Rayo Cuerno', 'Giga Blaster'],
    stats: { hp: 1, speed: 1.05, might: 1.05 },
  },
  {
    id: 'gomamon', element: 'agua', attribute: 'vacuna', rarity: 'pococomun',
    forms: [
      { name: 'Gomamon', arch: 'fish', desc: 'Foca bromista que manda a los peces a luchar.', palette: { base: '#f0f4ff', accent: '#ff7a2a', belly: '#ffffff' } },
      { name: 'Ikkakumon', arch: 'beast', desc: 'Morsa con cuerno que lanza torpedos.', palette: { base: '#f0f4ff', accent: '#ff9a3a', belly: '#ffffff' } },
      { name: 'Zudomon', arch: 'golem', desc: 'Gigante con caparazón y un martillo forjado en hielo.', palette: { base: '#e0e8f0', accent: '#3a8ad8', belly: '#ffffff' } },
      { name: 'Vikemon', arch: 'golem', desc: 'Bestia vikinga de los mares helados.', palette: { base: '#c8d8f0', accent: '#ffd23f', belly: '#ffffff' } },
    ],
    signature: 'bubble', sigName: 'Peces en Marcha', ultimates: ['Torpedo Arpón', 'Martillo Vulcano', 'Ventisca Ártica'],
    stats: { hp: 1.1, speed: 1, might: 1 },
  },
  {
    id: 'wormmon', element: 'insecto', attribute: 'datos', rarity: 'pococomun',
    forms: [
      { name: 'Wormmon', arch: 'blob', desc: 'Gusanito leal que lanza una red pegajosa.', palette: { base: '#7ad83a', accent: '#c83aff', belly: '#e8ffb8' } },
      { name: 'Stingmon', arch: 'insect', desc: 'Guerrero insecto con un aguijón retráctil.', palette: { base: '#3ad86a', accent: '#c83a3a', belly: '#a8ffc0' } },
      { name: 'JewelBeemon', arch: 'insect', desc: 'Caballero abeja de armadura azul.', palette: { base: '#3a5ad8', accent: '#ffd23f', belly: '#a8b8ff' } },
      { name: 'TigerVespamon', arch: 'knight', desc: 'Avispa tigre de velocidad imparable.', palette: { base: '#e8a02a', accent: '#3a3a3a', belly: '#ffe0a0' } },
    ],
    signature: 'stinger', sigName: 'Aguijón Espiral', ultimates: ['Golpe Relámpago', 'Lanza Espiral', 'Royal Smasher'],
    stats: { hp: 1, speed: 1.05, might: 1 },
  },
  {
    id: 'biyomon', element: 'viento', attribute: 'vacuna', rarity: 'rara',
    forms: [
      { name: 'Biyomon', arch: 'bird', desc: 'Pájaro rosa que lanza una espiral de fuego verde.', palette: { base: '#ff8ab8', accent: '#ffd23f', belly: '#ffe0f0' } },
      { name: 'Birdramon', arch: 'bird', desc: 'Ave de fuego gigantesca.', palette: { base: '#e8502a', accent: '#ffd23f', belly: '#ffc08a' } },
      { name: 'Garudamon', arch: 'angel', desc: 'Hombre pájaro guardián de los cielos.', palette: { base: '#d83a2a', accent: '#ffffff', belly: '#ffd0a0' } },
      { name: 'Hououmon', arch: 'bird', desc: 'Fénix sagrado de luz dorada.', palette: { base: '#ffd23f', accent: '#ff5a2a', belly: '#fff8d0' } },
    ],
    signature: 'tornado', sigName: 'Espiral Mágica', ultimates: ['Alas de Meteoro', 'Espada Alada', 'Explosión Estelar'],
    stats: { hp: 0.92, speed: 1.15, might: 1.05 },
  },
  {
    id: 'hagurumon', element: 'metal', attribute: 'virus', rarity: 'rara',
    forms: [
      { name: 'Hagurumon', arch: 'golem', desc: 'Engranaje viviente que descontrola las máquinas.', palette: { base: '#a8b0b8', accent: '#3a3a4a', belly: '#d8dee4' } },
      { name: 'Guardromon', arch: 'golem', desc: 'Robot guardián cargado de misiles.', palette: { base: '#c8a84a', accent: '#3a3a4a', belly: '#e8d8a0' } },
      { name: 'Andromon', arch: 'knight', desc: 'Androide perfecto con cuchillas giratorias.', palette: { base: '#c8d0d8', accent: '#2ad8ff', belly: '#e8eef4' } },
      { name: 'HiAndromon', arch: 'knight', desc: 'Androide definitivo. Su Atomic Ray no falla.', palette: { base: '#e8eef4', accent: '#ff3a3a', belly: '#ffffff' } },
    ],
    signature: 'saw', sigName: 'Engranaje Oscuro', ultimates: ['Misil Guardián', 'Espada Relámpago', 'Atomic Ray'],
    stats: { hp: 1.2, speed: 0.95, might: 1.05 },
  },
  {
    id: 'armadillomon', element: 'tierra', attribute: 'datos', rarity: 'rara',
    forms: [
      { name: 'Armadillomon', arch: 'blob', desc: 'Armadillo tranquilo con caparazón de diamante.', palette: { base: '#e8b85a', accent: '#8a5a2a', belly: '#fff0c0' } },
      { name: 'Ankylomon', arch: 'golem', desc: 'Anquilosaurio con cola de martillo.', palette: { base: '#c89a4a', accent: '#6a4a2a', belly: '#e8d0a0' } },
      { name: 'Triceramon', arch: 'dino', desc: 'Tricerátops blindado que hace temblar la tierra.', palette: { base: '#8a9a6a', accent: '#ffd23f', belly: '#c8d0a8' } },
      { name: 'Craniamon', arch: 'knight', desc: 'Caballero real de escudo indestructible.', palette: { base: '#c8c0a0', accent: '#3a3aa8', belly: '#f0ecd8' } },
    ],
    signature: 'quake', sigName: 'Martillo de Cola', ultimates: ['Megatón', 'Bombas Kachina', 'Lanza Andrómeda'],
    stats: { hp: 1.35, speed: 0.88, might: 1 },
  },
  {
    id: 'patamon', element: 'luz', attribute: 'vacuna', rarity: 'epica',
    forms: [
      { name: 'Patamon', arch: 'blob', desc: 'Pequeño de orejas aladas con un gran poder oculto.', palette: { base: '#f5b85a', accent: '#ffffff', belly: '#ffe8b8' } },
      { name: 'Angemon', arch: 'angel', desc: 'Ángel guerrero de seis alas.', palette: { base: '#f0f4ff', accent: '#5a8aff', belly: '#ffffff' } },
      { name: 'MagnaAngemon', arch: 'angel', desc: 'Ángel que abre la Puerta del Destino.', palette: { base: '#c8b0ff', accent: '#ffd23f', belly: '#ffffff' } },
      { name: 'Seraphimon', arch: 'knight', desc: 'Serafín supremo, guardián de los cielos digitales.', palette: { base: '#e8e8ff', accent: '#ffd23f', belly: '#ffffff' } },
    ],
    signature: 'orbs', sigName: 'Burbuja de Aire', ultimates: ['Golpe de Fe', 'Puerta del Destino', 'Siete Cielos'],
    stats: { hp: 1.1, speed: 1.05, might: 1.12 },
  },
  {
    id: 'demidevimon', element: 'oscuridad', attribute: 'virus', rarity: 'epica',
    forms: [
      { name: 'DemiDevimon', arch: 'bird', desc: 'Murciélago travieso al servicio de la oscuridad.', palette: { base: '#3a3a4a', accent: '#ff3a6a', belly: '#8a8aa0' } },
      { name: 'Devimon', arch: 'angel', desc: 'Ángel caído de garras alargadas.', palette: { base: '#2a2a3a', accent: '#ff3a3a', belly: '#6a6a8a' } },
      { name: 'Myotismon', arch: 'knight', desc: 'Señor vampiro de la noche.', palette: { base: '#3a2a6a', accent: '#ffd23f', belly: '#8a7ac0' } },
      { name: 'VenomMyotismon', arch: 'dragon', desc: 'Bestia colosal nacida del odio.', palette: { base: '#5a2a3a', accent: '#ff5a2a', belly: '#a06a7a' } },
    ],
    signature: 'aura', sigName: 'Dardo Demi', ultimates: ['Garra Nocturna', 'Alas de Pesadilla', 'Infusión Venenosa'],
    stats: { hp: 1.1, speed: 1.05, might: 1.12 },
  },
  {
    id: 'guilmon', element: 'dragon', attribute: 'virus', rarity: 'legendaria',
    forms: [
      { name: 'Guilmon', arch: 'dino', desc: 'Dinosaurio rojo dibujado por un niño. Tiene el Hazard.', palette: { base: '#e83a3a', accent: '#2a2a2a', belly: '#ffffff' } },
      { name: 'Growlmon', arch: 'dino', desc: 'Dragón con cuchillas en los codos.', palette: { base: '#e8323a', accent: '#ffffff', belly: '#ffd0d0' } },
      { name: 'WarGrowlmon', arch: 'dragon', desc: 'Cyborg dragón con cañones en el pecho.', palette: { base: '#d82a3a', accent: '#c0c8d0', belly: '#ffc0c0' } },
      { name: 'Gallantmon', arch: 'knight', desc: 'Caballero real con la lanza Gram y el escudo Aegis.', palette: { base: '#f0f0f8', accent: '#e83a3a', belly: '#ffffff' } },
    ],
    signature: 'breath', sigName: 'Bola de Fuego', ultimates: ['Rayo de Dragón', 'Atomic Blaster', 'Final Elysion'],
    stats: { hp: 1.25, speed: 1.05, might: 1.2 },
    alt: {
      from: 3, name: 'Camino del Hazard', desc: 'La ira de WarGrowlmon despierta al dragón del apocalipsis.',
      forms: [
      { name: 'Megidramon', arch: 'dragon', desc: 'Dragón del caos nacido de la furia. Su llama lo consume todo.', palette: { base: '#4a1a2a', accent: '#ff3a3a', belly: '#a83a4a' } },
      ],
      ultimates: ['Megiddo Flame'],
    },
  },
  {
    id: 'renamon', element: 'cosmos', attribute: 'datos', rarity: 'legendaria',
    forms: [
      { name: 'Renamon', arch: 'beast', desc: 'Zorra ninja, rápida y serena.', palette: { base: '#f5c24a', accent: '#ffffff', belly: '#ffffff' } },
      { name: 'Kyubimon', arch: 'beast', desc: 'Zorro de nueve colas envueltas en fuego azul.', palette: { base: '#f5d88a', accent: '#3a6aff', belly: '#ffffff' } },
      { name: 'Taomon', arch: 'angel', desc: 'Hechicera que escribe talismanes con su pincel.', palette: { base: '#ffffff', accent: '#e8a02a', belly: '#fff0d0' } },
      { name: 'Sakuyamon', arch: 'knight', desc: 'Sacerdotisa guerrera protectora de los espíritus.', palette: { base: '#f5e070', accent: '#8a3ad8', belly: '#ffffff' } },
    ],
    signature: 'meteor', sigName: 'Tormenta de Diamantes', ultimates: ['Rueda del Dragón', 'Talismán del Cielo', 'Amethyst Mandala'],
    stats: { hp: 1.15, speed: 1.1, might: 1.2 },
  },
  {
    id: 'salamon', element: 'luz', attribute: 'vacuna', rarity: 'epica',
    forms: [
      { name: 'Salamon', arch: 'beast', desc: 'Cachorrita de orejas rosas con un collar sagrado.', palette: { base: '#f4f0ff', accent: '#ff8ab8', belly: '#ffffff' } },
      { name: 'Gatomon', arch: 'beast', desc: 'Gata guerrera de guantes amarillos y cola anillada.', palette: { base: '#f8f8ff', accent: '#ffd23f', belly: '#ffffff' } },
      { name: 'Angewomon', arch: 'angel', desc: 'Ángel guerrera de la luz con arco celestial.', palette: { base: '#f0f0ff', accent: '#ff8ac8', belly: '#ffffff' } },
      { name: 'Magnadramon', arch: 'dragon', desc: 'Dragón sagrado de los cielos digitales.', palette: { base: '#ff9ac8', accent: '#ffd23f', belly: '#ffffff' } },
    ],
    signature: 'chain', sigName: 'Aullido Cachorro', ultimates: ['Puño Relámpago', 'Flecha Celestial', 'Tornado de Fuego'],
    stats: { hp: 1.05, speed: 1.12, might: 1.12 },
    alt: {
      from: 3, name: 'Camino celestial', desc: 'Angewomon asciende como guardiana de la ley divina.',
      forms: [
  { name: 'Ophanimon', arch: 'angel', desc: 'Guardiana del Edén armada con jabalina y escudo.', palette: { base: '#e8fff0', accent: '#ffd23f', belly: '#ffffff' } },
      ],
      ultimates: ['Eden Javelin'],
    },
  },
  {
    id: 'veemon', element: 'dragon', attribute: 'vacuna', rarity: 'rara',
    forms: [
      { name: 'Veemon', arch: 'dino', desc: 'Dragoncito azul, travieso y lleno de energía.', palette: { base: '#3a6ad8', accent: '#ffd23f', belly: '#ffffff' } },
      { name: 'ExVeemon', arch: 'dragon', desc: 'Dragón humanoide con una X en el pecho.', palette: { base: '#3a6ad8', accent: '#ffffff', belly: '#e8f0ff' } },
      { name: 'Paildramon', arch: 'knight', desc: 'Dragón insecto con cañones en la cadera.', palette: { base: '#2a3a8a', accent: '#d82a2a', belly: '#a8b8e8' } },
      { name: 'Imperialdramon', arch: 'dragon', desc: 'Emperador dragón de poder legendario.', palette: { base: '#3a2a4a', accent: '#ffd23f', belly: '#8a6aa8' } },
    ],
    signature: 'frost', sigName: 'Cabezazo V', ultimates: ['Láser V', 'Desperado Blaster', 'Positron Laser'],
    stats: { hp: 1.1, speed: 1.05, might: 1.1 },
  },
  {
    id: 'terriermon', element: 'viento', attribute: 'vacuna', rarity: 'rara',
    forms: [
      { name: 'Terriermon', arch: 'beast', desc: 'Conejito de orejas largas que gira como un tornado.', palette: { base: '#f0ead8', accent: '#3ab85a', belly: '#ffffff' } },
      { name: 'Gargomon', arch: 'golem', desc: 'Guerrero con ametralladoras en los brazos.', palette: { base: '#f0ead8', accent: '#3ab85a', belly: '#3a6ad8' } },
      { name: 'Rapidmon', arch: 'knight', desc: 'Androide veloz de armadura verde.', palette: { base: '#3ad86a', accent: '#ffd23f', belly: '#e8eef4' } },
      { name: 'MegaGargomon', arch: 'golem', desc: 'Robot colosal cargado de misiles.', palette: { base: '#3a8a4a', accent: '#ff3a3a', belly: '#a8b0c0' } },
    ],
    signature: 'tornado', sigName: 'Tornado Terrier', ultimates: ['Gargo Láser', 'Rapid Fire', 'Misiles Gargo'],
    stats: { hp: 1, speed: 1.15, might: 1.05 },
  },
];

export const LINE_BY_ID: Record<string, Line> = Object.fromEntries(LINES.map((l) => [l.id, l]));
export const STARTERS = ['agumon', 'gabumon', 'palmon'];

/** Nombre del ataque especial según la etapa (1 = Campeón … 3 = Mega). */
export function ultimateName(line: Line, stage: number, path: Path = 'main'): string {
  const st = Math.max(1, Math.min(3, stage));
  if (path === 'alt' && line.alt && st >= line.alt.from) return line.alt.ultimates[st - line.alt.from];
  return line.ultimates[st - 1];
}

/** Forma del Digimon en una etapa según el camino evolutivo elegido. */
export function formAt(line: Line, stage: number, path: Path = 'main'): Form {
  if (path === 'alt' && line.alt && stage >= line.alt.from) return line.alt.forms[stage - line.alt.from];
  return line.forms[stage];
}

/** Todas las formas (principales y alternativas) con su etapa y camino. */
export function allForms(line: Line): { form: Form; stage: number; path: Path }[] {
  const out = line.forms.map((form, stage) => ({ form, stage, path: 'main' as Path }));
  if (line.alt) line.alt.forms.forEach((form, i) => out.push({ form, stage: line.alt!.from + i, path: 'alt' }));
  return out;
}

// ───────────────────────── Ataques ─────────────────────────

export interface WeaponDef {
  id: WeaponId;
  name: string;
  element: Element;
  icon: string;
  desc: string;
  levels: string[]; // descripción de lo que aporta cada nivel (índice 0 = nivel 1)
}

export const MAX_WEAPON_LEVEL = 7;
export const MAX_WEAPONS = 6;
export const MAX_PASSIVES = 6;

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  fireball: {
    id: 'fireball', name: 'Bola Ígnea', element: 'fuego', icon: '🔥',
    desc: 'Lanza bolas de fuego al enemigo más cercano que explotan en área.',
    levels: ['Bola Ígnea', '+Daño', '+1 bola', '+Explosión', '+1 bola', '+Daño y explosión', '+1 bola'],
  },
  bubble: {
    id: 'bubble', name: 'Burbuja Marea', element: 'agua', icon: '🫧',
    desc: 'Burbujas lentas que rebotan y atraviesan a varios enemigos.',
    levels: ['Burbuja Marea', '+1 burbuja', '+Perforación', '+Daño', '+1 burbuja', '+Perforación', '+1 burbuja'],
  },
  whip: {
    id: 'whip', name: 'Látigo Zarza', element: 'planta', icon: '🌿',
    desc: 'Latigazo horizontal de lianas. Golpea a todo lo que toque.',
    levels: ['Látigo Zarza', 'Golpea ambos lados', '+Daño', '+Área', '+Daño', '-Recarga', '+Daño y área'],
  },
  chain: {
    id: 'chain', name: 'Cadena Voltio', element: 'rayo', icon: '⚡',
    desc: 'Un rayo que salta de enemigo en enemigo.',
    levels: ['Cadena Voltio', '+1 salto', '+Daño', '+1 salto', '-Recarga', '+2 saltos', '+Daño'],
  },
  frost: {
    id: 'frost', name: 'Lanza Escarcha', element: 'hielo', icon: '❄️',
    desc: 'Lanzas de hielo en tu dirección que atraviesan y ralentizan.',
    levels: ['Lanza Escarcha', '+Daño', '+1 lanza', '-Recarga', '+1 lanza', '+Daño', '+1 lanza'],
  },
  orbs: {
    id: 'orbs', name: 'Orbes Sagrados', element: 'luz', icon: '✨',
    desc: 'Orbes de luz que giran a tu alrededor.',
    levels: ['Orbes Sagrados', '+1 orbe', '+Daño', '+1 orbe', '+Radio', '+1 orbe', '+Daño y velocidad'],
  },
  aura: {
    id: 'aura', name: 'Aura Sombría', element: 'oscuridad', icon: '🌑',
    desc: 'Un aura que daña continuamente a los enemigos cercanos.',
    levels: ['Aura Sombría', '+Radio', '+Daño', '+Radio', '+Daño', '+Radio', '+Daño y frecuencia'],
  },
  saw: {
    id: 'saw', name: 'Disco Sierra', element: 'metal', icon: '⚙️',
    desc: 'Disco que sale disparado y vuelve como un bumerán.',
    levels: ['Disco Sierra', '+Daño', '+1 disco', '+Alcance', '+1 disco', '+Daño', '+1 disco'],
  },
  tornado: {
    id: 'tornado', name: 'Ráfaga', element: 'viento', icon: '🌪️',
    desc: 'Tornados que vagan por el campo arrastrando enemigos.',
    levels: ['Ráfaga', '+Duración', '+1 tornado', '+Daño', '+Área', '+1 tornado', '+Daño y duración'],
  },
  quake: {
    id: 'quake', name: 'Temblor', element: 'tierra', icon: '🪨',
    desc: 'Onda sísmica que golpea y empuja todo a tu alrededor.',
    levels: ['Temblor', '+Daño', '+Radio', '-Recarga', '+Daño', '+Radio', '+Daño y recarga'],
  },
  stinger: {
    id: 'stinger', name: 'Aguijón', element: 'insecto', icon: '🐝',
    desc: 'Ráfaga rápida de aguijones a enemigos cercanos.',
    levels: ['Aguijón', '+1 aguijón', '+Daño', '-Recarga', '+1 aguijón', '+Daño', '+1 aguijón'],
  },
  breath: {
    id: 'breath', name: 'Aliento Dragón', element: 'dragon', icon: '🐉',
    desc: 'Un cono de llamas abrasadoras en tu dirección.',
    levels: ['Aliento Dragón', '+Daño', '+Alcance', '-Recarga', '+Daño', '+Duración', '+Daño y alcance'],
  },
  meteor: {
    id: 'meteor', name: 'Lluvia Estelar', element: 'cosmos', icon: '☄️',
    desc: 'Meteoritos que caen sobre los enemigos.',
    levels: ['Lluvia Estelar', '+1 meteoro', '+Daño', '+1 meteoro', '+Área', '+1 meteoro', '+2 meteoros'],
  },
};

// ───────────────────────── Chips pasivos ─────────────────────────

export interface PassiveDef {
  id: PassiveId;
  name: string;
  icon: string;
  desc: string;
  max: number;
}

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  might: { id: 'might', name: 'Chip Fuerza', icon: '💪', desc: '+10% de daño.', max: 5 },
  haste: { id: 'haste', name: 'Chip Turbo', icon: '⏱️', desc: '-8% de recarga de ataques.', max: 5 },
  area: { id: 'area', name: 'Chip Expansión', icon: '⭕', desc: '+10% de área de ataque.', max: 5 },
  speed: { id: 'speed', name: 'Chip Velocidad', icon: '👟', desc: '+8% de velocidad de movimiento.', max: 5 },
  vital: { id: 'vital', name: 'Chip Vital', icon: '❤️', desc: '+20 de vida máxima.', max: 5 },
  armor: { id: 'armor', name: 'Chip Escudo', icon: '🛡️', desc: '-1 al daño recibido.', max: 5 },
  magnet: { id: 'magnet', name: 'Chip Imán', icon: '🧲', desc: '+30% de radio de recogida.', max: 5 },
  luck: { id: 'luck', name: 'Chip Suerte', icon: '🍀', desc: '+10% de suerte (críticos y botín).', max: 5 },
  regen: { id: 'regen', name: 'Chip Reparación', icon: '🩹', desc: '+0,4 de vida por segundo.', max: 5 },
  growth: { id: 'growth', name: 'Chip Aprendizaje', icon: '📈', desc: '+8% de experiencia.', max: 5 },
  amount: { id: 'amount', name: 'Chip Duplicador', icon: '➕', desc: '+1 proyectil en todos los ataques.', max: 2 },
};

// ───────────────────── Mejoras permanentes ─────────────────────

export interface MetaUpgrade {
  id: string;
  name: string;
  icon: string;
  desc: string;
  max: number;
  baseCost: number;
}

export const META_UPGRADES: MetaUpgrade[] = [
  { id: 'power', name: 'Poder', icon: '💪', desc: '+5% de daño por nivel.', max: 5, baseCost: 200 },
  { id: 'health', name: 'Vitalidad', icon: '❤️', desc: '+10 de vida máxima por nivel.', max: 5, baseCost: 150 },
  { id: 'armor', name: 'Blindaje', icon: '🛡️', desc: '-1 al daño recibido por nivel.', max: 3, baseCost: 400 },
  { id: 'speed', name: 'Agilidad', icon: '👟', desc: '+4% de velocidad por nivel.', max: 3, baseCost: 250 },
  { id: 'cooldown', name: 'Overclock', icon: '⏱️', desc: '-3% de recarga por nivel.', max: 3, baseCost: 500 },
  { id: 'magnet', name: 'Atracción', icon: '🧲', desc: '+15% de radio de recogida por nivel.', max: 3, baseCost: 150 },
  { id: 'growth', name: 'Crecimiento', icon: '📈', desc: '+5% de experiencia por nivel.', max: 5, baseCost: 300 },
  { id: 'greed', name: 'Codicia', icon: '🪙', desc: '+10% de Bits ganados por nivel.', max: 5, baseCost: 300 },
  { id: 'luck', name: 'Fortuna', icon: '🍀', desc: '+5% de suerte por nivel.', max: 3, baseCost: 350 },
  { id: 'regen', name: 'Autorreparación', icon: '🩹', desc: '+0,2 de vida por segundo por nivel.', max: 3, baseCost: 400 },
  { id: 'reroll', name: 'Recompilar', icon: '🔄', desc: '+1 cambio de opciones al subir de nivel.', max: 3, baseCost: 500 },
  { id: 'revive', name: 'Copia de Seguridad', icon: '💾', desc: 'Reaparece una vez con 50% de vida.', max: 1, baseCost: 2000 },
];

export function metaCost(u: MetaUpgrade, level: number): number {
  return Math.round(u.baseCost * Math.pow(1.6, level));
}

// ───────────────────────── Enemigos ─────────────────────────

export interface EnemyType {
  id: string;
  name: string;
  arch: Arch;
  palette: Palette;
  hp: number;
  speed: number;
  dmg: number;
  xp: number;
  scale: number;
  /** Minuto a partir del cual aparece y minuto en que deja de aparecer. */
  from: number;
  to: number;
  weight: number;
}

export const ENEMIES: EnemyType[] = [
  { id: 'kuramon', name: 'Kuramon', arch: 'blob', palette: { base: '#8a4ad8', accent: '#ff5af0', belly: '#c09aff' }, hp: 6, speed: 42, dmg: 5, xp: 1, scale: 1.6, from: 0, to: 6, weight: 10 },
  { id: 'kunemon', name: 'Kunemon', arch: 'insect', palette: { base: '#f0d23a', accent: '#2a2a3a', belly: '#fff3a8' }, hp: 10, speed: 58, dmg: 6, xp: 1, scale: 1.6, from: 1, to: 8, weight: 8 },
  { id: 'tsukaimon', name: 'Tsukaimon', arch: 'bird', palette: { base: '#4a3a6a', accent: '#ff4a4a', belly: '#8a7aaa' }, hp: 8, speed: 82, dmg: 5, xp: 1, scale: 1.5, from: 2, to: 10, weight: 7 },
  { id: 'gesomon', name: 'Gesomon', arch: 'fish', palette: { base: '#d8463a', accent: '#ffd23f', belly: '#ffa08a' }, hp: 30, speed: 40, dmg: 9, xp: 2, scale: 1.8, from: 3, to: 12, weight: 6 },
  { id: 'gazimon', name: 'Gazimon', arch: 'beast', palette: { base: '#8a8a98', accent: '#5a2a8a', belly: '#e8e8f0' }, hp: 45, speed: 56, dmg: 10, xp: 2, scale: 1.8, from: 5, to: 14, weight: 6 },
  { id: 'ogremon', name: 'Ogremon', arch: 'golem', palette: { base: '#4a8a4a', accent: '#e8e0c0', belly: '#8ac08a' }, hp: 70, speed: 64, dmg: 12, xp: 3, scale: 1.9, from: 7, to: 15, weight: 6 },
  { id: 'devidramon', name: 'Devidramon', arch: 'dragon', palette: { base: '#2a2a3a', accent: '#ff2a3a', belly: '#5a5a7a' }, hp: 120, speed: 52, dmg: 14, xp: 4, scale: 2, from: 9, to: 16, weight: 5 },
  { id: 'golemon', name: 'Golemon', arch: 'golem', palette: { base: '#8a7a5a', accent: '#3ad8ff', belly: '#b8a888' }, hp: 260, speed: 34, dmg: 18, xp: 6, scale: 2.2, from: 10, to: 16, weight: 4 },
  { id: 'skullsatamon', name: 'SkullSatamon', arch: 'knight', palette: { base: '#e8e0d0', accent: '#5a2a8a', belly: '#b8b0a0' }, hp: 200, speed: 64, dmg: 16, xp: 6, scale: 2, from: 12, to: 16, weight: 5 },
];

export interface BossType {
  minute: number;
  name: string;
  arch: Arch;
  palette: Palette;
  hp: number;
  speed: number;
  dmg: number;
  scale: number;
  final?: boolean;
}

export const BOSSES: BossType[] = [
  { minute: 3, name: 'Kuwagamon', arch: 'insect', palette: { base: '#d82a2a', accent: '#c0c8d0', belly: '#ffa08a' }, hp: 900, speed: 48, dmg: 18, scale: 4 },
  { minute: 6, name: 'Etemon', arch: 'golem', palette: { base: '#a8783a', accent: '#2a2a2a', belly: '#e8c890' }, hp: 3200, speed: 50, dmg: 22, scale: 4.5 },
  { minute: 9, name: 'MegaSeadramon', arch: 'dragon', palette: { base: '#2a5ad8', accent: '#ffd23f', belly: '#a8c0ff' }, hp: 8000, speed: 46, dmg: 28, scale: 5 },
  { minute: 12, name: 'Piedmon', arch: 'angel', palette: { base: '#e8e8f0', accent: '#d82a3a', belly: '#3a3a6a' }, hp: 16000, speed: 58, dmg: 32, scale: 5 },
  { minute: 15, name: 'Apocalymon', arch: 'star', palette: { base: '#1a0a2a', accent: '#ff2a5a', belly: '#6a3a8a' }, hp: 45000, speed: 55, dmg: 40, scale: 6, final: true },
];

export const RUN_LENGTH = 15 * 60; // segundos

export type Difficulty = 'normal' | 'dificil' | 'pesadilla';
export const DIFFICULTY_INFO: Record<Difficulty, { name: string; hp: number; dmg: number; spawn: number; coins: number }> = {
  normal: { name: 'Normal', hp: 1, dmg: 1, spawn: 1, coins: 1 },
  dificil: { name: 'Difícil', hp: 1.8, dmg: 1.4, spawn: 1.3, coins: 1.6 },
  pesadilla: { name: 'Pesadilla', hp: 3, dmg: 2, spawn: 1.6, coins: 2.5 },
};
