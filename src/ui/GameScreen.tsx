import { useEffect, useRef, useState } from 'react';
import { DIFFICULTY_INFO, ELEMENT_INFO, LINE_BY_ID, PASSIVES, STAGES, WEAPONS, formAt, ultimateName, type Difficulty, type Path } from '../game/data';
import { Game, type HudState, type LevelOption, type RunResult } from '../game/engine';
import { updateSave, useSave } from '../game/save';
import { audio } from '../game/audio';
import { Coin, Sprite, fmtNum, fmtTime } from './common';
import { SettingsModal } from './Settings';

interface Toast { id: number; msg: string; color: string }

export function GameScreen({ difficulty, exit }: { difficulty: Difficulty; exit: () => void }) {
  const save = useSave();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState | null>(null);
  const [levelUp, setLevelUp] = useState<{ opts: LevelOption[]; rerolls: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [settings, setSettings] = useState(false);
  const [evo, setEvo] = useState<{ from: string; to: string; stage: string; key: number } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [evoChoice, setEvoChoice] = useState<{ path: Path; name: string; label: string; desc: string }[] | null>(null);

  const lineId = save.partner!;
  const shiny = save.partnerShiny;
  const line = LINE_BY_ID[lineId];

  useEffect(() => {
    const canvas = canvasRef.current!;
    let tid = 0;
    const g = new Game(canvas, { lineId, shiny, difficulty }, {
      onHud: setHud,
      onLevelUp: (opts, rerolls) => setLevelUp({ opts, rerolls }),
      onEvolve: (info) => setEvo({ ...info, key: Date.now() }),
      onEvoChoice: setEvoChoice,
      onToast: (msg, color = '#ffffff') => {
        const id = ++tid;
        setToasts((t) => [...t.slice(-3), { id, msg, color }]);
        window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
      },
      onEnd: (r) => {
        setResult(r);
        updateSave((d) => {
          d.coins += r.coins;
          d.stats.runs++;
          d.stats.totalKills += r.kills;
          d.stats.bestTime = Math.max(d.stats.bestTime, r.time);
          d.stats.bestLevel = Math.max(d.stats.bestLevel, r.level);
          d.bestStage[r.lineId] = Math.max(d.bestStage[r.lineId] ?? 0, r.stage);
          if (r.won) d.stats.wins[r.difficulty] = true;
          r.forms.forEach((f) => { d.seen[f] = true; });
        });
      },
    });
    gameRef.current = g;
    if (import.meta.env.DEV) (window as unknown as { __game: Game }).__game = g;
    return () => {
      g.destroy();
      gameRef.current = null;
      audio.playMusic('menu');
    };
  }, [lineId, shiny, difficulty]);

  useEffect(() => {
    gameRef.current?.setPaused(paused || settings);
  }, [paused, settings]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (result) return;
      if (evoChoice) return;
      if (levelUp) {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= levelUp.opts.length) choose(levelUp.opts[n - 1]);
        return;
      }
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') setPaused((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const choose = (o: LevelOption) => {
    audio.play('click');
    setLevelUp(null);
    gameRef.current?.choose(o);
  };

  const color = ELEMENT_INFO[line.element].color;

  return (
    <div className="game-wrap">
      <canvas ref={canvasRef} />
      {hud && (
        <div className="hud">
          <div className="xpbar">
            <div style={{ width: `${(hud.xp / hud.xpNeed) * 100}%` }} />
            <span>Nv. {hud.level}</span>
          </div>
          <div className="hud-left">
            <div className="portrait" style={{ borderColor: color }}><Sprite line={line} stage={hud.stage} path={hud.path} shiny={shiny} size={50} /></div>
            <div>
              <div className="hud-name">{hud.formName}<small>{STAGES[hud.stage]}</small></div>
              <div className="hpbar"><div style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }} /></div>
              <small className="muted">{Math.ceil(hud.hp)} / {hud.maxHp}</small>
            </div>
          </div>
          <div className="timer">{fmtTime(hud.time)}</div>
          <div className="hud-right">
            <span className="pill">💀 {fmtNum(hud.kills)}</span>
            <span className="pill"><Coin size={14} /> {hud.coins}</span>
            <button className="icon-btn" onClick={() => setPaused(true)} title="Pausa">⏸</button>
          </div>
          {hud.boss && (
            <div className="bossbar">
              <b>{hud.boss.name}</b>
              <div className="bar"><div style={{ width: `${(hud.boss.hp / hud.boss.max) * 100}%` }} /></div>
            </div>
          )}
          <div className="slots">
            <div className="line">
              {hud.weapons.map((w) => (
                <div className="slot" key={w.id} title={w.id === line.signature ? line.sigName : WEAPONS[w.id].name}>{WEAPONS[w.id].icon}<b>{w.level}</b></div>
              ))}
            </div>
            <div className="line">
              {hud.passives.map((p) => (
                <div className="slot" key={p.id} title={PASSIVES[p.id].name} style={{ width: 32, height: 32, fontSize: 15 }}>{PASSIVES[p.id].icon}<b>{p.level}</b></div>
              ))}
            </div>
          </div>
          <button
            className={'ult ' + (hud.ultUnlocked && hud.ultReady >= 1 ? 'ready' : '')}
            onClick={() => gameRef.current?.useUltimate()}
            title="Ataque especial (Espacio)"
          >
            <div className="fill" style={{ height: `${hud.ultReady * 100}%`, background: color }} />
            <span>{hud.ultUnlocked ? ultimateName(line, hud.stage, hud.path) : '🔒 Campeón'}</span>
          </button>
          <div className="toasts">
            {toasts.map((t) => <div className="toast" key={t.id} style={{ color: t.color }}>{t.msg}</div>)}
          </div>
          {evo && (
            <div className="evo-banner" key={evo.key} onAnimationEnd={() => setEvo(null)}>
              {evo.from} digievoluciona a… ¡{evo.to}!
              <small>Etapa {evo.stage}</small>
            </div>
          )}
        </div>
      )}

      {levelUp && !result && (
        <div className="modal-back">
          <div className="panel levelup">
            <h2>¡Subes de nivel!</h2>
            <p className="center muted" style={{ margin: 0 }}>Elige una mejora</p>
            <div className="options">
              {levelUp.opts.map((o, i) => (
                <button className="option" key={i} onClick={() => choose(o)} autoFocus={i === 0}>
                  <span className="oi">{o.icon}</span>
                  <div>
                    <h4>
                      {o.name} {o.kind === 'weapon' || o.kind === 'passive' ? <span className="muted">Nv. {o.level}</span> : null}
                      {o.isNew && <span className="new">¡NUEVO!</span>}
                    </h4>
                    <p>{o.desc}</p>
                  </div>
                  <span className="kbd">{i + 1}</span>
                </button>
              ))}
            </div>
            {levelUp.rerolls > 0 && (
              <div className="center">
                <button className="btn" onClick={() => gameRef.current?.reroll()}>🔄 Recompilar opciones ({levelUp.rerolls})</button>
              </div>
            )}
          </div>
        </div>
      )}

      {evoChoice && !result && hud && (
        <div className="modal-back">
          <div className="panel levelup">
            <h2>¡Digievolución!</h2>
            <p className="center muted" style={{ margin: 0 }}>{hud.formName} puede digievolucionar por dos caminos. Elige uno:</p>
            <div className="evo-choice">
              {evoChoice.map((o) => (
                <button
                  key={o.path}
                  className={'option ' + (o.path === 'alt' ? 'dark' : '')}
                  onClick={() => { audio.play('click'); setEvoChoice(null); gameRef.current?.chooseEvo(o.path); }}
                >
                  <Sprite line={line} stage={hud.stage + 1} path={o.path} shiny={shiny} size={96} />
                  <h4>{o.name}</h4>
                  <small style={{ color: o.path === 'alt' ? '#ff8aa0' : 'var(--yellow)' }}>{o.label}</small>
                  <p>{o.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {paused && !result && !settings && (
        <div className="modal-back">
          <div className="panel modal" style={{ width: 'min(460px, 100%)' }}>
            <h2 className="center" style={{ fontFamily: 'var(--font-title)', margin: '0 0 6px' }}>Pausa</h2>
            <p className="center muted">{DIFFICULTY_INFO[difficulty].name} · {fmtTime(hud?.time ?? 0)}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button className="btn primary big" onClick={() => setPaused(false)}>Continuar</button>
              <button className="btn" onClick={() => setSettings(true)}>Ajustes</button>
              <button className="btn" onClick={() => { setPaused(false); gameRef.current?.quit(); }}>Rendirse</button>
            </div>
          </div>
        </div>
      )}
      {settings && <SettingsModal close={() => setSettings(false)} />}

      {result && (
        <div className="modal-back">
          <div className="panel modal" style={{ width: 'min(620px, 100%)' }}>
            <h2 className="center" style={{ fontFamily: 'var(--font-title)', color: result.won ? 'var(--yellow)' : '#ff8aa0', margin: 0 }}>
              {result.won ? '¡VICTORIA!' : 'Fin de la partida'}
            </h2>
            <div className="center" style={{ marginTop: 8 }}>
              <Sprite line={line} stage={result.stage} path={result.path} shiny={shiny} size={110} />
              <div>{formAt(line, result.stage, result.path).name} · {STAGES[result.stage]}</div>
            </div>
            <div className="result-stats">
              <div><b>{fmtTime(result.time)}</b><span>Tiempo</span></div>
              <div><b>{result.level}</b><span>Nivel</span></div>
              <div><b>{fmtNum(result.kills)}</b><span>Derrotados</span></div>
              <div><b>+{fmtNum(result.coins)}</b><span>Bits ganados</span></div>
            </div>
            {result.won && result.difficulty !== 'pesadilla' && (
              <p className="center" style={{ color: 'var(--yellow)' }}>¡Has desbloqueado la dificultad {result.difficulty === 'normal' ? 'Difícil' : 'Pesadilla'}!</p>
            )}
            <button className="btn primary big" onClick={exit}>Volver al menú</button>
          </div>
        </div>
      )}
    </div>
  );
}
