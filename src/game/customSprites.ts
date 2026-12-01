// ─────────────────────────────────────────────────────────────
//  Sprites personalizados del jugador.
//  - Los dibujados en el editor se guardan en localStorage.
//  - Los PNG listados en public/sprites/sprites.json se cargan al iniciar.
//  Si un Digimon tiene sprite personalizado, sustituye al generado.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react';
import { hueShift } from './sprites';

const KEY = 'digisurvivor-sprites';
export const EDITOR_SIZE = 32;

const fromEditor = new Map<string, HTMLCanvasElement>();
const fromFiles = new Map<string, HTMLCanvasElement>();
const shinyCache = new Map<HTMLCanvasElement, HTMLCanvasElement>();
let version = 0;
const listeners = new Set<() => void>();

function bump() {
  version++;
  listeners.forEach((l) => l());
}

export function slug(name: string) {
  return name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
}

function loadImage(src: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      cv.getContext('2d')!.drawImage(img, 0, 0);
      resolve(cv);
    };
    img.onerror = reject;
    img.src = src;
  });
}

function readStore(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function writeStore(d: Record<string, string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    alert('No se pudo guardar el sprite: el almacenamiento del navegador está lleno o bloqueado.');
  }
}

/** Carga los sprites guardados y los del directorio public/sprites. */
export async function initCustomSprites() {
  const stored = readStore();
  await Promise.all(
    Object.entries(stored).map(async ([k, url]) => {
      try {
        fromEditor.set(k, await loadImage(url));
      } catch { /* sprite dañado: se ignora */ }
    }),
  );
  bump();
  try {
    const base = import.meta.env.BASE_URL;
    const res = await fetch(`${base}sprites/sprites.json`, { cache: 'no-cache' });
    if (res.ok) {
      const manifest = (await res.json()) as Record<string, string>;
      await Promise.all(
        Object.entries(manifest).map(async ([name, file]) => {
          if (name.startsWith('_')) return;
          try {
            fromFiles.set(slug(name), await loadImage(`${base}sprites/${file}`));
          } catch {
            console.warn(`Sprite no encontrado: sprites/${file}`);
          }
        }),
      );
      bump();
    }
  } catch { /* sin manifiesto: no pasa nada */ }
}

/** Sprite personalizado para un nombre (o null). */
export function getCustomSprite(name: string, shiny = false): HTMLCanvasElement | null {
  const k = slug(name);
  const cv = fromEditor.get(k) ?? fromFiles.get(k) ?? null;
  if (!cv || !shiny) return cv;
  let s = shinyCache.get(cv);
  if (!s) {
    s = document.createElement('canvas');
    s.width = cv.width;
    s.height = cv.height;
    const ctx = s.getContext('2d')!;
    ctx.drawImage(cv, 0, 0);
    const data = ctx.getImageData(0, 0, s.width, s.height);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
      if (max < 60 || max - min < 20) continue; // contorno, blancos y grises se mantienen
      const hex = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      const out = hueShift(hex, 150);
      d[i] = parseInt(out.slice(1, 3), 16);
      d[i + 1] = parseInt(out.slice(3, 5), 16);
      d[i + 2] = parseInt(out.slice(5, 7), 16);
    }
    ctx.putImageData(data, 0, 0);
    shinyCache.set(cv, s);
  }
  return s;
}

export function hasEditorSprite(name: string) {
  return fromEditor.has(slug(name));
}

export function saveCustomSprite(name: string, cv: HTMLCanvasElement) {
  const copy = document.createElement('canvas');
  copy.width = cv.width;
  copy.height = cv.height;
  copy.getContext('2d')!.drawImage(cv, 0, 0);
  fromEditor.set(slug(name), copy);
  const d = readStore();
  d[slug(name)] = copy.toDataURL('image/png');
  writeStore(d);
  bump();
}

export function deleteCustomSprite(name: string) {
  fromEditor.delete(slug(name));
  const d = readStore();
  delete d[slug(name)];
  writeStore(d);
  bump();
}

/** Versión que cambia cada vez que se añade o borra un sprite (para refrescar la interfaz). */
export function useSpriteVersion() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
  );
}
