// ─────────────────────────────────────────────────────────────
//  Motor del juego (canvas 2D). Bucle, entidades, ataques,
//  enemigos, evolución y comunicación con la interfaz React.
// ─────────────────────────────────────────────────────────────
import {
  ATTRIBUTE_INFO, BOSSES, DIFFICULTY_INFO, ELEMENT_INFO, ENEMIES, EVOLVE_LEVELS, LINE_BY_ID,
  MAX_PASSIVES, MAX_WEAPONS, MAX_WEAPON_LEVEL, PASSIVES, STAGES, WEAPONS,
  attributeMultiplier, formAt, ultimateName,
  type Attribute, type Difficulty, type EnemyType, type Line, type PassiveId, type Path, type WeaponId,
} from './data';
import { getSilhouette, hashString, lineSprite, mulberry32, namedSprite, shade } from './sprites';
import { audio } from './audio';
import { getSave } from './save';

// ───────────────────────── Tipos públicos ─────────────────────────

export interface RunConfig {
  lineId: string;
  shiny: boolean;
  difficulty: Difficulty;
}

export interface HudState {
  hp: number;
  maxHp: number;
  xp: number;
  xpNeed: number;
  level: number;
  time: number;
  kills: number;
  coins: number;
  stage: number;
  path: Path;
  formName: string;
  weapons: { id: WeaponId; level: number }[];
  passives: { id: PassiveId; level: number }[];
  ultUnlocked: boolean;
  ultReady: number; // 0..1
  boss: { name: string; hp: number; max: number } | null;
}

export interface LevelOption {
  kind: 'weapon' | 'passive' | 'heal' | 'coins';
  id?: string;
  level: number;
  name: string;
  icon: string;
  desc: string;
  isNew: boolean;
}

export interface RunResult {
  time: number;
  level: number;
  kills: number;
  coins: number;
  stage: number;
  path: Path;
  /** Formas alcanzadas en la partida (para desbloquearlas en el Digivice). */
  forms: string[];
  won: boolean;
  lineId: string;
  difficulty: Difficulty;
}

export interface GameCallbacks {
  onHud(h: HudState): void;
  onLevelUp(opts: LevelOption[], rerolls: number): void;
  onEvolve(info: { from: string; to: string; stage: string }): void;
  /** Se llama cuando el Digimon puede digievolucionar por dos caminos. */
  onEvoChoice(options: { path: Path; name: string; label: string; desc: string }[]): void;
  onEnd(r: RunResult): void;
  onToast(msg: string, color?: string): void;
}

// ───────────────────────── Tipos internos ─────────────────────────

interface Enemy {
  id: number;
  x: number; y: number;
  kx: number; ky: number;
  hp: number; maxHp: number;
  speed: number; dmg: number;
  r: number; xp: number;
  sprite: HTMLCanvasElement;
  size: number;
  attr: Attribute;
  kind: 'normal' | 'elite' | 'boss';
  flash: number;
  slowT: number;
  dead: boolean;
  name: string;
  final?: boolean;
  dashT: number; dashCd: number; dx: number; dy: number;
  summonCd: number;
  anim: number;
}

interface Proj {
  x: number; y: number; vx: number; vy: number;
  r: number; dmg: number; pierce: number; life: number;
  kind: string; color: string;
  rehit: number;
  hits: Map<number, number>;
  t: number;
  data: Record<string, number>;
  onHit?: (p: Proj, e: Enemy) => void;
  step?: (p: Proj, dt: number) => void;
  dead?: boolean;
  weapon: WeaponId;
}

interface Gem { x: number; y: number; v: number; pulled: boolean; vx: number; vy: number }
interface Pickup { x: number; y: number; type: 'coin' | 'heal' | 'magnet' | 'chest'; pulled: boolean; big?: boolean }
interface FText { x: number; y: number; text: string; life: number; color: string; size: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; grav?: number }
interface Effect {
  type: 'ring' | 'bolt' | 'slash' | 'explosion' | 'meteor' | 'flash' | 'beam';
  x: number; y: number; life: number; max: number; color: string;
  r?: number; pts?: number[]; dir?: number; w?: number;
}
interface WeaponState { id: WeaponId; level: number; t: number; data: Record<string, number>; hits: Map<number, number> }

interface Stats {
  maxHp: number; might: number; cooldown: number; area: number; speed: number;
  armor: number; magnet: number; luck: number; regen: number; growth: number; amount: number;
}

const L = (arr: number[], level: number) => arr[Math.min(arr.length, level) - 1];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const dist2 = (ax: number, ay: number, bx: number, by: number) => (ax - bx) ** 2 + (ay - by) ** 2;

const GEM_COLORS = ['#5ad1ff', '#7aff9a', '#ffd23f', '#ff7af5'];
const CELL = 64;

// ───────────────────────── Juego ─────────────────────────

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: GameCallbacks;
  private cfg: RunConfig;
  private line: Line;
  private diff = DIFFICULTY_INFO.normal;

  private raf = 0;
  private last = 0;
  private destroyed = false;
  paused = false;
  private levelUpOpen = false;
  private ended = false;

  private dpr = 1;
  private scale = 1;
  private viewW = 640;
  private viewH = 360;

  time = 0;
  private kills = 0;
  private coins = 0;
  private nextId = 1;

  private player = {
    x: 0, y: 0, hp: 100, level: 1, xp: 0, stage: 0,
    fx: 1, fy: 0, moving: false, hurt: 0, iframes: 0, anim: 0, revives: 0, flip: false,
    path: 'main' as Path,
  };
  private pathChosen = false;
  private choosingEvo = false;
  private stats!: Stats;
  private weapons: WeaponState[] = [];
  private passives = new Map<PassiveId, number>();
  private rerolls = 0;

  private enemies: Enemy[] = [];
  private projs: Proj[] = [];
  private gems: Gem[] = [];
  private pickups: Pickup[] = [];
  private texts: FText[] = [];
  private particles: Particle[] = [];
  private effects: Effect[] = [];
  private delayed: { t: number; fn: () => void }[] = [];
  private grid = new Map<number, Enemy[]>();

  private spawnAcc = 0;
  private nextBoss = 0;
  private nextElite = 75;
  private swarmTimes = [120, 300, 480, 660, 840];
  private boss: Enemy | null = null;

  private ultCd = 0;
  private ultMax = 45;
  private pendingLevels = 0;
  private evolveT = 0;
  private evolveFrom: HTMLCanvasElement | null = null;
  private shakeT = 0;
  private shakeMag = 0;
  private hudT = 0;
  private breathT = 0;
  private breathTick = 0;

  private keys = new Set<string>();
  private joy = { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 };
  private groundPattern: CanvasPattern | null = null;
  private decor: { tree: HTMLCanvasElement; rock: HTMLCanvasElement; crystal: HTMLCanvasElement; flower: HTMLCanvasElement } | null = null;
  private settings = getSave().settings;
  private meta: Record<string, number>;

  constructor(canvas: HTMLCanvasElement, cfg: RunConfig, cb: GameCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.cb = cb;
    this.cfg = cfg;
    this.line = LINE_BY_ID[cfg.lineId];
    this.diff = DIFFICULTY_INFO[cfg.difficulty];
    this.meta = getSave().upgrades;
    this.player.revives = this.meta.revive ?? 0;
    this.rerolls = this.meta.reroll ?? 0;
    this.recomputeStats();
    this.player.hp = this.stats.maxHp;
    this.addWeapon(this.line.signature);

    this.buildGround();
    this.resize();
    this.bindInput();
    audio.playMusic('battle');
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  // ───────────── ciclo de vida ─────────────

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.resize);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('blur', this.onBlur);
  }

  setPaused(p: boolean) {
    this.paused = p;
    this.keys.clear();
    this.joy.active = false;
    this.settings = getSave().settings;
  }

  resize = () => {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * this.dpr));
    const minSide = Math.min(rect.width, rect.height);
    this.scale = Math.max(0.6, minSide / 380);
    this.viewW = rect.width / this.scale;
    this.viewH = rect.height / this.scale;
  };

  private loop = (now: number) => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.paused && !this.levelUpOpen && !this.ended && !this.choosingEvo) {
      if (this.evolveT > 0) this.updateEvolve(dt);
      else this.update(dt);
    }
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  // ───────────── entrada ─────────────

  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    this.keys.add(k);
    if (k === ' ' || k === 'e') {
      e.preventDefault();
      this.useUltimate();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase());
  private onBlur = () => this.keys.clear();
  private onPointerDown = (e: PointerEvent) => {
    if (!this.settings.joystick && e.pointerType === 'mouse') return;
    this.joy = { active: true, id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  };
  private onPointerMove = (e: PointerEvent) => {
    if (this.joy.active && e.pointerId === this.joy.id) {
      this.joy.x = e.clientX;
      this.joy.y = e.clientY;
    }
  };
  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === this.joy.id) this.joy.active = false;
  };

  private bindInput() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.resize);
    window.addEventListener('blur', this.onBlur);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private inputVector(): [number, number] {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('a') || k.has('arrowleft')) x -= 1;
    if (k.has('d') || k.has('arrowright')) x += 1;
    if (k.has('w') || k.has('arrowup')) y -= 1;
    if (k.has('s') || k.has('arrowdown')) y += 1;
    if (this.joy.active) {
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        const m = Math.min(1, d / 50);
        x += (dx / d) * m;
        y += (dy / d) * m;
      }
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return [x, y];
  }

  // ───────────── estadísticas ─────────────

  private recomputeStats() {
    const m = (k: string) => this.meta[k] ?? 0;
    const p = (k: PassiveId) => this.passives.get(k) ?? 0;
    const st = this.player.stage;
    const ln = this.line.stats;
    const oldMax = this.stats?.maxHp ?? 0;
    this.stats = {
      maxHp: Math.round(100 * ln.hp * (1 + 0.15 * st) + m('health') * 10 + p('vital') * 20),
      might: ln.might * (1 + 0.1 * st) * (1 + 0.05 * m('power')) * (1 + 0.1 * p('might')),
      cooldown: Math.max(0.4, (1 - 0.03 * m('cooldown')) * (1 - 0.08 * p('haste'))),
      area: (1 + 0.1 * p('area')) * (1 + 0.05 * st),
      speed: 105 * ln.speed * (1 + 0.04 * m('speed')) * (1 + 0.08 * p('speed')) * (1 + 0.03 * st),
      armor: m('armor') + p('armor') + (st >= 3 ? 1 : 0),
      magnet: 42 * (1 + 0.15 * m('magnet')) * (1 + 0.3 * p('magnet')),
      luck: 0.05 * m('luck') + 0.1 * p('luck'),
      regen: 0.2 * m('regen') + 0.4 * p('regen'),
      growth: (1 + 0.05 * m('growth')) * (1 + 0.08 * p('growth')),
      amount: p('amount'),
    };
    if (oldMax && this.stats.maxHp > oldMax) this.player.hp += this.stats.maxHp - oldMax;
  }

  private xpNeed(level: number) {
    return Math.floor(5 + level * 4.2 + level * level * 0.09);
  }

  // ───────────── armas ─────────────

  private addWeapon(id: WeaponId) {
    this.weapons.push({ id, level: 1, t: 0.4, data: { angle: 0 }, hits: new Map() });
  }

  /** Multiplicador de daño propio de un arma (la firma de la especie se potencia al evolucionar). */
  private wMult(w: WeaponState) {
    return w.id === this.line.signature ? 1 + 0.25 * this.player.stage : 1;
  }
  private extra(w: WeaponState) {
    return this.stats.amount + (w.id === this.line.signature && this.player.stage >= 3 ? 1 : 0);
  }

  private updateWeapons(dt: number) {
    for (const w of this.weapons) {
      w.t -= dt;
      switch (w.id) {
        case 'orbs': this.wOrbs(w, dt); break;
        case 'aura': this.wAura(w); break;
        case 'breath': this.wBreath(w, dt); break;
        default:
          if (w.t <= 0) this.fire(w);
      }
    }
  }

  private fire(w: WeaponState) {
    const lv = w.level, A = this.stats.area, mult = this.wMult(w) * this.stats.might;
    const cdm = this.stats.cooldown;
    const P = this.player;
    switch (w.id) {
      case 'fireball': {
        w.t = L([1.4, 1.3, 1.2, 1.1, 1.0, 0.95, 0.85], lv) * cdm;
        const n = L([1, 1, 2, 2, 3, 3, 4], lv) + this.extra(w);
        const dmg = L([12, 16, 16, 18, 18, 24, 26], lv) * mult;
        const rad = L([38, 38, 38, 50, 50, 62, 62], lv) * A;
        const targets = this.nearest(P.x, P.y, n, 420);
        for (let i = 0; i < n; i++) {
          const t = targets[i % Math.max(1, targets.length)];
          let ang = t ? Math.atan2(t.y - P.y, t.x - P.x) : Math.atan2(P.fy, P.fx);
          if (!t || i >= targets.length) ang += rand(-0.4, 0.4);
          this.spawnProj({
            x: P.x, y: P.y, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260, r: 7, dmg, pierce: 0, life: 1.6,
            kind: 'fireball', color: '#ff7a3d', weapon: w.id,
            onHit: (p) => this.explode(p.x, p.y, rad, dmg * 0.6, '#ff9a3d'),
          });
        }
        break;
      }
      case 'bubble': {
        w.t = L([2.2, 2.1, 2.0, 1.9, 1.8, 1.6, 1.5], lv) * cdm;
        const n = L([1, 2, 2, 2, 3, 3, 4], lv) + this.extra(w);
        const dmg = L([10, 10, 12, 16, 16, 18, 20], lv) * mult;
        const pierce = L([3, 3, 5, 5, 5, 8, 8], lv);
        for (let i = 0; i < n; i++) {
          const ang = Math.atan2(P.fy, P.fx) + (i - (n - 1) / 2) * 0.5 + rand(-0.15, 0.15);
          this.spawnProj({
            x: P.x, y: P.y, vx: Math.cos(ang) * 125, vy: Math.sin(ang) * 125, r: 10 * A, dmg, pierce, life: 4.5,
            kind: 'bubble', color: '#7ad0ff', rehit: 0.5, weapon: w.id,
            step: (p) => {
              const hw = this.viewW / 2 - 8, hh = this.viewH / 2 - 8;
              if (p.x < P.x - hw && p.vx < 0) p.vx *= -1;
              if (p.x > P.x + hw && p.vx > 0) p.vx *= -1;
              if (p.y < P.y - hh && p.vy < 0) p.vy *= -1;
              if (p.y > P.y + hh && p.vy > 0) p.vy *= -1;
            },
          });
        }
        break;
      }
      case 'whip': {
        w.t = L([1.35, 1.35, 1.3, 1.25, 1.2, 1.0, 0.95], lv) * cdm;
        const dmg = L([14, 14, 18, 18, 24, 24, 32], lv) * mult;
        const len = L([100, 100, 100, 120, 120, 120, 140], lv) * A;
        const sides = lv >= 2 ? 2 : 1;
        const first = P.flip ? -1 : 1;
        const dirs = [first, -first];
        const extraV = this.extra(w);
        for (let i = 0; i < sides + extraV; i++) {
          this.delayed.push({
            t: i * 0.12,
            fn: () => {
              if (i < sides) this.whipHit(this.player.x, this.player.y, dirs[i], 0, len, dmg);
              else this.whipHit(this.player.x, this.player.y, 0, i % 2 ? -1 : 1, len * 0.8, dmg);
            },
          });
        }
        break;
      }
      case 'chain': {
        w.t = L([1.6, 1.5, 1.45, 1.35, 1.15, 1.1, 1.0], lv) * cdm;
        const dmg = L([16, 16, 22, 22, 22, 26, 32], lv) * mult;
        const jumps = L([2, 3, 3, 4, 4, 6, 6], lv) + this.extra(w);
        const near = this.query(P.x, P.y, 260).filter((e) => !e.dead);
        if (!near.length) { w.t = 0.2; break; }
        let cur = near[Math.floor(Math.random() * near.length)];
        const pts = [P.x, P.y - 10];
        const hit = new Set<number>();
        for (let j = 0; j <= jumps && cur; j++) {
          pts.push(cur.x, cur.y);
          hit.add(cur.id);
          this.damage(cur, dmg, 0, 0, 0);
          this.burst(cur.x, cur.y, '#ffe95a', 4);
          const cx = cur.x, cy = cur.y;
          let best: Enemy | null = null, bd = 150 * 150;
          for (const e of this.query(cx, cy, 150)) {
            if (e.dead || hit.has(e.id)) continue;
            const d = dist2(cx, cy, e.x, e.y);
            if (d < bd) { bd = d; best = e; }
          }
          cur = best as Enemy;
        }
        this.effects.push({ type: 'bolt', x: 0, y: 0, pts, life: 0.18, max: 0.18, color: '#fff27a' });
        break;
      }
      case 'frost': {
        w.t = L([1.1, 1.0, 1.0, 0.85, 0.85, 0.8, 0.75], lv) * cdm;
        const n = L([1, 1, 2, 2, 3, 3, 4], lv) + this.extra(w);
        const dmg = L([10, 14, 14, 14, 14, 20, 22], lv) * mult;
        const base = Math.atan2(P.fy, P.fx);
        for (let i = 0; i < n; i++) {
          const ang = base + (i - (n - 1) / 2) * 0.16;
          this.spawnProj({
            x: P.x, y: P.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, r: 6 * Math.sqrt(A), dmg, pierce: 99, life: 1.1,
            kind: 'frost', color: '#bff4ff', weapon: w.id,
            onHit: (_p, e) => { e.slowT = 1.6; },
          });
        }
        break;
      }
      case 'saw': {
        w.t = L([1.6, 1.5, 1.5, 1.4, 1.3, 1.2, 1.1], lv) * cdm;
        const n = L([1, 1, 2, 2, 3, 3, 4], lv) + this.extra(w);
        const dmg = L([14, 18, 18, 18, 18, 24, 24], lv) * mult;
        const reach = L([1, 1, 1, 1.25, 1.25, 1.25, 1.3], lv);
        const t0 = this.nearest(P.x, P.y, 1, 400)[0];
        const base = t0 ? Math.atan2(t0.y - P.y, t0.x - P.x) : Math.atan2(P.fy, P.fx);
        for (let i = 0; i < n; i++) {
          const ang = base + (i * Math.PI * 2) / n;
          const T = 1.1 * reach;
          this.spawnProj({
            x: P.x, y: P.y, vx: 0, vy: 0, r: 11 * A, dmg, pierce: 999, life: 4,
            kind: 'saw', color: '#d8e0ea', rehit: 0.35, weapon: w.id,
            data: { dx: Math.cos(ang), dy: Math.sin(ang), T },
            step: (p, dt) => {
              const sp = 330;
              if (p.t < p.data.T) {
                const k = 1 - p.t / p.data.T;
                p.x += p.data.dx * sp * k * dt;
                p.y += p.data.dy * sp * k * dt;
              } else {
                const dx = this.player.x - p.x, dy = this.player.y - p.y;
                const d = Math.hypot(dx, dy) || 1;
                const v = Math.min(420, 120 + (p.t - p.data.T) * 500);
                p.x += (dx / d) * v * dt;
                p.y += (dy / d) * v * dt;
                if (d < 14) p.dead = true;
              }
            },
          });
        }
        break;
      }
      case 'tornado': {
        w.t = L([3.2, 3.2, 3.0, 3.0, 2.8, 2.6, 2.4], lv) * cdm;
        const n = L([1, 1, 2, 2, 2, 3, 3], lv) + this.extra(w);
        const dmg = L([8, 8, 8, 12, 12, 12, 16], lv) * mult;
        const dur = L([3, 4, 4, 4, 4, 4, 5.5], lv);
        const r = L([26, 26, 26, 26, 34, 34, 34], lv) * A;
        for (let i = 0; i < n; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.spawnProj({
            x: P.x + Math.cos(ang) * 30, y: P.y + Math.sin(ang) * 30, vx: Math.cos(ang) * 90, vy: Math.sin(ang) * 90,
            r, dmg, pierce: 999, life: dur, kind: 'tornado', color: '#a8ffd8', rehit: 0.35, weapon: w.id,
            data: { re: 0 },
            step: (p, dt) => {
              p.data.re -= dt;
              if (p.data.re <= 0) {
                p.data.re = 0.7;
                const t = this.query(p.x, p.y, 200);
                const tg = t[Math.floor(Math.random() * t.length)];
                const a = tg ? Math.atan2(tg.y - p.y, tg.x - p.x) : Math.random() * Math.PI * 2;
                p.vx = Math.cos(a) * 95;
                p.vy = Math.sin(a) * 95;
              }
              for (const e of this.query(p.x, p.y, p.r * 1.6)) {
                if (e.kind === 'boss') continue;
                e.x += (p.x - e.x) * 1.5 * dt;
                e.y += (p.y - e.y) * 1.5 * dt;
              }
            },
          });
        }
        break;
      }
      case 'quake': {
        w.t = L([3.2, 3.0, 3.0, 2.6, 2.6, 2.4, 2.1], lv) * cdm;
        const dmg = L([20, 28, 28, 28, 38, 38, 50], lv) * mult;
        const R = L([110, 110, 140, 140, 140, 170, 170], lv) * A;
        const hit = new Set<number>();
        const cx = P.x, cy = P.y;
        const dur = 0.35;
        this.effects.push({ type: 'ring', x: cx, y: cy, r: R, life: dur, max: dur, color: '#e8b070' });
        this.shake(0.15, 2);
        for (let k = 1; k <= 5; k++) {
          this.delayed.push({
            t: (k / 5) * dur,
            fn: () => {
              const rr = (R * k) / 5;
              for (const e of this.query(cx, cy, rr)) {
                if (hit.has(e.id) || e.dead) continue;
                hit.add(e.id);
                this.damage(e, dmg, 240, cx, cy);
              }
            },
          });
        }
        break;
      }
      case 'stinger': {
        w.t = L([0.55, 0.55, 0.5, 0.4, 0.4, 0.36, 0.32], lv) * cdm;
        const n = L([1, 2, 2, 2, 3, 3, 4], lv) + this.extra(w);
        const dmg = L([6, 6, 8, 8, 8, 11, 11], lv) * mult;
        const near = this.query(P.x, P.y, 300).filter((e) => !e.dead);
        for (let i = 0; i < n; i++) {
          const t = near[Math.floor(Math.random() * near.length)];
          const ang = t ? Math.atan2(t.y - P.y, t.x - P.x) : Math.random() * Math.PI * 2;
          this.spawnProj({
            x: P.x + rand(-6, 6), y: P.y + rand(-6, 6), vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
            r: 4, dmg, pierce: 0, life: 0.8, kind: 'stinger', color: '#ffd23f', weapon: w.id,
          });
        }
        break;
      }
      case 'meteor': {
        w.t = L([2.6, 2.5, 2.4, 2.3, 2.2, 2.0, 1.8], lv) * cdm;
        const n = L([1, 2, 2, 3, 3, 4, 6], lv) + this.extra(w);
        const dmg = L([30, 30, 40, 40, 40, 48, 48], lv) * mult;
        const r = L([46, 46, 46, 46, 60, 60, 60], lv) * A;
        const vis = this.query(P.x, P.y, Math.max(this.viewW, this.viewH) / 2).filter((e) => !e.dead);
        for (let i = 0; i < n; i++) {
          const t = vis[Math.floor(Math.random() * vis.length)];
          const tx = t ? t.x : P.x + rand(-150, 150), ty = t ? t.y : P.y + rand(-100, 100);
          const delay = i * 0.12;
          this.delayed.push({
            t: delay,
            fn: () => {
              this.effects.push({ type: 'meteor', x: tx, y: ty, r, life: 0.5, max: 0.5, color: '#ff8af5' });
              this.delayed.push({ t: 0.5, fn: () => this.explode(tx, ty, r, dmg, '#ff8af5', true) });
            },
          });
        }
        break;
      }
    }
  }

  private whipHit(x: number, y: number, dx: number, dy: number, len: number, dmg: number) {
    const h = 30 * this.stats.area;
    const cx = x + dx * len * 0.5, cy = y + dy * len * 0.5 - (dy ? 0 : 6);
    const hw = dx ? len / 2 : h / 2, hh = dx ? h / 2 : len / 2;
    for (const e of this.query(cx, cy, Math.max(hw, hh) + 20)) {
      if (Math.abs(e.x - cx) < hw + e.r && Math.abs(e.y - cy) < hh + e.r) this.damage(e, dmg, 90, x, y);
    }
    this.effects.push({ type: 'slash', x: cx, y: cy, life: 0.2, max: 0.2, color: '#9cff6a', dir: dx ? (dx > 0 ? 0 : Math.PI) : (dy > 0 ? Math.PI / 2 : -Math.PI / 2), w: len, r: h });
  }

  private wOrbs(w: WeaponState, dt: number) {
    const lv = w.level;
    const n = L([2, 3, 3, 4, 4, 5, 5], lv) + this.extra(w);
    const dmg = L([10, 10, 14, 14, 14, 14, 20], lv) * this.stats.might * this.wMult(w);
    const R = L([62, 62, 62, 62, 78, 78, 78], lv) * this.stats.area;
    const spd = lv >= 7 ? 3.8 : 2.8;
    w.data.angle += spd * dt;
    w.data.n = n;
    w.data.R = R;
    for (let i = 0; i < n; i++) {
      const a = w.data.angle + (i * Math.PI * 2) / n;
      const ox = this.player.x + Math.cos(a) * R, oy = this.player.y + Math.sin(a) * R;
      for (const e of this.query(ox, oy, 14)) {
        if (dist2(ox, oy, e.x, e.y) > (12 + e.r) ** 2) continue;
        const next = w.hits.get(e.id) ?? 0;
        if (this.time < next) continue;
        w.hits.set(e.id, this.time + 0.45);
        this.damage(e, dmg, 120, this.player.x, this.player.y);
      }
    }
    if (w.hits.size > 600) w.hits.clear();
  }

  private wAura(w: WeaponState) {
    const lv = w.level;
    const R = L([55, 65, 65, 75, 75, 90, 95], lv) * this.stats.area;
    w.data.R = R;
    if (w.t > 0) return;
    w.t = (lv >= 7 ? 0.42 : 0.6) * this.stats.cooldown;
    const dmg = L([5, 5, 7, 7, 9, 9, 12], lv) * this.stats.might * this.wMult(w);
    for (const e of this.query(this.player.x, this.player.y, R)) {
      if (dist2(e.x, e.y, this.player.x, this.player.y) <= (R + e.r) ** 2) this.damage(e, dmg, 25, this.player.x, this.player.y);
    }
  }

  private wBreath(w: WeaponState, dt: number) {
    const lv = w.level;
    const len = L([110, 110, 135, 135, 135, 135, 165], lv) * this.stats.area;
    const half = 0.32 + this.extra(w) * 0.08;
    if (this.breathT > 0) {
      this.breathT -= dt;
      this.breathTick -= dt;
      const ang = Math.atan2(this.player.fy, this.player.fx);
      for (let i = 0; i < 3; i++) {
        const a = ang + rand(-half, half);
        const sp = rand(len * 1.6, len * 2.4);
        this.particles.push({
          x: this.player.x + Math.cos(ang) * 10, y: this.player.y + Math.sin(ang) * 10,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, max: 0.45,
          color: Math.random() < 0.5 ? '#ff5a3a' : '#ffd23f', size: rand(3, 6),
        });
      }
      if (this.breathTick <= 0) {
        this.breathTick = 0.12;
        const dmg = L([6, 8, 8, 8, 10, 10, 13], lv) * this.stats.might * this.wMult(w);
        for (const e of this.query(this.player.x, this.player.y, len)) {
          const dx = e.x - this.player.x, dy = e.y - this.player.y;
          const d = Math.hypot(dx, dy);
          if (d > len + e.r) continue;
          let da = Math.atan2(dy, dx) - ang;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) < half + 0.15 || d < 18) this.damage(e, dmg, 30, this.player.x, this.player.y);
        }
      }
      return;
    }
    if (w.t <= 0) {
      w.t = L([2.2, 2.0, 2.0, 1.7, 1.6, 1.6, 1.4], lv) * this.stats.cooldown;
      this.breathT = L([0.7, 0.7, 0.7, 0.7, 0.7, 1.0, 1.0], lv);
      this.breathTick = 0;
    }
  }

  private spawnProj(o: Partial<Proj> & Pick<Proj, 'x' | 'y' | 'vx' | 'vy' | 'r' | 'dmg' | 'pierce' | 'life' | 'kind' | 'color' | 'weapon'>) {
    this.projs.push({ rehit: 0, hits: new Map(), t: 0, data: {}, ...o } as Proj);
  }

  private explode(x: number, y: number, r: number, dmg: number, color: string, big = false) {
    for (const e of this.query(x, y, r)) {
      if (dist2(x, y, e.x, e.y) <= (r + e.r) ** 2) this.damage(e, dmg, 140, x, y);
    }
    this.effects.push({ type: 'explosion', x, y, r, life: 0.3, max: 0.3, color });
    this.burst(x, y, color, big ? 14 : 8);
    if (big) this.shake(0.1, 2);
  }

  // ───────────── utilidades espaciales ─────────────

  private rebuildGrid() {
    this.grid.clear();
    for (const e of this.enemies) {
      if (e.dead) continue;
      const k = this.cellKey(Math.floor(e.x / CELL), Math.floor(e.y / CELL));
      const arr = this.grid.get(k);
      if (arr) arr.push(e);
      else this.grid.set(k, [e]);
    }
  }
  private cellKey(cx: number, cy: number) {
    return (cx + 32768) * 65536 + (cy + 32768);
  }
  private query(x: number, y: number, r: number): Enemy[] {
    const out: Enemy[] = [];
    const x0 = Math.floor((x - r - 40) / CELL), x1 = Math.floor((x + r + 40) / CELL);
    const y0 = Math.floor((y - r - 40) / CELL), y1 = Math.floor((y + r + 40) / CELL);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const arr = this.grid.get(this.cellKey(cx, cy));
        if (!arr) continue;
        for (const e of arr) if (!e.dead && dist2(x, y, e.x, e.y) <= (r + e.r) ** 2) out.push(e);
      }
    }
    return out;
  }
  private nearest(x: number, y: number, n: number, maxR: number): Enemy[] {
    const list = this.query(x, y, maxR);
    list.sort((a, b) => dist2(x, y, a.x, a.y) - dist2(x, y, b.x, b.y));
    return list.slice(0, n);
  }

  // ───────────── daño ─────────────

  private damage(e: Enemy, base: number, kb: number, fx: number, fy: number) {
    if (e.dead) return;
    let d = base * attributeMultiplier(this.line.attribute, e.attr);
    const crit = Math.random() < 0.05 + this.stats.luck * 0.5;
    if (crit) d *= 2;
    d = Math.max(1, Math.round(d * rand(0.92, 1.08)));
    e.hp -= d;
    e.flash = 0.1;
    if (kb && e.kind !== 'boss') {
      const dx = e.x - fx, dy = e.y - fy;
      const len = Math.hypot(dx, dy) || 1;
      const k = e.kind === 'elite' ? 0.3 : 1;
      e.kx += (dx / len) * kb * k;
      e.ky += (dy / len) * kb * k;
    }
    if (this.settings.damageNumbers && this.texts.length < 90) {
      this.texts.push({ x: e.x + rand(-6, 6), y: e.y - e.r, text: String(d), life: 0.6, color: crit ? '#ffd23f' : '#ffffff', size: crit ? 11 : 8 });
    }
    audio.play('hit');
    if (e.hp <= 0) this.kill(e);
  }

  private kill(e: Enemy) {
    e.dead = true;
    this.kills++;
    this.burst(e.x, e.y, shade('#ffffff', 0), e.kind === 'normal' ? 5 : 20);
    const luck = this.stats.luck;
    if (e.kind === 'boss') {
      this.boss = null;
      audio.playMusic('battle');
      for (let i = 0; i < 25; i++) this.pickups.push({ x: e.x + rand(-60, 60), y: e.y + rand(-60, 60), type: 'coin', pulled: false, big: i % 5 === 0 });
      this.pickups.push({ x: e.x, y: e.y, type: 'chest', pulled: false, big: true });
      this.addGem(e.x, e.y, e.xp);
      this.shake(0.5, 6);
      this.cb.onToast(`¡${e.name} derrotado!`, '#ffd23f');
      if (e.final) {
        this.delayed.push({ t: 1.5, fn: () => this.end(true) });
      }
      return;
    }
    if (e.kind === 'elite') {
      this.pickups.push({ x: e.x, y: e.y, type: 'chest', pulled: false });
      this.addGem(e.x, e.y, e.xp);
      return;
    }
    this.addGem(e.x, e.y, e.xp);
    const r = Math.random();
    if (r < 0.025 + luck * 0.05) this.pickups.push({ x: e.x, y: e.y, type: 'coin', pulled: false });
    else if (r < 0.03 + luck * 0.06) this.pickups.push({ x: e.x, y: e.y, type: 'heal', pulled: false });
    else if (r < 0.0315 + luck * 0.062) this.pickups.push({ x: e.x, y: e.y, type: 'magnet', pulled: false });
  }

  private addGem(x: number, y: number, v: number) {
    if (this.gems.length > 380) {
      const g = this.gems[Math.floor(Math.random() * this.gems.length)];
      g.v += v;
      return;
    }
    this.gems.push({ x: x + rand(-4, 4), y: y + rand(-4, 4), v, pulled: false, vx: 0, vy: 0 });
  }

  private burst(x: number, y: number, color: string, n: number) {
    if (this.particles.length > 500) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(40, 140);
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.2, 0.45), max: 0.45, color, size: rand(2, 4) });
    }
  }

  private shake(t: number, mag: number) {
    if (!this.settings.shake) return;
    this.shakeT = Math.max(this.shakeT, t);
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  // ───────────── enemigos ─────────────

  private hpScale() {
    const m = this.time / 60;
    return (1 + m * 0.22 + m * m * 0.014) * this.diff.hp;
  }

  private makeEnemy(t: EnemyType, x: number, y: number, kind: 'normal' | 'elite' = 'normal'): Enemy {
    const attrs: Attribute[] = ['vacuna', 'datos', 'virus'];
    const attr = attrs[hashString(t.id) % 3] as Attribute;
    const elite = kind === 'elite';
    const sprite = namedSprite(t.name, t.arch, t.palette, elite ? 2 : 0);
    const size = 18 * t.scale * 0.85 * (elite ? 1.6 : 1);
    return {
      id: this.nextId++, x, y, kx: 0, ky: 0,
      hp: t.hp * this.hpScale() * (elite ? 14 : 1), maxHp: t.hp * this.hpScale() * (elite ? 14 : 1),
      speed: t.speed * rand(0.9, 1.1) * (elite ? 0.9 : 1), dmg: t.dmg * this.diff.dmg * (elite ? 1.5 : 1),
      r: size * 0.32, xp: t.xp * (elite ? 12 : 1), sprite, size, attr, kind,
      flash: 0, slowT: 0, dead: false, name: t.name,
      dashT: 0, dashCd: 99, dx: 0, dy: 0, summonCd: 99, anim: Math.random() * 10,
    };
  }

  private spawnPos(): [number, number] {
    const a = Math.random() * Math.PI * 2;
    const R = Math.hypot(this.viewW, this.viewH) / 2 + 30;
    return [this.player.x + Math.cos(a) * R, this.player.y + Math.sin(a) * R];
  }

  private availableTypes() {
    const m = this.time / 60;
    const list = ENEMIES.filter((t) => m >= t.from && m < t.to);
    return list.length ? list : ENEMIES.slice(-3);
  }

  private pickType(): EnemyType {
    const list = this.availableTypes();
    const total = list.reduce((s, t) => s + t.weight, 0);
    let r = Math.random() * total;
    for (const t of list) {
      r -= t.weight;
      if (r <= 0) return t;
    }
    return list[0];
  }

  private updateSpawns(dt: number) {
    const m = this.time / 60;
    const target = Math.min(340, (14 + m * 15 + m * m * 0.9) * this.diff.spawn);
    const alive = this.enemies.length;
    if (alive < target) {
      this.spawnAcc += dt * (4 + (target - alive) * 0.8);
      while (this.spawnAcc >= 1) {
        this.spawnAcc -= 1;
        const [x, y] = this.spawnPos();
        this.enemies.push(this.makeEnemy(this.pickType(), x, y));
      }
    }
    // élites
    if (this.time >= this.nextElite) {
      this.nextElite += 90;
      const [x, y] = this.spawnPos();
      this.enemies.push(this.makeEnemy(this.pickType(), x, y, 'elite'));
      this.cb.onToast('¡Ha aparecido un enemigo élite!', '#ff9a3d');
    }
    // hordas en círculo
    if (this.swarmTimes.length && this.time >= this.swarmTimes[0]) {
      this.swarmTimes.shift();
      const t = this.availableTypes()[0];
      const n = 36;
      const R = Math.hypot(this.viewW, this.viewH) / 2 + 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.enemies.push(this.makeEnemy(t, this.player.x + Math.cos(a) * R, this.player.y + Math.sin(a) * R));
      }
      this.cb.onToast('¡Una horda te rodea!', '#ff5a7a');
    }
    // jefes
    const b = BOSSES[this.nextBoss];
    if (b && this.time >= b.minute * 60) {
      this.nextBoss++;
      const [x, y] = this.spawnPos();
      const sprite = namedSprite(b.name, b.arch, b.palette, 3);
      const size = 18 * b.scale;
      const hp = b.hp * this.diff.hp;
      const attrs: Attribute[] = ['vacuna', 'datos', 'virus'];
      const e: Enemy = {
        id: this.nextId++, x, y, kx: 0, ky: 0, hp, maxHp: hp, speed: b.speed, dmg: b.dmg * this.diff.dmg,
        r: size * 0.33, xp: 80 + b.minute * 15, sprite, size, attr: attrs[this.nextBoss % 3], kind: 'boss',
        flash: 0, slowT: 0, dead: false, name: b.name, final: b.final,
        dashT: 0, dashCd: 4, dx: 0, dy: 0, summonCd: b.final ? 6 : 99, anim: 0,
      };
      this.enemies.push(e);
      this.boss = e;
      audio.play('boss');
      audio.playMusic('boss');
      this.shake(0.6, 4);
      this.cb.onToast(`⚠ ¡JEFE: ${b.name}!`, '#ff3a5a');
    }
  }

  private updateEnemies(dt: number) {
    const P = this.player;
    const far = Math.hypot(this.viewW, this.viewH) * 0.85;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.anim += dt;
      e.flash -= dt;
      e.slowT -= dt;
      let dx = P.x - e.x, dy = P.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      // reubicar enemigos que se quedan muy atrás
      if (d > far && e.kind === 'normal') {
        const [x, y] = this.spawnPos();
        e.x = x; e.y = y;
        continue;
      }
      let sp = e.speed * (e.slowT > 0 ? 0.5 : 1);
      if (e.kind === 'boss') {
        e.dashCd -= dt;
        if (e.dashT > 0) {
          e.dashT -= dt;
          sp *= 3.2;
          dx = e.dx; dy = e.dy;
          if (Math.random() < 0.5) this.particles.push({ x: e.x, y: e.y + e.size * 0.3, vx: 0, vy: 0, life: 0.4, max: 0.4, color: '#ff3a5a', size: 5 });
        } else if (e.dashCd <= 0) {
          e.dashCd = rand(4, 6);
          e.dashT = 0.7;
          e.dx = dx; e.dy = dy;
        }
        if (e.final) {
          e.summonCd -= dt;
          if (e.summonCd <= 0) {
            e.summonCd = 7;
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2;
              this.enemies.push(this.makeEnemy(this.availableTypes()[0], e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60));
            }
          }
        }
      }
      e.x += (dx * sp + e.kx) * dt;
      e.y += (dy * sp + e.ky) * dt;
      e.kx *= Math.pow(0.0005, dt);
      e.ky *= Math.pow(0.0005, dt);
    }
    // separación (empuje suave entre enemigos)
    for (const arr of this.grid.values()) {
      for (let i = 0; i < arr.length; i++) {
        const a = arr[i];
        for (let j = i + 1; j < arr.length && j < i + 8; j++) {
          const b = arr[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const min = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 < min * min && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const push = (min - d) * 0.5;
            const nx = dx / d, ny = dy / d;
            const wa = a.kind === 'boss' ? 0 : 1, wb = b.kind === 'boss' ? 0 : 1;
            a.x -= nx * push * wa; a.y -= ny * push * wa;
            b.x += nx * push * wb; b.y += ny * push * wb;
          }
        }
      }
    }
    // daño por contacto
    if (P.iframes <= 0) {
      for (const e of this.query(P.x, P.y, 14)) {
        if (dist2(P.x, P.y, e.x, e.y) < (e.r + 9) ** 2) {
          this.hurtPlayer(e.dmg);
          break;
        }
      }
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
  }

  private hurtPlayer(raw: number) {
    const P = this.player;
    const d = Math.max(1, Math.round(raw - this.stats.armor));
    P.hp -= d;
    P.hurt = 0.2;
    P.iframes = 0.35;
    audio.play('hurt');
    this.texts.push({ x: P.x, y: P.y - 20, text: '-' + d, life: 0.6, color: '#ff5a5a', size: 9 });
    if (P.hp <= 0) {
      if (P.revives > 0) {
        P.revives--;
        P.hp = this.stats.maxHp * 0.5;
        P.iframes = 2;
        for (const e of this.query(P.x, P.y, 160)) this.damage(e, 999, 400, P.x, P.y);
        this.effects.push({ type: 'ring', x: P.x, y: P.y, r: 160, life: 0.5, max: 0.5, color: '#7affc8' });
        this.cb.onToast('💾 ¡Copia de seguridad restaurada!', '#7affc8');
        audio.play('evolve');
      } else {
        this.end(false);
      }
    }
  }

  // ───────────── definitivo ─────────────

  useUltimate() {
    if (this.paused || this.levelUpOpen || this.ended || this.evolveT > 0 || this.choosingEvo) return;
    if (this.player.stage < 1 || this.ultCd > 0) return;
    this.ultCd = this.ultMax * this.stats.cooldown;
    const P = this.player;
    const color = ELEMENT_INFO[this.line.element].color;
    const dmg = (90 + 70 * P.stage) * this.stats.might * (1 + P.level * 0.04);
    const R = Math.hypot(this.viewW, this.viewH) / 2;
    audio.play('ultimate');
    this.shake(0.6, 7);
    P.iframes = 1.2;
    this.effects.push({ type: 'flash', x: P.x, y: P.y, life: 0.5, max: 0.5, color });
    for (let i = 0; i < 3; i++) {
      this.delayed.push({ t: i * 0.12, fn: () => this.effects.push({ type: 'ring', x: P.x, y: P.y, r: R * (0.6 + i * 0.25), life: 0.5, max: 0.5, color }) });
    }
    this.delayed.push({
      t: 0.15,
      fn: () => {
        for (const e of this.query(P.x, P.y, R)) {
          this.damage(e, e.kind === 'boss' ? dmg * 3 : dmg, 300, P.x, P.y);
          this.burst(e.x, e.y, color, 3);
        }
      },
    });
    this.cb.onToast(`✦ ${ultimateName(this.line, P.stage, P.path)} ✦`, color);
  }

  // ───────────── experiencia, niveles y evolución ─────────────

  private gainXp(v: number) {
    const P = this.player;
    P.xp += v * this.stats.growth;
    let need = this.xpNeed(P.level);
    while (P.xp >= need) {
      P.xp -= need;
      P.level++;
      this.pendingLevels++;
      need = this.xpNeed(P.level);
    }
  }

  /** Elección del camino evolutivo desde la interfaz. */
  chooseEvo(path: Path) {
    this.player.path = path;
    this.pathChosen = true;
    this.choosingEvo = false;
    this.last = performance.now();
  }

  private startEvolve() {
    const P = this.player;
    this.evolveFrom = lineSprite(this.line, P.stage, this.cfg.shiny, P.path);
    const from = formAt(this.line, P.stage, P.path).name;
    P.stage++;
    this.recomputeStats();
    P.hp = this.stats.maxHp;
    this.evolveT = 2.4;
    audio.play('evolve');
    this.cb.onEvolve({ from, to: formAt(this.line, P.stage, P.path).name, stage: STAGES[P.stage] });
  }

  private updateEvolve(dt: number) {
    this.evolveT -= dt;
    this.player.anim += dt;
    const P = this.player;
    if (Math.random() < 0.6) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({ x: P.x + Math.cos(a) * 70, y: P.y + Math.sin(a) * 70, vx: -Math.cos(a) * 140, vy: -Math.sin(a) * 140, life: 0.5, max: 0.5, color: '#ffffff', size: 3 });
    }
    this.updateParticles(dt);
    if (this.evolveT <= 0) {
      this.evolveFrom = null;
      const color = ELEMENT_INFO[this.line.element].color;
      this.effects.push({ type: 'ring', x: P.x, y: P.y, r: 180, life: 0.6, max: 0.6, color });
      for (const e of this.query(P.x, P.y, 180)) this.damage(e, 30 * P.stage, 350, P.x, P.y);
      this.shake(0.4, 5);
      this.cb.onToast(`¡Nuevo ataque especial: ${ultimateName(this.line, P.stage, P.path)}! (Espacio)`, color);
    }
  }

  private buildOptions(): LevelOption[] {
    type W = LevelOption & { w: number };
    const pool: W[] = [];
    for (const w of this.weapons) {
      if (w.level < MAX_WEAPON_LEVEL) {
        const d = WEAPONS[w.id];
        const name = w.id === this.line.signature ? this.line.sigName : d.name;
        pool.push({ kind: 'weapon', id: w.id, level: w.level + 1, name, icon: d.icon, desc: d.levels[w.level], isNew: false, w: 10 });
      }
    }
    if (this.weapons.length < MAX_WEAPONS) {
      for (const d of Object.values(WEAPONS)) {
        if (this.weapons.some((w) => w.id === d.id)) continue;
        pool.push({ kind: 'weapon', id: d.id, level: 1, name: d.name, icon: d.icon, desc: d.desc, isNew: true, w: 4 });
      }
    }
    for (const [id, lv] of this.passives) {
      const d = PASSIVES[id];
      if (lv < d.max) pool.push({ kind: 'passive', id, level: lv + 1, name: d.name, icon: d.icon, desc: d.desc, isNew: false, w: 8 });
    }
    if (this.passives.size < MAX_PASSIVES) {
      for (const d of Object.values(PASSIVES)) {
        if (this.passives.has(d.id)) continue;
        pool.push({ kind: 'passive', id: d.id, level: 1, name: d.name, icon: d.icon, desc: d.desc, isNew: true, w: 4 });
      }
    }
    const count = 3 + (this.stats.luck >= 0.3 ? 1 : 0);
    const out: LevelOption[] = [];
    while (out.length < count && pool.length) {
      const total = pool.reduce((s, o) => s + o.w, 0);
      let r = Math.random() * total;
      let idx = 0;
      for (; idx < pool.length; idx++) {
        r -= pool[idx].w;
        if (r <= 0) break;
      }
      const [o] = pool.splice(Math.min(idx, pool.length - 1), 1);
      const { w: _w, ...rest } = o;
      void _w;
      out.push(rest);
    }
    if (!out.length) {
      out.push({ kind: 'heal', level: 0, name: 'Reparación total', icon: '🍖', desc: 'Recupera 50 de vida.', isNew: false });
      out.push({ kind: 'coins', level: 0, name: 'Bolsa de Bits', icon: '🪙', desc: '+25 Bits.', isNew: false });
    }
    return out;
  }

  choose(opt: LevelOption) {
    this.applyOption(opt);
    this.pendingLevels = Math.max(0, this.pendingLevels - 1);
    this.levelUpOpen = false;
    this.last = performance.now();
  }

  reroll() {
    if (this.rerolls <= 0) return;
    this.rerolls--;
    this.cb.onLevelUp(this.buildOptions(), this.rerolls);
  }

  private applyOption(opt: LevelOption) {
    if (opt.kind === 'weapon' && opt.id) {
      const w = this.weapons.find((x) => x.id === opt.id);
      if (w) w.level = opt.level;
      else this.addWeapon(opt.id as WeaponId);
    } else if (opt.kind === 'passive' && opt.id) {
      this.passives.set(opt.id as PassiveId, opt.level);
      this.recomputeStats();
    } else if (opt.kind === 'heal') {
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 50);
    } else if (opt.kind === 'coins') {
      this.coins += 25;
    }
  }

  private openChest(big: boolean) {
    audio.play('chest');
    const n = big ? 3 : 1;
    const got: string[] = [];
    for (let i = 0; i < n; i++) {
      const opts = this.buildOptions().filter((o) => !o.isNew || o.kind === 'passive');
      const o = opts[0] ?? this.buildOptions()[0];
      if (!o) break;
      this.applyOption(o);
      got.push(o.kind === 'weapon' || o.kind === 'passive' ? `${o.icon} ${o.name} Nv.${o.level}` : o.name);
    }
    this.coins += big ? 30 : 10;
    this.cb.onToast(`🎁 Cofre: ${got.join(' · ')}`, '#ffd23f');
  }

  // ───────────── actualización ─────────────

  private update(dt: number) {
    const next = this.player.stage + 1;
    if (next < 4 && this.player.level >= EVOLVE_LEVELS[next]) {
      const alt = this.line.alt;
      if (alt && alt.from === next && !this.pathChosen) {
        this.choosingEvo = true;
        audio.play('levelup');
        this.cb.onEvoChoice([
          { path: 'main', name: this.line.forms[next].name, label: 'Camino normal', desc: this.line.forms[next].desc },
          { path: 'alt', name: alt.forms[0].name, label: alt.name, desc: alt.desc },
        ]);
        this.sendHud();
        return;
      }
      this.startEvolve();
      return;
    }
    if (this.pendingLevels > 0 && !this.levelUpOpen) {
      this.levelUpOpen = true;
      audio.play('levelup');
      this.cb.onLevelUp(this.buildOptions(), this.rerolls);
      this.sendHud();
      return;
    }
    this.time += dt;
    const P = this.player;
    P.anim += dt;
    P.hurt -= dt;
    P.iframes -= dt;
    this.ultCd = Math.max(0, this.ultCd - dt);
    if (this.stats.regen > 0) P.hp = Math.min(this.stats.maxHp, P.hp + this.stats.regen * dt);

    // movimiento
    const [mx, my] = this.inputVector();
    P.moving = mx !== 0 || my !== 0;
    if (P.moving) {
      P.x += mx * this.stats.speed * dt;
      P.y += my * this.stats.speed * dt;
      const len = Math.hypot(mx, my);
      P.fx = mx / len;
      P.fy = my / len;
      if (Math.abs(mx) > 0.15) P.flip = mx < 0;
    }

    this.rebuildGrid();
    this.updateSpawns(dt);
    this.updateEnemies(dt);
    this.rebuildGrid();
    this.updateWeapons(dt);

    // acciones diferidas
    for (const d of this.delayed) d.t -= dt;
    const due = this.delayed.filter((d) => d.t <= 0);
    this.delayed = this.delayed.filter((d) => d.t > 0);
    due.forEach((d) => d.fn());

    // proyectiles
    for (const p of this.projs) {
      p.t += dt;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.step?.(p, dt);
      if (p.kind === 'fireball' && Math.random() < 0.6) {
        this.particles.push({ x: p.x, y: p.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.25, max: 0.25, color: Math.random() < 0.5 ? '#ffd23f' : '#ff5a2a', size: 3 });
      }
      if (p.life <= 0) { p.dead = true; continue; }
      for (const e of this.query(p.x, p.y, p.r)) {
        if (p.dead) break;
        if (dist2(p.x, p.y, e.x, e.y) > (p.r + e.r) ** 2) continue;
        const next = p.hits.get(e.id);
        if (next !== undefined && (p.rehit <= 0 || this.time < next)) continue;
        p.hits.set(e.id, this.time + p.rehit);
        this.damage(e, p.dmg, p.kind === 'stinger' ? 30 : 70, p.x - p.vx * 0.01, p.y - p.vy * 0.01);
        p.onHit?.(p, e);
        p.pierce--;
        if (p.pierce < 0) p.dead = true;
      }
    }
    this.projs = this.projs.filter((p) => !p.dead);

    // gemas y objetos
    const mag2 = this.stats.magnet ** 2;
    for (const g of this.gems) {
      const d2 = dist2(g.x, g.y, P.x, P.y);
      if (!g.pulled && d2 < mag2) g.pulled = true;
      if (g.pulled) {
        const d = Math.sqrt(d2) || 1;
        const sp = 260 + (this.stats.magnet / d) * 40;
        g.x += ((P.x - g.x) / d) * sp * dt;
        g.y += ((P.y - g.y) / d) * sp * dt;
        if (d < 12) {
          this.gainXp(g.v);
          g.v = -1;
          audio.play('pickup');
        }
      }
    }
    this.gems = this.gems.filter((g) => g.v !== -1);

    for (const k of this.pickups) {
      const d2 = dist2(k.x, k.y, P.x, P.y);
      if (!k.pulled && d2 < mag2 * (k.type === 'chest' ? 0.5 : 1)) k.pulled = true;
      if (k.pulled) {
        const d = Math.sqrt(d2) || 1;
        k.x += ((P.x - k.x) / d) * 280 * dt;
        k.y += ((P.y - k.y) / d) * 280 * dt;
        if (d < 14) {
          k.pulled = false;
          (k as Pickup & { got?: boolean }).got = true;
          switch (k.type) {
            case 'coin': this.coins += k.big ? 10 : 1; audio.play('coin'); break;
            case 'heal': P.hp = Math.min(this.stats.maxHp, P.hp + 30); this.texts.push({ x: P.x, y: P.y - 24, text: '+30', life: 0.8, color: '#7aff9a', size: 10 }); audio.play('pickup'); break;
            case 'magnet': this.gems.forEach((g) => (g.pulled = true)); audio.play('pickup'); break;
            case 'chest': this.openChest(!!k.big); break;
          }
        }
      }
    }
    this.pickups = this.pickups.filter((k) => !(k as Pickup & { got?: boolean }).got);

    this.updateParticles(dt);
    for (const t of this.texts) { t.life -= dt; t.y -= 30 * dt; }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const ef of this.effects) ef.life -= dt;
    this.effects = this.effects.filter((e) => e.life > 0);
    this.shakeT -= dt;
    if (this.shakeT <= 0) this.shakeMag = 0;

    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      this.sendHud();
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.05, dt);
      p.vy *= Math.pow(0.05, dt);
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  private sendHud() {
    const P = this.player;
    this.cb.onHud({
      hp: Math.max(0, P.hp), maxHp: this.stats.maxHp, xp: P.xp, xpNeed: this.xpNeed(P.level), level: P.level,
      time: this.time, kills: this.kills, coins: this.coins, stage: P.stage, path: P.path, formName: formAt(this.line, P.stage, P.path).name,
      weapons: this.weapons.map((w) => ({ id: w.id, level: w.level })),
      passives: [...this.passives].map(([id, level]) => ({ id, level })),
      ultUnlocked: P.stage >= 1,
      ultReady: P.stage >= 1 ? 1 - this.ultCd / (this.ultMax * this.stats.cooldown) : 0,
      boss: this.boss && !this.boss.dead ? { name: this.boss.name, hp: Math.max(0, this.boss.hp), max: this.boss.maxHp } : null,
    });
  }

  private end(won: boolean) {
    if (this.ended) return;
    this.ended = true;
    audio.playMusic(null);
    audio.play(won ? 'legend' : 'death');
    const greed = 1 + 0.1 * (this.meta.greed ?? 0);
    const earned = Math.round((this.coins + this.kills / 8 + (this.time / 60) * 12 + (won ? 500 : 0)) * greed * this.diff.coins);
    this.sendHud();
    this.cb.onEnd({
      time: this.time, level: this.player.level, kills: this.kills, coins: earned, stage: this.player.stage,
      path: this.player.path,
      forms: Array.from({ length: this.player.stage + 1 }, (_, i) => formAt(this.line, i, this.player.path).name),
      won, lineId: this.line.id, difficulty: this.cfg.difficulty,
    });
  }

  /** Abandonar la partida desde el menú de pausa. */
  quit() {
    this.end(false);
  }

  // ───────────── render ─────────────

  private buildGround() {
    const T = 96;
    const cv = document.createElement('canvas');
    cv.width = T;
    cv.height = T;
    const c = cv.getContext('2d')!;
    const rnd = mulberry32(42);
    c.fillStyle = '#3f8a3a';
    c.fillRect(0, 0, T, T);
    const greens = ['#3a8236', '#46953f', '#4a9a42', '#367a32'];
    for (let i = 0; i < 520; i++) {
      c.fillStyle = greens[Math.floor(rnd() * greens.length)];
      c.fillRect(Math.floor(rnd() * T / 2) * 2, Math.floor(rnd() * T / 2) * 2, 2, 2);
    }
    // matas de hierba
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(rnd() * (T - 6)), y = Math.floor(rnd() * (T - 6));
      c.fillStyle = '#2c6a2a';
      c.fillRect(x, y + 2, 1, 3); c.fillRect(x + 2, y, 1, 5); c.fillRect(x + 4, y + 1, 1, 4);
      c.fillStyle = '#5cb04f';
      c.fillRect(x + 2, y, 1, 1);
    }
    // líneas de datos sutiles (mundo digital)
    c.fillStyle = 'rgba(160,255,200,0.07)';
    c.fillRect(0, 0, T, 1);
    c.fillRect(0, 0, 1, T);
    this.groundPattern = this.ctx.createPattern(cv, 'repeat');

    const mk = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
      const k = document.createElement('canvas');
      k.width = w; k.height = h;
      draw(k.getContext('2d')!);
      return k;
    };
    const tree = mk(28, 36, (c) => {
      const px = (x: number, y: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
      for (let y = 0; y < 26; y++) for (let x = 0; x < 28; x++) {
        const dx = x - 13.5, dy = y - 12;
        const d = Math.hypot(dx, dy * 1.1);
        if (d < 13) px(x, y, d > 11.5 ? '#14301a' : dy < -4 && dx < 0 ? '#5cc05a' : (x + y) % 5 === 0 ? '#2a6a2c' : '#3e9a3e');
      }
      c.fillStyle = '#14301a'; c.fillRect(10, 24, 8, 12);
      c.fillStyle = '#6a4a2a'; c.fillRect(11, 24, 6, 11);
      c.fillStyle = '#8a6a3a'; c.fillRect(11, 24, 2, 11);
    });
    const rock = mk(16, 12, (c) => {
      c.fillStyle = '#1a1a24'; c.fillRect(1, 2, 14, 10); c.fillRect(3, 0, 10, 12);
      c.fillStyle = '#7a8090'; c.fillRect(2, 3, 12, 8); c.fillRect(4, 1, 8, 10);
      c.fillStyle = '#a0a8b8'; c.fillRect(4, 2, 5, 3);
    });
    const crystal = mk(12, 22, (c) => {
      c.fillStyle = '#0a2a3a'; c.fillRect(3, 0, 6, 22); c.fillRect(1, 6, 10, 14);
      c.fillStyle = '#3ad8ff'; c.fillRect(4, 1, 4, 20); c.fillRect(2, 7, 8, 12);
      c.fillStyle = '#c0f8ff'; c.fillRect(4, 2, 2, 14);
    });
    const flower = mk(10, 8, (c) => {
      const cols = ['#ff7ab0', '#ffe05a', '#ffffff'];
      [[1, 1], [6, 3], [3, 5]].forEach(([x, y], i) => {
        c.fillStyle = cols[i]; c.fillRect(x, y, 3, 3);
        c.fillStyle = '#ffd23f'; c.fillRect(x + 1, y + 1, 1, 1);
      });
    });
    this.decor = { tree, rock, crystal, flower };
  }

  private render() {
    const c = this.ctx;
    const P = this.player;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    let sx = 0, sy = 0;
    if (this.shakeT > 0) { sx = rand(-1, 1) * this.shakeMag; sy = rand(-1, 1) * this.shakeMag; }
    const s = this.scale * this.dpr;
    const camX = P.x + sx, camY = P.y + sy;
    c.setTransform(s, 0, 0, s, this.canvas.width / 2 - camX * s, this.canvas.height / 2 - camY * s);
    const x0 = camX - this.viewW / 2, y0 = camY - this.viewH / 2;

    // suelo
    if (this.groundPattern) {
      c.fillStyle = this.groundPattern;
      c.fillRect(x0 - 2, y0 - 2, this.viewW + 4, this.viewH + 4);
    }
    // decoración por chunks
    const CH = 220;
    const decorList: { img: HTMLCanvasElement; x: number; y: number }[] = [];
    if (this.decor) {
      for (let cx = Math.floor((x0 - 40) / CH); cx <= Math.floor((x0 + this.viewW + 40) / CH); cx++) {
        for (let cy = Math.floor((y0 - 40) / CH); cy <= Math.floor((y0 + this.viewH + 40) / CH); cy++) {
          const r = mulberry32(hashString(cx + ':' + cy));
          const n = Math.floor(r() * 4);
          for (let i = 0; i < n; i++) {
            const t = r();
            const img = t < 0.3 ? this.decor.tree : t < 0.55 ? this.decor.flower : t < 0.8 ? this.decor.rock : this.decor.crystal;
            const dx = cx * CH + r() * CH, dy = cy * CH + r() * CH;
            if (Math.hypot(dx, dy) < 60) continue;
            decorList.push({ img, x: dx, y: dy });
          }
        }
      }
      for (const d of decorList) {
        if (d.img === this.decor.flower || d.img === this.decor.rock) c.drawImage(d.img, d.x - d.img.width / 2, d.y - d.img.height / 2);
      }
    }

    // auras y áreas bajo las criaturas
    for (const w of this.weapons) {
      if (w.id === 'aura' && w.data.R) {
        const pulse = 1 + Math.sin(this.time * 4) * 0.03;
        c.fillStyle = 'rgba(120,60,200,0.22)';
        c.beginPath(); c.arc(P.x, P.y, w.data.R * pulse, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(200,120,255,0.55)';
        c.lineWidth = 1.5;
        c.stroke();
      }
    }
    for (const ef of this.effects) if (ef.type === 'meteor') this.drawEffect(ef);

    // gemas
    for (const g of this.gems) {
      const tier = g.v >= 20 ? 3 : g.v >= 5 ? 2 : g.v >= 2 ? 1 : 0;
      const col = GEM_COLORS[tier];
      const sz = 3 + tier;
      c.fillStyle = '#10101a';
      c.beginPath(); c.moveTo(g.x, g.y - sz - 1); c.lineTo(g.x + sz + 1, g.y); c.lineTo(g.x, g.y + sz + 1); c.lineTo(g.x - sz - 1, g.y); c.fill();
      c.fillStyle = col;
      c.beginPath(); c.moveTo(g.x, g.y - sz); c.lineTo(g.x + sz, g.y); c.lineTo(g.x, g.y + sz); c.lineTo(g.x - sz, g.y); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)';
      c.fillRect(g.x - 1, g.y - sz + 1, 1, 2);
    }
    for (const k of this.pickups) this.drawPickup(k);

    // entidades ordenadas por y (incluye árboles para dar profundidad)
    type D = { y: number; f: () => void };
    const draws: D[] = [];
    for (const d of decorList) {
      if (this.decor && (d.img === this.decor.tree || d.img === this.decor.crystal)) {
        draws.push({ y: d.y + d.img.height / 2, f: () => c.drawImage(d.img, d.x - d.img.width / 2, d.y - d.img.height / 2) });
      }
    }
    const visR2 = (Math.hypot(this.viewW, this.viewH) / 2 + 60) ** 2;
    for (const e of this.enemies) {
      if (dist2(e.x, e.y, camX, camY) > visR2) continue;
      draws.push({ y: e.y + e.size / 2, f: () => this.drawEnemy(e) });
    }
    draws.push({ y: P.y + 20, f: () => this.drawPlayer() });
    draws.sort((a, b) => a.y - b.y);
    draws.forEach((d) => d.f());

    // orbes
    for (const w of this.weapons) {
      if (w.id === 'orbs' && w.data.n) {
        for (let i = 0; i < w.data.n; i++) {
          const a = w.data.angle + (i * Math.PI * 2) / w.data.n;
          const ox = P.x + Math.cos(a) * w.data.R, oy = P.y + Math.sin(a) * w.data.R;
          c.fillStyle = 'rgba(255,240,150,0.35)';
          c.beginPath(); c.arc(ox, oy, 11, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fff6c0';
          c.beginPath(); c.arc(ox, oy, 6, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.fillRect(ox - 2, oy - 2, 2, 2);
        }
      }
    }

    for (const p of this.projs) this.drawProj(p);
    for (const ef of this.effects) if (ef.type !== 'meteor') this.drawEffect(ef);
    for (const p of this.particles) {
      c.globalAlpha = Math.max(0, p.life / p.max);
      c.fillStyle = p.color;
      c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    c.globalAlpha = 1;
    // textos
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const t of this.texts) {
      c.globalAlpha = Math.min(1, t.life * 3);
      c.font = `bold ${t.size}px "Silkscreen", monospace`;
      c.lineWidth = 2.5;
      c.strokeStyle = '#10101a';
      c.strokeText(t.text, t.x, t.y);
      c.fillStyle = t.color;
      c.fillText(t.text, t.x, t.y);
    }
    c.globalAlpha = 1;

    // indicador del jefe fuera de pantalla
    if (this.boss && !this.boss.dead) {
      const b = this.boss;
      const hw = this.viewW / 2 - 16, hh = this.viewH / 2 - 16;
      const dx = b.x - P.x, dy = b.y - P.y;
      if (Math.abs(dx) > hw || Math.abs(dy) > hh) {
        const k = Math.min(hw / Math.abs(dx || 1), hh / Math.abs(dy || 1));
        const ax = P.x + dx * k, ay = P.y + dy * k;
        const ang = Math.atan2(dy, dx);
        c.save();
        c.translate(ax, ay);
        c.rotate(ang);
        c.fillStyle = '#ff3a5a';
        c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.fill();
        c.restore();
      }
    }

    // pantalla: evolución, viñeta de daño y joystick
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (this.evolveT > 0) {
      const k = 1 - this.evolveT / 2.4;
      c.fillStyle = `rgba(255,255,255,${0.15 + k * 0.35})`;
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (P.hurt > 0) {
      c.fillStyle = `rgba(255,40,60,${P.hurt})`;
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    for (const ef of this.effects) {
      if (ef.type === 'flash') {
        c.globalAlpha = ef.life / ef.max * 0.7;
        c.fillStyle = ef.color;
        c.fillRect(0, 0, this.canvas.width, this.canvas.height);
        c.globalAlpha = 1;
      }
    }
    if (this.joy.active && !this.paused) {
      const d = this.dpr;
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy;
      const len = Math.hypot(dx, dy), m = Math.min(len, 50);
      const kx = len ? (dx / len) * m : 0, ky = len ? (dy / len) * m : 0;
      const rect = this.canvas.getBoundingClientRect();
      const ox = (this.joy.ox - rect.left) * d, oy = (this.joy.oy - rect.top) * d;
      c.fillStyle = 'rgba(255,255,255,0.15)';
      c.strokeStyle = 'rgba(255,255,255,0.5)';
      c.lineWidth = 2 * d;
      c.beginPath(); c.arc(ox, oy, 50 * d, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,210,63,0.85)';
      c.beginPath(); c.arc(ox + kx * d, oy + ky * d, 20 * d, 0, Math.PI * 2); c.fill();
    }
  }

  private drawShadow(x: number, y: number, w: number) {
    const c = this.ctx;
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.beginPath();
    c.ellipse(x, y, w, w * 0.35, 0, 0, Math.PI * 2);
    c.fill();
  }

  private drawPlayer() {
    const c = this.ctx;
    const P = this.player;
    const scale = [1.7, 2.0, 2.3, 2.6][P.stage];
    let spr = lineSprite(this.line, P.stage, this.cfg.shiny, P.path);
    // los sprites dibujados a mano (32 px) tienen más detalle: se muestran algo más grandes
    const size = 18 * scale * (spr.width > 18 ? 1.3 : 1);
    const color = ELEMENT_INFO[this.line.element].color;

    if (this.evolveT > 0 && this.evolveFrom) {
      // parpadeo entre forma anterior y nueva con silueta blanca
      const k = 1 - this.evolveT / 2.4;
      const freq = 4 + k * 26;
      const showNew = Math.sin(this.player.anim * freq) > 0;
      const src = showNew ? spr : this.evolveFrom;
      spr = this.evolveT > 0.3 ? getSilhouette(src, '#ffffff') : spr;
      // rayos de luz
      c.save();
      c.translate(P.x, P.y);
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6 + this.player.anim * 0.3);
        c.fillStyle = `rgba(255,255,255,${0.15 + k * 0.25})`;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(200, -10); c.lineTo(200, 10); c.fill();
      }
      c.restore();
    }

    // aura de etapa Mega
    if (P.stage >= 3) {
      const pulse = 0.5 + Math.sin(P.anim * 5) * 0.2;
      const grd = c.createRadialGradient(P.x, P.y, 4, P.x, P.y, size * 0.8);
      grd.addColorStop(0, color + 'aa');
      grd.addColorStop(1, color + '00');
      c.globalAlpha = pulse;
      c.fillStyle = grd;
      c.beginPath(); c.arc(P.x, P.y, size * 0.8, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
    }
    this.drawShadow(P.x, P.y + size * 0.42, size * 0.32);
    const bob = P.moving ? -Math.abs(Math.sin(P.anim * 11)) * 2.5 : Math.sin(P.anim * 3) * 0.8;
    const squash = P.moving ? 1 : 1 + Math.sin(P.anim * 3) * 0.03;
    if (P.iframes > 0 && Math.floor(P.anim * 20) % 2 === 0 && this.evolveT <= 0) c.globalAlpha = 0.5;
    c.save();
    c.translate(P.x, P.y + bob);
    if (P.flip) c.scale(-1, 1);
    c.drawImage(spr, -size / 2, -size / 2 - (squash - 1) * size, size, size * squash);
    if (P.hurt > 0) {
      c.globalAlpha = 0.6;
      c.drawImage(getSilhouette(spr, '#ff3a3a'), -size / 2, -size / 2, size, size);
    }
    c.restore();
    c.globalAlpha = 1;
    // barra de vida bajo el jugador
    const hpw = 26;
    c.fillStyle = '#10101a';
    c.fillRect(P.x - hpw / 2 - 1, P.y + size * 0.5 + 1, hpw + 2, 4);
    c.fillStyle = '#ff4a5a';
    c.fillRect(P.x - hpw / 2, P.y + size * 0.5 + 2, hpw * Math.max(0, P.hp / this.stats.maxHp), 2);
  }

  private drawEnemy(e: Enemy) {
    const c = this.ctx;
    const bob = Math.sin(e.anim * 8) * 1.2;
    this.drawShadow(e.x, e.y + e.size * 0.4, e.size * 0.3);
    if (e.kind !== 'normal') {
      const col = e.kind === 'boss' ? 'rgba(255,40,80,0.35)' : 'rgba(255,190,60,0.35)';
      c.fillStyle = col;
      c.beginPath(); c.arc(e.x, e.y, e.size * 0.55 + Math.sin(e.anim * 6) * 2, 0, Math.PI * 2); c.fill();
    }
    const flip = this.player.x < e.x;
    c.save();
    c.translate(e.x, e.y + bob);
    if (flip) c.scale(-1, 1);
    const ds = e.size * (e.sprite.width > 18 ? 1.3 : 1);
    c.drawImage(e.flash > 0 ? getSilhouette(e.sprite) : e.sprite, -ds / 2, -ds / 2, ds, ds);
    if (e.slowT > 0 && e.flash <= 0) {
      c.globalAlpha = 0.35;
      c.drawImage(getSilhouette(e.sprite, '#7ad8ff'), -ds / 2, -ds / 2, ds, ds);
      c.globalAlpha = 1;
    }
    c.restore();
    // marca de atributo (triángulo Vacuna/Datos/Virus)
    c.fillStyle = '#10101a';
    c.fillRect(e.x + e.size * 0.22 - 1, e.y - e.size * 0.45 - 1, 5, 5);
    c.fillStyle = ATTRIBUTE_INFO[e.attr].color;
    c.fillRect(e.x + e.size * 0.22, e.y - e.size * 0.45, 3, 3);
    if (e.kind === 'elite' && e.hp < e.maxHp) {
      c.fillStyle = '#10101a';
      c.fillRect(e.x - 15, e.y - e.size / 2 - 7, 30, 4);
      c.fillStyle = '#ffb03a';
      c.fillRect(e.x - 14, e.y - e.size / 2 - 6, 28 * (e.hp / e.maxHp), 2);
    }
  }

  private drawPickup(k: Pickup) {
    const c = this.ctx;
    const t = this.time;
    const bob = Math.sin(t * 5 + k.x) * 1.5;
    if (k.type === 'coin') {
      const r = k.big ? 6 : 4;
      c.fillStyle = '#10101a'; c.beginPath(); c.arc(k.x, k.y + bob, r + 1, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(k.x, k.y + bob, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff3a8'; c.fillRect(k.x - 1, k.y + bob - r + 1, 2, 2);
    } else if (k.type === 'heal') {
      c.fillStyle = '#10101a'; c.fillRect(k.x - 6, k.y - 5 + bob, 12, 10);
      c.fillStyle = '#ff6a6a'; c.fillRect(k.x - 5, k.y - 4 + bob, 10, 8);
      c.fillStyle = '#fff'; c.fillRect(k.x - 1, k.y - 3 + bob, 2, 6); c.fillRect(k.x - 3, k.y - 1 + bob, 6, 2);
    } else if (k.type === 'magnet') {
      c.fillStyle = '#10101a'; c.fillRect(k.x - 6, k.y - 6 + bob, 12, 12);
      c.fillStyle = '#ff4a4a'; c.fillRect(k.x - 5, k.y - 5 + bob, 4, 10);
      c.fillStyle = '#4a8aff'; c.fillRect(k.x + 1, k.y - 5 + bob, 4, 10);
      c.fillStyle = '#ddd'; c.fillRect(k.x - 5, k.y + 3 + bob, 10, 2);
    } else {
      const s = k.big ? 1.4 : 1;
      c.save(); c.translate(k.x, k.y + bob); c.scale(s, s);
      c.fillStyle = 'rgba(255,220,80,0.3)'; c.beginPath(); c.arc(0, 0, 14 + Math.sin(t * 6) * 2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#10101a'; c.fillRect(-9, -7, 18, 14);
      c.fillStyle = '#b8682a'; c.fillRect(-8, -6, 16, 12);
      c.fillStyle = '#ffd23f'; c.fillRect(-8, -2, 16, 2); c.fillRect(-2, -3, 4, 5);
      c.restore();
    }
  }

  private drawProj(p: Proj) {
    const c = this.ctx;
    switch (p.kind) {
      case 'fireball':
        c.fillStyle = '#10101a'; c.beginPath(); c.arc(p.x, p.y, p.r + 1.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ff5a2a'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.5, 0, Math.PI * 2); c.fill();
        break;
      case 'bubble':
        c.fillStyle = 'rgba(120,200,255,0.35)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#bfe8ff'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#ffffff'; c.fillRect(p.x - p.r * 0.5, p.y - p.r * 0.5, 2, 2);
        break;
      case 'frost': {
        const a = Math.atan2(p.vy, p.vx);
        c.save(); c.translate(p.x, p.y); c.rotate(a);
        c.fillStyle = '#10101a'; c.beginPath(); c.moveTo(13, 0); c.lineTo(0, -5); c.lineTo(-11, 0); c.lineTo(0, 5); c.fill();
        c.fillStyle = '#bff4ff'; c.beginPath(); c.moveTo(11, 0); c.lineTo(0, -3.5); c.lineTo(-9, 0); c.lineTo(0, 3.5); c.fill();
        c.fillStyle = '#ffffff'; c.fillRect(0, -1, 7, 1.5);
        c.restore();
        break;
      }
      case 'saw': {
        c.save(); c.translate(p.x, p.y); c.rotate(p.t * 18);
        c.fillStyle = '#10101a'; c.beginPath(); c.arc(0, 0, p.r + 1, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c8d0dc';
        for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-2, -p.r - 1, 4, 5); }
        c.beginPath(); c.arc(0, 0, p.r - 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ff6a3a'; c.beginPath(); c.arc(0, 0, p.r * 0.35, 0, Math.PI * 2); c.fill();
        c.restore();
        break;
      }
      case 'tornado': {
        for (let i = 0; i < 5; i++) {
          const yy = p.y + p.r * 0.6 - i * p.r * 0.35;
          const ww = p.r * (0.35 + i * 0.18);
          const off = Math.sin(p.t * 12 + i) * 3;
          c.fillStyle = i % 2 ? 'rgba(200,255,230,0.55)' : 'rgba(130,240,190,0.55)';
          c.beginPath(); c.ellipse(p.x + off, yy, ww, ww * 0.35, 0, 0, Math.PI * 2); c.fill();
        }
        break;
      }
      case 'stinger': {
        const a = Math.atan2(p.vy, p.vx);
        c.save(); c.translate(p.x, p.y); c.rotate(a);
        c.fillStyle = '#10101a'; c.fillRect(-6, -2, 12, 4);
        c.fillStyle = '#ffd23f'; c.fillRect(-5, -1, 6, 2);
        c.fillStyle = '#2a2a2a'; c.fillRect(1, -1, 4, 2);
        c.restore();
        break;
      }
    }
  }

  private drawEffect(ef: Effect) {
    const c = this.ctx;
    const k = ef.life / ef.max;
    switch (ef.type) {
      case 'ring': {
        c.globalAlpha = k;
        c.strokeStyle = ef.color;
        c.lineWidth = 4 * k + 1;
        c.beginPath(); c.arc(ef.x, ef.y, (ef.r ?? 50) * (1 - k * 0.9), 0, Math.PI * 2); c.stroke();
        c.globalAlpha = 1;
        break;
      }
      case 'explosion': {
        const r = (ef.r ?? 30) * (1 - k * 0.5);
        c.globalAlpha = k;
        c.fillStyle = ef.color;
        c.beginPath(); c.arc(ef.x, ef.y, r, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(ef.x, ef.y, r * 0.45 * k, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1;
        break;
      }
      case 'bolt': {
        const pts = ef.pts!;
        c.globalAlpha = k;
        for (const [col, w] of [['#5a4aff', 5], [ef.color, 2.5], ['#ffffff', 1]] as [string, number][]) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(pts[0], pts[1]);
          for (let i = 2; i < pts.length; i += 2) {
            const mx = (pts[i - 2] + pts[i]) / 2 + rand(-8, 8), my = (pts[i - 1] + pts[i + 1]) / 2 + rand(-8, 8);
            c.lineTo(mx, my);
            c.lineTo(pts[i], pts[i + 1]);
          }
          c.stroke();
        }
        c.globalAlpha = 1;
        break;
      }
      case 'slash': {
        c.save();
        c.translate(ef.x, ef.y);
        c.rotate(ef.dir ?? 0);
        c.globalAlpha = k;
        const w = ef.w ?? 100, h = ef.r ?? 26;
        c.fillStyle = '#2a6a1a';
        c.beginPath(); c.ellipse(0, 0, w / 2, h / 2 * k + 2, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = ef.color;
        c.beginPath(); c.ellipse(0, 0, w / 2 - 2, h / 2 * k, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#e8ffd0';
        c.fillRect(-w / 2 + 6, -1, w - 12, 2);
        c.restore();
        c.globalAlpha = 1;
        break;
      }
      case 'meteor': {
        const r = ef.r ?? 40;
        c.fillStyle = `rgba(255,80,200,${0.15 + (1 - k) * 0.25})`;
        c.beginPath(); c.ellipse(ef.x, ef.y, r * (1 - k * 0.5), r * 0.5 * (1 - k * 0.5), 0, 0, Math.PI * 2); c.fill();
        const fy = ef.y - k * 220, fx = ef.x + k * 90;
        c.fillStyle = 'rgba(255,200,255,0.5)';
        c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 40, fy - 90); c.lineTo(fx + 12, fy - 4); c.fill();
        c.fillStyle = '#10101a'; c.beginPath(); c.arc(fx, fy, 10, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ff8af5'; c.beginPath(); c.arc(fx, fy, 8, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffd0ff'; c.fillRect(fx - 3, fy - 4, 3, 3);
        break;
      }
      default:
        break;
    }
  }
}
