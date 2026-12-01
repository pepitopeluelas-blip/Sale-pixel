// ─────────────────────────────────────────────────────────────
//  Datos del juego: especies (líneas evolutivas), ataques,
//  chips pasivos, mejoras permanentes y enemigos.
//  Todas las criaturas son originales; las mecánicas se inspiran
//  en los monstruos digitales (huevos, etapas, atributos).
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

export const STAGES = ['Novato', 'Campeón', 'Supremo', 'Mega'] as const;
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
}

export interface Line {
  id: string;
  element: Element;
  attribute: Attribute;
  rarity: Rarity;
  palette: Palette;
  forms: [Form, Form, Form, Form];
  signature: WeaponId;
  ultimate: string;
  /** Modificadores de estadísticas base (1 = normal). */
  stats: { hp: number; speed: number; might: number };
}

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
  cosmos: { name: 'Cosmos', color: '#ff8af5' },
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
    id: 'chispin', element: 'fuego', attribute: 'vacuna', rarity: 'comun',
    palette: { base: '#e8572a', accent: '#ffd23f', belly: '#ffcf8a' },
    forms: [
      { name: 'Chispín', arch: 'blob', desc: 'Una brasa con patas que nunca deja de saltar.' },
      { name: 'Flamurón', arch: 'dino', desc: 'Pequeño saurio que escupe bolas de fuego.' },
      { name: 'Pirodrako', arch: 'dragon', desc: 'Dragón alado cuyas escamas arden a mil grados.' },
      { name: 'Solgrevius', arch: 'knight', desc: 'Caballero solar envuelto en una armadura de magma.' },
    ],
    signature: 'fireball', ultimate: 'Nova Solar',
    stats: { hp: 1, speed: 1, might: 1.05 },
  },
  {
    id: 'burbi', element: 'agua', attribute: 'datos', rarity: 'comun',
    palette: { base: '#3a8fe0', accent: '#9ef0ff', belly: '#cfe9ff' },
    forms: [
      { name: 'Burbi', arch: 'blob', desc: 'Gotita curiosa que flota entre los archivos.' },
      { name: 'Marejón', arch: 'fish', desc: 'Pez de combate que dispara burbujas a presión.' },
      { name: 'Abisaurio', arch: 'dino', desc: 'Reptil de las fosas de datos más profundas.' },
      { name: 'Leviatrix', arch: 'dragon', desc: 'Serpiente marina que gobierna las mareas digitales.' },
    ],
    signature: 'bubble', ultimate: 'Maremoto Abisal',
    stats: { hp: 1.1, speed: 1, might: 1 },
  },
  {
    id: 'brotito', element: 'planta', attribute: 'datos', rarity: 'comun',
    palette: { base: '#4fbf4a', accent: '#ff6fae', belly: '#d8f5a2' },
    forms: [
      { name: 'Brotito', arch: 'plant', desc: 'Un brote que se alimenta de luz de pantalla.' },
      { name: 'Espinox', arch: 'beast', desc: 'Bestia cubierta de lianas espinosas.' },
      { name: 'Silvatauro', arch: 'golem', desc: 'Toro de madera milenaria.' },
      { name: 'Gaiadón', arch: 'plant', desc: 'Guardián del bosque binario primigenio.' },
    ],
    signature: 'whip', ultimate: 'Jardín Eterno',
    stats: { hp: 1.15, speed: 0.95, might: 1 },
  },
  {
    id: 'voltix', element: 'rayo', attribute: 'virus', rarity: 'pococomun',
    palette: { base: '#f2c230', accent: '#3a3a6a', belly: '#fff3b0' },
    forms: [
      { name: 'Voltix', arch: 'blob', desc: 'Pelusa estática que da calambres al tocarla.' },
      { name: 'Tronakan', arch: 'beast', desc: 'Felino veloz con cola de pararrayos.' },
      { name: 'Fulgorex', arch: 'beast', desc: 'Bestia tormenta que corre más que la luz.' },
      { name: 'Zeustrón', arch: 'knight', desc: 'Señor de las descargas del servidor central.' },
    ],
    signature: 'chain', ultimate: 'Juicio Trueno',
    stats: { hp: 0.95, speed: 1.1, might: 1.05 },
  },
  {
    id: 'pedrusco', element: 'tierra', attribute: 'virus', rarity: 'pococomun',
    palette: { base: '#a0703a', accent: '#7aa84a', belly: '#d9b48a' },
    forms: [
      { name: 'Pedrusco', arch: 'blob', desc: 'Piedrecita testaruda con mucho aguante.' },
      { name: 'Golemorro', arch: 'golem', desc: 'Gólem de barro que golpea el suelo.' },
      { name: 'Terremox', arch: 'golem', desc: 'Coloso de roca que provoca seísmos.' },
      { name: 'Titanegro', arch: 'knight', desc: 'Titán de obsidiana, muro imbatible.' },
    ],
    signature: 'quake', ultimate: 'Cataclismo',
    stats: { hp: 1.35, speed: 0.88, might: 1 },
  },
  {
    id: 'larvix', element: 'insecto', attribute: 'virus', rarity: 'pococomun',
    palette: { base: '#c84a3a', accent: '#2a2a3a', belly: '#f0a070' },
    forms: [
      { name: 'Larvix', arch: 'blob', desc: 'Larva glotona que roe cables.' },
      { name: 'Mandibox', arch: 'insect', desc: 'Escarabajo de mandíbulas afiladas.' },
      { name: 'Escaratón', arch: 'insect', desc: 'Insecto blindado de aguijón venenoso.' },
      { name: 'Quitinarca', arch: 'knight', desc: 'Monarca de la colmena de código.' },
    ],
    signature: 'stinger', ultimate: 'Enjambre Final',
    stats: { hp: 1, speed: 1.05, might: 1 },
  },
  {
    id: 'copito', element: 'hielo', attribute: 'vacuna', rarity: 'rara',
    palette: { base: '#8fd6f0', accent: '#ffffff', belly: '#e8faff' },
    forms: [
      { name: 'Copito', arch: 'blob', desc: 'Bolita de nieve que nunca se derrite.' },
      { name: 'Glaciolobo', arch: 'beast', desc: 'Lobo de escarcha de aullido helador.' },
      { name: 'Criomante', arch: 'angel', desc: 'Hechicero que congela el tiempo de proceso.' },
      { name: 'Boreáltico', arch: 'dragon', desc: 'Dragón de aurora boreal.' },
    ],
    signature: 'frost', ultimate: 'Cero Absoluto',
    stats: { hp: 1.05, speed: 1, might: 1.1 },
  },
  {
    id: 'plumi', element: 'viento', attribute: 'vacuna', rarity: 'rara',
    palette: { base: '#5ad6a0', accent: '#ffffff', belly: '#d0ffe8' },
    forms: [
      { name: 'Plumi', arch: 'bird', desc: 'Pajarito que aprende a volar en la red.' },
      { name: 'Céfirax', arch: 'bird', desc: 'Halcón que corta el aire como un cúter.' },
      { name: 'Tornadón', arch: 'beast', desc: 'Grifo envuelto en ráfagas.' },
      { name: 'Huracaelus', arch: 'angel', desc: 'Señor de los vientos del firmamento digital.' },
    ],
    signature: 'tornado', ultimate: 'Ojo del Huracán',
    stats: { hp: 0.9, speed: 1.18, might: 1.05 },
  },
  {
    id: 'tuerki', element: 'metal', attribute: 'datos', rarity: 'rara',
    palette: { base: '#9aa6b4', accent: '#ff6a3a', belly: '#dde4ea' },
    forms: [
      { name: 'Tuerki', arch: 'blob', desc: 'Robotito hecho de piezas sueltas.' },
      { name: 'Engranox', arch: 'golem', desc: 'Máquina de guerra con sierras giratorias.' },
      { name: 'Cromatitán', arch: 'knight', desc: 'Androide de cromo pulido.' },
      { name: 'Omnimecha', arch: 'golem', desc: 'Fortaleza andante de aleación definitiva.' },
    ],
    signature: 'saw', ultimate: 'Cañón Omega',
    stats: { hp: 1.2, speed: 0.95, might: 1.05 },
  },
  {
    id: 'lumi', element: 'luz', attribute: 'vacuna', rarity: 'epica',
    palette: { base: '#f5e6b8', accent: '#ffd700', belly: '#ffffff' },
    forms: [
      { name: 'Lumi', arch: 'star', desc: 'Chispa de luz nacida de un píxel puro.' },
      { name: 'Halonix', arch: 'bird', desc: 'Ave sagrada de plumas brillantes.' },
      { name: 'Seraphion', arch: 'angel', desc: 'Ángel guardián de seis alas.' },
      { name: 'Arcangelux', arch: 'angel', desc: 'Juez celestial del mundo digital.' },
    ],
    signature: 'orbs', ultimate: 'Juicio Celestial',
    stats: { hp: 1.1, speed: 1.05, might: 1.12 },
  },
  {
    id: 'sombrin', element: 'oscuridad', attribute: 'virus', rarity: 'epica',
    palette: { base: '#5b3a8c', accent: '#ff3a6a', belly: '#9a7ac0' },
    forms: [
      { name: 'Sombrín', arch: 'blob', desc: 'Sombra traviesa que se esconde en los bugs.' },
      { name: 'Umbralobo', arch: 'beast', desc: 'Lobo de la noche eterna.' },
      { name: 'Nocturnox', arch: 'dragon', desc: 'Dragón que devora la luz.' },
      { name: 'Abismaldor', arch: 'knight', desc: 'Señor oscuro del abismo de datos.' },
    ],
    signature: 'aura', ultimate: 'Eclipse Abismal',
    stats: { hp: 1.1, speed: 1.05, might: 1.12 },
  },
  {
    id: 'dracobit', element: 'dragon', attribute: 'virus', rarity: 'legendaria',
    palette: { base: '#b8283a', accent: '#f5c542', belly: '#f09a6a' },
    forms: [
      { name: 'Dracobit', arch: 'dino', desc: 'Cría de dragón con un rugido enorme.' },
      { name: 'Wyvernex', arch: 'dragon', desc: 'Guiverno de alas carmesí.' },
      { name: 'Dracoloso', arch: 'dragon', desc: 'Dragón colosal de escamas doradas.' },
      { name: 'Omegadrako', arch: 'dragon', desc: 'El dragón definitivo. Su aliento borra servidores.' },
    ],
    signature: 'breath', ultimate: 'Fin de los Datos',
    stats: { hp: 1.25, speed: 1.05, might: 1.2 },
  },
  {
    id: 'astrobit', element: 'cosmos', attribute: 'datos', rarity: 'legendaria',
    palette: { base: '#3a3a8a', accent: '#ff7af5', belly: '#7ad0ff' },
    forms: [
      { name: 'Astrobit', arch: 'star', desc: 'Polvo de estrellas con conciencia propia.' },
      { name: 'Nebulón', arch: 'star', desc: 'Nebulosa viviente.' },
      { name: 'Galaxor', arch: 'angel', desc: 'Guardián de las galaxias de memoria.' },
      { name: 'Cosmarca', arch: 'star', desc: 'Monarca del cosmos. Crea y destruye mundos.' },
    ],
    signature: 'meteor', ultimate: 'Big Bang',
    stats: { hp: 1.15, speed: 1.1, might: 1.2 },
  },
];

export const LINE_BY_ID: Record<string, Line> = Object.fromEntries(LINES.map((l) => [l.id, l]));
export const STARTERS = ['chispin', 'burbi', 'brotito'];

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
  { id: 'bitbug', name: 'Bitbicho', arch: 'blob', palette: { base: '#8a4ad8', accent: '#ff5af0', belly: '#c09aff' }, hp: 6, speed: 42, dmg: 5, xp: 1, scale: 1.6, from: 0, to: 6, weight: 10 },
  { id: 'glitch', name: 'Glitchi', arch: 'insect', palette: { base: '#3ad86a', accent: '#1a3a2a', belly: '#a8ffb8' }, hp: 10, speed: 58, dmg: 6, xp: 1, scale: 1.6, from: 1, to: 8, weight: 8 },
  { id: 'pixbat', name: 'Murcipíxel', arch: 'bird', palette: { base: '#4a3a6a', accent: '#ff4a4a', belly: '#8a7aaa' }, hp: 8, speed: 82, dmg: 5, xp: 1, scale: 1.5, from: 2, to: 10, weight: 7 },
  { id: 'datacrab', name: 'Cangrejo Corrupto', arch: 'fish', palette: { base: '#d8463a', accent: '#ffd23f', belly: '#ffa08a' }, hp: 30, speed: 40, dmg: 9, xp: 2, scale: 1.8, from: 3, to: 12, weight: 6 },
  { id: 'trojan', name: 'Troyanito', arch: 'beast', palette: { base: '#6a7080', accent: '#ff3a3a', belly: '#a8b0c0' }, hp: 45, speed: 56, dmg: 10, xp: 2, scale: 1.8, from: 5, to: 14, weight: 6 },
  { id: 'malwolf', name: 'Malobo', arch: 'beast', palette: { base: '#7a1a2a', accent: '#ffcc3a', belly: '#c05a6a' }, hp: 70, speed: 70, dmg: 12, xp: 3, scale: 1.9, from: 7, to: 15, weight: 6 },
  { id: 'firewyrm', name: 'Gusano Ígneo', arch: 'dragon', palette: { base: '#d8601a', accent: '#3a1a1a', belly: '#ffc08a' }, hp: 120, speed: 50, dmg: 14, xp: 4, scale: 2, from: 9, to: 16, weight: 5 },
  { id: 'golemvirus', name: 'Gólem Vírico', arch: 'golem', palette: { base: '#3a4a3a', accent: '#a8ff3a', belly: '#6a8a6a' }, hp: 260, speed: 34, dmg: 18, xp: 6, scale: 2.2, from: 10, to: 16, weight: 4 },
  { id: 'shadowknight', name: 'Caballero Nulo', arch: 'knight', palette: { base: '#2a2a3a', accent: '#ff3a8a', belly: '#5a5a7a' }, hp: 200, speed: 64, dmg: 16, xp: 6, scale: 2, from: 12, to: 16, weight: 5 },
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
  { minute: 3, name: 'Megabicho', arch: 'insect', palette: { base: '#6a2ad8', accent: '#ffd23f', belly: '#b08aff' }, hp: 900, speed: 48, dmg: 18, scale: 4 },
  { minute: 6, name: 'Hidra de Spam', arch: 'dragon', palette: { base: '#1a8a6a', accent: '#ff3a3a', belly: '#8affc8' }, hp: 3200, speed: 50, dmg: 22, scale: 4.5 },
  { minute: 9, name: 'Gólem Ransom', arch: 'golem', palette: { base: '#4a4a5a', accent: '#ff9a1a', belly: '#9a9aaa' }, hp: 8000, speed: 42, dmg: 28, scale: 5 },
  { minute: 12, name: 'Ángel Caído .exe', arch: 'angel', palette: { base: '#3a1a4a', accent: '#ff3a6a', belly: '#8a5aaa' }, hp: 16000, speed: 58, dmg: 32, scale: 5 },
  { minute: 15, name: 'Reina Corrupta', arch: 'knight', palette: { base: '#1a0a2a', accent: '#ff2a5a', belly: '#6a3a8a' }, hp: 45000, speed: 55, dmg: 40, scale: 6, final: true },
];

export const RUN_LENGTH = 15 * 60; // segundos

export type Difficulty = 'normal' | 'dificil' | 'pesadilla';
export const DIFFICULTY_INFO: Record<Difficulty, { name: string; hp: number; dmg: number; spawn: number; coins: number }> = {
  normal: { name: 'Normal', hp: 1, dmg: 1, spawn: 1, coins: 1 },
  dificil: { name: 'Difícil', hp: 1.8, dmg: 1.4, spawn: 1.3, coins: 1.6 },
  pesadilla: { name: 'Pesadilla', hp: 3, dmg: 2, spawn: 1.6, coins: 2.5 },
};
