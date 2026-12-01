import { useMemo } from 'react';
import { LINE_BY_ID, type Line, type Path } from '../game/data';
import { useSpriteVersion } from '../game/customSprites';
import { lineSprite, shade, spriteDataUrl } from '../game/sprites';
import { audio } from '../game/audio';
import { updateSave, useSave } from '../game/save';

export function Sprite({ line, stage = 0, shiny = false, path = 'main', size = 72, locked = false, className }: {
  line: Line; stage?: number; shiny?: boolean; path?: Path; size?: number; locked?: boolean; className?: string;
}) {
  const v = useSpriteVersion();
  const src = useMemo(
    () => spriteDataUrl(lineSprite(line, stage, shiny, path), 4, locked),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [line, stage, shiny, path, locked, v],
  );
  return <img className={'px ' + (className ?? '')} src={src} width={size} height={size} alt={locked ? '???' : line.forms[stage].name} draggable={false} />;
}

const eggCache = new Map<string, string>();
/** Huevo pixel-art generado con manchas del color indicado. */
export function eggUrl(color: string, spots = '#ffffff'): string {
  const key = color + spots;
  const hit = eggCache.get(key);
  if (hit) return hit;
  const W = 16, H = 20, S = 6;
  const cv = document.createElement('canvas');
  cv.width = W * S;
  cv.height = H * S;
  const c = cv.getContext('2d')!;
  const inside = (x: number, y: number) => {
    const nx = (x + 0.5 - W / 2) / (W / 2 - 1);
    const ny = (y + 0.5 - H * 0.58) / (y < H * 0.58 ? H * 0.55 : H * 0.42);
    return nx * nx + ny * ny <= 1;
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let col: string | null = null;
      if (inside(x, y)) {
        const edge = !inside(x + 1, y) || !inside(x, y + 1);
        const top = !inside(x - 1, y) || !inside(x, y - 1);
        col = edge ? shade(color, -0.3) : top ? shade(color, 0.35) : color;
        if ((x * 7 + y * 13) % 17 === 0 || ((x - 5) ** 2 + (y - 12) ** 2 < 3) || ((x - 10) ** 2 + (y - 7) ** 2 < 2)) col = spots;
      } else if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) {
        col = '#10101a';
      }
      if (col) {
        c.fillStyle = col;
        c.fillRect(x * S, y * S, S, S);
      }
    }
  }
  c.fillStyle = 'rgba(255,255,255,0.8)';
  c.fillRect(4 * S, 5 * S, S, 2 * S);
  const url = cv.toDataURL();
  eggCache.set(key, url);
  return url;
}

export function fmtTime(t: number) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function fmtNum(n: number) {
  return Math.floor(n).toLocaleString('es-ES');
}

export function Coin({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="0" width="4" height="8" fill="#10101a" />
      <rect x="0" y="2" width="8" height="4" fill="#10101a" />
      <rect x="1" y="1" width="6" height="6" fill="#10101a" />
      <rect x="2" y="1" width="4" height="6" fill="#ffc93a" />
      <rect x="1" y="2" width="6" height="4" fill="#ffc93a" />
      <rect x="3" y="2" width="2" height="4" fill="#f5a623" />
      <rect x="2" y="2" width="1" height="1" fill="#fff3a8" />
    </svg>
  );
}

export function TopBar({ onSettings }: { onSettings: () => void }) {
  const save = useSave();
  const partner = save.partner ? LINE_BY_ID[save.partner] : null;
  const toggleMute = () => {
    updateSave((d) => { d.settings.muted = !d.settings.muted; });
    audio.applySettings();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };
  return (
    <div className="topbar">
      <div className="logo">
        <h1>DigiSurvivor</h1>
        <small>MUNDO DIGITAL</small>
      </div>
      <span className="pill"><Coin /> {fmtNum(save.coins)}</span>
      {partner && (
        <span className="pill" style={{ paddingLeft: 4 }}>
          <Sprite line={partner} shiny={save.partnerShiny} size={30} /> {partner.forms[0].name}
        </span>
      )}
      <button className="icon-btn" onClick={toggleMute} title="Sonido">{save.settings.muted ? '🔇' : '🔊'}</button>
      <button className="icon-btn" onClick={fullscreen} title="Pantalla completa">⛶</button>
      <button className="icon-btn" onClick={onSettings} title="Ajustes">⚙️</button>
    </div>
  );
}
