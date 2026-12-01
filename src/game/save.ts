import { useSyncExternalStore } from 'react';
import { LINE_BY_ID, type Difficulty } from './data';

export interface Settings {
  music: number;
  sfx: number;
  muted: boolean;
  damageNumbers: boolean;
  shake: boolean;
  joystick: boolean;
}

export interface SaveData {
  version: 1;
  coins: number;
  owned: Record<string, { count: number; shiny: boolean }>;
  partner: string | null;
  partnerShiny: boolean;
  upgrades: Record<string, number>;
  settings: Settings;
  stats: {
    runs: number;
    bestTime: number;
    bestLevel: number;
    totalKills: number;
    wins: Partial<Record<Difficulty, boolean>>;
  };
  pity: number;
  eggsOpened: number;
  /** Mejor etapa alcanzada por especie (para la Bitdex). */
  bestStage: Record<string, number>;
  /** Formas vistas (incluidas las alternativas), por nombre. */
  seen: Record<string, boolean>;
}

const KEY = 'digisurvivor-save';

function defaults(): SaveData {
  return {
    version: 1,
    coins: 1000,
    owned: {},
    partner: null,
    partnerShiny: false,
    upgrades: {},
    settings: { music: 0.5, sfx: 0.7, muted: false, damageNumbers: true, shake: true, joystick: true },
    stats: { runs: 0, bestTime: 0, bestLevel: 0, totalKills: 0, wins: {} },
    pity: 0,
    eggsOpened: 0,
    bestStage: {},
    seen: {},
  };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const d = JSON.parse(raw) as Partial<SaveData>;
    const def = defaults();
    // Descartar especies que ya no existen (versiones anteriores).
    const owned = Object.fromEntries(Object.entries(d.owned ?? {}).filter(([id]) => LINE_BY_ID[id]));
    const partner = d.partner && LINE_BY_ID[d.partner] ? d.partner : null;
    return {
      ...def,
      ...d,
      settings: { ...def.settings, ...(d.settings ?? {}) },
      stats: { ...def.stats, ...(d.stats ?? {}) },
      owned,
      partner,
    } as SaveData;
  } catch {
    return defaults();
  }
}

let data: SaveData = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* almacenamiento no disponible: el juego sigue funcionando en memoria */
  }
}

export function getSave(): SaveData {
  return data;
}

export function updateSave(fn: (d: SaveData) => void) {
  const copy: SaveData = structuredClone(data);
  fn(copy);
  data = copy;
  persist();
  listeners.forEach((l) => l());
}

export function resetSave() {
  data = defaults();
  persist();
  listeners.forEach((l) => l());
}

export function useSave(): SaveData {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => data,
  );
}
