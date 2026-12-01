// Editor de sprites pixel art (32×32). El jugador dibuja sus propios sprites
// y se usan en la partida, el Digivice y los Digihuevos.
import { useEffect, useRef, useState } from 'react';
import { EDITOR_SIZE as N, deleteCustomSprite, hasEditorSprite, saveCustomSprite } from '../game/customSprites';
import { shade } from '../game/sprites';

type Tool = 'pencil' | 'eraser' | 'fill' | 'picker';
const OUTLINE = '#1a1220';
const PALETTE = [
  '#1a1220', '#4a4e5a', '#8a90a0', '#c8ccd8', '#ffffff',
  '#fff3a0', '#ffd84a', '#f5a623', '#e8701a', '#c8481a',
  '#ff4a4a', '#b8202a', '#6a1a1a', '#f5d0b0', '#c8905a',
  '#7a4a2a', '#a8f088', '#4ab84a', '#2a6a2a', '#a8e0ff',
  '#3a8aff', '#2a3a9a', '#c08aff', '#6a3aa8', '#ff9ac8',
];

type Grid = string[]; // '' = transparente

function gridFromCanvas(src: HTMLCanvasElement | null): Grid {
  const g: Grid = new Array(N * N).fill('');
  if (!src) return g;
  const cv = document.createElement('canvas');
  cv.width = N;
  cv.height = N;
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  if (src.width <= N && src.height <= N) {
    // centrado y apoyado abajo, sin escalar
    ctx.drawImage(src, Math.floor((N - src.width) / 2), N - src.height - 1);
  } else {
    const k = Math.min(N / src.width, N / src.height);
    const w = Math.round(src.width * k), h = Math.round(src.height * k);
    ctx.drawImage(src, Math.floor((N - w) / 2), N - h, w, h);
  }
  const d = ctx.getImageData(0, 0, N, N).data;
  for (let i = 0; i < N * N; i++) {
    if (d[i * 4 + 3] < 128) continue;
    g[i] = '#' + [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  return g;
}

function gridToCanvas(g: Grid, scale = 1): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = N * scale;
  cv.height = N * scale;
  const ctx = cv.getContext('2d')!;
  g.forEach((c, i) => {
    if (!c) return;
    ctx.fillStyle = c;
    ctx.fillRect((i % N) * scale, Math.floor(i / N) * scale, scale, scale);
  });
  return cv;
}

export function SpriteEditor({ name, current, close }: { name: string; current: HTMLCanvasElement; close: () => void }) {
  const [grid, setGrid] = useState<Grid>(() => gridFromCanvas(current));
  const [color, setColor] = useState('#f5a623');
  const [tool, setTool] = useState<Tool>('pencil');
  const [mirror, setMirror] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const undo = useRef<Grid[]>([]);
  const drawing = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cell = Math.max(8, Math.floor(Math.min(window.innerHeight * 0.62, window.innerWidth * 0.9, 560) / N));

  // dibujar el lienzo
  useEffect(() => {
    const cv = canvasRef.current!;
    cv.width = N * cell;
    cv.height = N * cell;
    const ctx = cv.getContext('2d')!;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const c = grid[y * N + x];
        ctx.fillStyle = c || ((x + y) % 2 ? '#2a3466' : '#24305c');
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    if (showGrid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= N; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell + 0.5, 0); ctx.lineTo(i * cell + 0.5, N * cell); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell + 0.5); ctx.lineTo(N * cell, i * cell + 0.5); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,210,63,0.25)';
      ctx.beginPath(); ctx.moveTo((N / 2) * cell + 0.5, 0); ctx.lineTo((N / 2) * cell + 0.5, N * cell); ctx.stroke();
    }
  }, [grid, cell, showGrid]);

  const pushUndo = () => {
    undo.current.push(grid.slice());
    if (undo.current.length > 60) undo.current.shift();
  };

  const apply = (g: Grid, x: number, y: number): Grid => {
    const i = y * N + x;
    if (tool === 'picker') {
      if (g[i]) setColor(g[i]);
      setTool('pencil');
      return g;
    }
    if (tool === 'fill') {
      const target = g[i];
      const val = color;
      if (target === val) return g;
      const out = g.slice();
      const stack = [i];
      while (stack.length) {
        const j = stack.pop()!;
        if (out[j] !== target) continue;
        out[j] = val;
        const jx = j % N, jy = Math.floor(j / N);
        if (jx > 0) stack.push(j - 1);
        if (jx < N - 1) stack.push(j + 1);
        if (jy > 0) stack.push(j - N);
        if (jy < N - 1) stack.push(j + N);
      }
      return out;
    }
    const val = tool === 'eraser' ? '' : color;
    const out = g.slice();
    out[i] = val;
    if (mirror) out[y * N + (N - 1 - x)] = val;
    return out;
  };

  const posOf = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * N);
    const y = Math.floor(((e.clientY - r.top) / r.height) * N);
    return x >= 0 && y >= 0 && x < N && y < N ? [x, y] : null;
  };

  const onDown = (e: React.PointerEvent) => {
    const p = posOf(e);
    if (!p) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    pushUndo();
    drawing.current = tool === 'pencil' || tool === 'eraser';
    setGrid((g) => apply(g, p[0], p[1]));
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = posOf(e);
    if (p) setGrid((g) => apply(g, p[0], p[1]));
  };
  const onUp = () => { drawing.current = false; };

  const transform = (fn: (g: Grid) => Grid) => {
    pushUndo();
    setGrid((g) => fn(g));
  };

  const autoOutline = (g: Grid): Grid => {
    const out = g.slice();
    const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && g[y * N + x] && g[y * N + x] !== OUTLINE;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (g[y * N + x]) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) out[y * N + x] = OUTLINE;
    }
    return out;
  };
  const autoShade = (g: Grid): Grid => {
    const out = g.slice();
    const edge = (x: number, y: number) => x < 0 || y < 0 || x >= N || y >= N || !g[y * N + x] || g[y * N + x] === OUTLINE;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = g[y * N + x];
      if (!c || c === OUTLINE) continue;
      if (edge(x, y - 1) || edge(x - 1, y - 1)) out[y * N + x] = shade(c, 0.28);
      else if (edge(x, y + 1) || edge(x + 1, y)) out[y * N + x] = shade(c, -0.28);
    }
    return out;
  };
  const flip = (g: Grid): Grid => g.map((_, i) => g[Math.floor(i / N) * N + (N - 1 - (i % N))]);

  const importPng = (f: File) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      cv.getContext('2d')!.drawImage(img, 0, 0);
      transform(() => gridFromCanvas(cv));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  const exportPng = () => {
    const a = document.createElement('a');
    a.href = gridToCanvas(grid, 1).toDataURL('image/png');
    a.download = `${name.toLowerCase()}.png`;
    a.click();
  };
  const save = () => {
    if (!grid.some(Boolean)) return alert('El sprite está vacío.');
    saveCustomSprite(name, gridToCanvas(grid, 1));
    close();
  };

  const preview = gridToCanvas(grid, 4).toDataURL();

  return (
    <div className="modal-back" style={{ zIndex: 60 }}>
      <div className="panel modal editor" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h2>Sprite: {name}</h2>
          <span className="spacer" />
          <button className="btn" onClick={close}>Cerrar</button>
        </div>
        <div className="editor-body">
          <div>
            <canvas
              ref={canvasRef}
              className="editor-canvas"
              style={{ width: N * cell, height: N * cell, cursor: tool === 'picker' ? 'copy' : 'crosshair' }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
          </div>
          <div className="editor-side">
            <div className="chips">
              {([['pencil', '✏️ Lápiz'], ['eraser', '🧽 Goma'], ['fill', '🪣 Cubo'], ['picker', '💧 Cuentagotas']] as [Tool, string][]).map(([t, l]) => (
                <button key={t} className={'chip ' + (tool === t ? 'on' : '')} onClick={() => setTool(t)}>{l}</button>
              ))}
              <button className={'chip ' + (mirror ? 'on' : '')} onClick={() => setMirror(!mirror)}>🪞 Simetría</button>
              <button className={'chip ' + (showGrid ? 'on' : '')} onClick={() => setShowGrid(!showGrid)}># Cuadrícula</button>
            </div>
            <div className="swatches">
              {PALETTE.map((c) => (
                <button key={c} className={'swatch ' + (c === color ? 'on' : '')} style={{ background: c }} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pencil'); }} />
              ))}
              <label className="swatch custom" title="Otro color">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </label>
            </div>
            <div className="chips">
              <button className="chip" onClick={() => transform(autoOutline)}>⬛ Contorno auto</button>
              <button className="chip" onClick={() => transform(autoShade)}>🌗 Sombreado auto</button>
              <button className="chip" onClick={() => transform(flip)}>↔️ Voltear</button>
              <button className="chip" onClick={() => { const u = undo.current.pop(); if (u) setGrid(u); }}>↩️ Deshacer</button>
              <button className="chip" onClick={() => transform(() => new Array(N * N).fill(''))}>🗑️ Limpiar</button>
            </div>
            <div className="chips">
              <button className="chip" onClick={() => fileRef.current?.click()}>📂 Importar PNG</button>
              <button className="chip" onClick={exportPng}>💾 Exportar PNG</button>
              {hasEditorSprite(name) && (
                <button className="chip" onClick={() => { if (confirm('¿Volver al sprite original?')) { deleteCustomSprite(name); close(); } }}>♻️ Original</button>
              )}
              <input ref={fileRef} type="file" accept="image/png,image/gif,image/webp" hidden onChange={(e) => e.target.files?.[0] && importPng(e.target.files[0])} />
            </div>
            <div className="editor-preview">
              <img className="px" src={preview} width={128} height={128} alt="" />
              <img className="px" src={preview} width={64} height={64} alt="" />
              <img className="px" src={preview} width={32} height={32} alt="" />
            </div>
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              Dibuja al Digimon <b>mirando a la derecha</b>. Consejo: rellena las formas con colores planos,
              pulsa <b>Contorno auto</b> y después <b>Sombreado auto</b> para el estilo con borde negro, luces y sombras.
            </p>
            <button className="btn primary big" onClick={save}>Guardar sprite</button>
          </div>
        </div>
      </div>
    </div>
  );
}
