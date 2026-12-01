// ─────────────────────────────────────────────────────────────
//  Generador de sprites pixel-art procedurales.
//  Cada arquetipo es una media-máscara (8×16) que se refleja.
//  Leyenda:
//   .  vacío            o  quizá cuerpo (aleatorio)
//   B  cuerpo           D  cuerpo oscuro
//   A  acento           a  quizá acento (si no, cuerpo)
//   L  barriga clara    W  blanco
//   E  ojo (blanco)     P  pupila
// ─────────────────────────────────────────────────────────────
import { formAt, type Arch, type Line, type Palette, type Path } from './data';
import { getCustomSprite } from './customSprites';

const MASKS: Record<Arch, string[]> = {
  blob: [
    '........', '........', '........', '......Ao', '.....oBB', '....BBBB', '...BBBBB', '..oBBEPB',
    '..BBBEEB', '..BBBBBB', '..BBBLLL', '..oBBLLL', '...BBBLL', '...oBBBB', '....BB.B', '........',
  ],
  dino: [
    '........', '....oBBB', '...BBBBB', '...BEPBB', '...BEEBB', '...BBBBB', '....BWBW', '.....BBB',
    '...ooBLL', '..BB.BLL', '..A..BLL', '.....BLL', '....BBBB', '....BBoB', '...BBB..', '...DD...',
  ],
  beast: [
    '..A.....', '..BA....', '..BBB...', '..BBBBBB', '..BBBBBB', '..BEPBBB', '..BEEBBB', '...BBBBW',
    '....BBBD', '...oBBBB', '..BBBLLL', '..BBBLLL', '..BB.BLL', '..BB.BBB', '..DD.BB.', '........',
  ],
  bird: [
    '........', '.....oBB', '....BBBB', '....BEPB', '....BEEB', '.....BBA', 'oo...BBB', 'BBo.BBLL',
    'BBBBBBLL', '.BBBBBLL', '..BBBBLL', '....BBLL', '.....BBB', '.....AA.', '........', '........',
  ],
  fish: [
    '........', '........', '....oBBB', '...BBBBB', '..BBEPBB', '..BBEEBB', 'A.BBBBBB', 'AABBBWWW',
    '.ABBBBBB', '..BBLLLL', '...BBLLL', '....BBLL', '.....BBB', '.....AAA', '......AA', '........',
  ],
  plant: [
    '......A.', '....AA.A', '...AAAAA', '....BBBB', '...BBBBB', '..BBEPBB', '..BBEEBB', '..oBBBBB',
    '...BBWBW', '..A.BBBB', '.AA.BLLL', '..A.BLLL', '....BBBB', '....BBoB', '...DDD..', '........',
  ],
  golem: [
    '........', '...BBBBB', '..BBBBBB', '..BEPBBB', '..BEEBBB', '..BBBBBB', 'BBDBBBBB', 'BBBBAAAA',
    'BB.BAAAB', 'BB.BBBBB', 'DD.BBBBB', '...BBBBB', '...BBB..', '..BBBB..', '..DDDD..', '........',
  ],
  insect: [
    '..A.....', '...A....', '....BBBB', '...BBBBB', '...EPBBB', '...EEBBB', '..oBBBWB', 'a.ooBBBB',
    '.a.BAAAA', '..aBAAAA', '..aBBAAA', '.a.BBBBB', 'a..oBBBB', '....BBB.', '....D.D.', '........',
  ],
  knight: [
    '....AA..', '...ABBBB', '...BBBBB', '...BEPBB', '...BBBBB', '....BBBB', 'AA.BBBBB', 'ABBBAAAA',
    'AB.BBAAA', 'AB.BBBBB', '...BBLLL', '...BBBBB', '...BBB..', '...BBB..', '..DDDD..', '........',
  ],
  dragon: [
    '........', 'A...oBBB', 'BA..BBBB', 'BBA.BEPB', 'BBBABEEB', 'BBBBBBBW', '.BBBBBBB', '..BBBLLL',
    '...BBLLL', '...BBLLL', '..ABBLLL', '..A.BBBB', '....BBBB', '...BBB.B', '...DD...', '........',
  ],
  angel: [
    '....AAAA', '........', '....BBBB', '...BBEPB', '...BBEEB', '....BBBB', 'A...BBBB', 'AA.BBLLL',
    'AAABBLLL', 'AAABBLLL', '.AA.BLLL', '..A.BLLL', '....BBBB', '....BBBB', '.....D..', '........',
  ],
  star: [
    '........', '.......A', '......AA', '.....BBB', 'A...BBBB', 'AAoBBBBB', '.AABBEPB', '..BBBEEB',
    '..BBBBBB', '.AABBLLL', 'AA.BBLLL', 'A...BBBB', '....BBBB', '...AA...', '........', '........',
  ],
};

// ───────────── utilidades de color ─────────────
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function shade(hex: string, amt: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
  return rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue2rgb(p, q, h + 1 / 3) * 255, hue2rgb(p, q, h) * 255, hue2rgb(p, q, h - 1 / 3) * 255];
}
export function hueShift(hex: string, deg: number): string {
  const [h, s, l] = rgbToHsl(...hexToRgb(hex));
  const [r, g, b] = hslToRgb((h + deg / 360 + 1) % 1, Math.min(1, s * 1.1), l);
  return rgbToHex(r, g, b);
}

export function shinyPalette(p: Palette): Palette {
  return { base: hueShift(p.base, 150), accent: hueShift(p.accent, 120), belly: hueShift(p.belly, 150) };
}

// ───────────── RNG con semilla ─────────────
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────── generador ─────────────
type Cell = 0 | 'body' | 'dark' | 'accent' | 'belly' | 'white' | 'eye' | 'pupil';
const OUTLINE = '#160f24';

const cache = new Map<string, HTMLCanvasElement>();

/** Devuelve un canvas de 18×18 con el sprite (1 px = 1 píxel lógico). */
export function getSprite(key: string, arch: Arch, palette: Palette, stage = 0): HTMLCanvasElement {
  const ck = `${key}|${arch}|${palette.base}|${palette.accent}|${stage}`;
  const hit = cache.get(ck);
  if (hit) return hit;

  const rnd = mulberry32(hashString(key + arch));
  const mask = MASKS[arch];
  const W = 16, H = 16;
  const grid: Cell[][] = [];
  for (let y = 0; y < H; y++) {
    const row: Cell[] = new Array(W).fill(0);
    for (let x = 0; x < 8; x++) {
      const ch = mask[y][x];
      let c: Cell = 0;
      switch (ch) {
        case 'o': c = rnd() < 0.55 ? 'body' : 0; break;
        case 'B': c = 'body'; break;
        case 'D': c = 'dark'; break;
        case 'A': c = 'accent'; break;
        case 'a': c = rnd() < 0.5 ? 'accent' : 'body'; break;
        case 'L': c = 'belly'; break;
        case 'W': c = 'white'; break;
        case 'E': c = 'eye'; break;
        case 'P': c = 'pupil'; break;
      }
      row[x] = c;
      row[W - 1 - x] = c;
    }
    grid.push(row);
  }
  // Las etapas avanzadas añaden cuernos/picos de acento en la cabeza.
  if (stage >= 2) {
    for (let y = 1; y < H; y++) {
      for (let x = 0; x < 8; x++) {
        if (grid[y][x] === 'body' && grid[y - 1][x] === 0 && y < 6 && rnd() < 0.35) {
          grid[y - 1][x] = 'accent';
          grid[y - 1][W - 1 - x] = 'accent';
        }
      }
    }
  }

  const base = palette.base;
  const light = shade(base, 0.3);
  const dark = shade(base, -0.3);
  const accent = palette.accent;
  const accentDark = shade(accent, -0.25);

  const P = 1; // padding para el contorno
  const cv = document.createElement('canvas');
  cv.width = W + P * 2;
  cv.height = H + P * 2;
  const ctx = cv.getContext('2d')!;
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && grid[y][x] !== 0;

  // contorno
  ctx.fillStyle = OUTLINE;
  for (let y = -1; y <= H; y++) {
    for (let x = -1; x <= W; x++) {
      if (filled(x, y)) continue;
      if (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1)) {
        ctx.fillRect(x + P, y + P, 1, 1);
      }
    }
  }
  // relleno con sombreado
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = grid[y][x];
      if (!c) continue;
      let col = base;
      const topEmpty = !filled(x, y - 1);
      const botEmpty = !filled(x, y + 1);
      switch (c) {
        case 'body': col = topEmpty ? light : botEmpty ? dark : base; break;
        case 'dark': col = dark; break;
        case 'accent': col = botEmpty ? accentDark : accent; break;
        case 'belly': col = botEmpty ? shade(palette.belly, -0.15) : palette.belly; break;
        case 'white': col = '#ffffff'; break;
        case 'eye': col = '#ffffff'; break;
        case 'pupil': col = '#10101a'; break;
      }
      ctx.fillStyle = col;
      ctx.fillRect(x + P, y + P, 1, 1);
    }
  }
  cache.set(ck, cv);
  return cv;
}

/** Sprite blanco (silueta) para destellos de golpe o criaturas bloqueadas. */
const silCache = new Map<HTMLCanvasElement, HTMLCanvasElement>();
export function getSilhouette(src: HTMLCanvasElement, color = '#ffffff'): HTMLCanvasElement {
  const k = silCache.get(src);
  if (k) return k;
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const ctx = cv.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, cv.width, cv.height);
  silCache.set(src, cv);
  return cv;
}

const urlCache = new Map<string, string>();
const ids = new WeakMap<HTMLCanvasElement, number>();
let nextId = 1;
/** Data URL escalada para usar en <img> dentro de la interfaz. */
export function spriteDataUrl(cv: HTMLCanvasElement, scale = 4, silhouette = false): string {
  let id = ids.get(cv);
  if (!id) {
    id = nextId++;
    ids.set(cv, id);
  }
  const key = `${silhouette}|${scale}|${id}`;
  const hit = urlCache.get(key);
  if (hit) return hit;
  const out = document.createElement('canvas');
  out.width = cv.width * scale;
  out.height = cv.height * scale;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(silhouette ? getSilhouette(cv, '#0c1430') : cv, 0, 0, out.width, out.height);
  const url = out.toDataURL();
  urlCache.set(key, url);
  return url;
}

// ───────────── atajos para criaturas ─────────────

/** Sprite de un Digimon en una etapa (0 = Novato … 3 = Mega) y camino evolutivo.
 *  Si el jugador ha dibujado o añadido un sprite propio, se usa ese. */
export function lineSprite(line: Line, stage: number, shiny = false, path: Path = 'main'): HTMLCanvasElement {
  const form = formAt(line, stage, path);
  const custom = getCustomSprite(form.name, shiny);
  if (custom) return custom;
  const p = shiny ? shinyPalette(form.palette) : form.palette;
  const alt = path === 'alt' && line.alt && stage >= line.alt.from;
  return getSprite(`${line.id}-${alt ? 'alt' : ''}${stage}`, form.arch, p, stage);
}

/** Sprite de un enemigo o jefe por nombre (personalizado si existe). */
export function namedSprite(name: string, arch: Arch, palette: Palette, stage: number): HTMLCanvasElement {
  return getCustomSprite(name) ?? getSprite('enemy-' + name, arch, palette, stage);
}
