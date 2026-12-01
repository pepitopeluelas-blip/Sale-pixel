import { useEffect, useState } from 'react';
import { LINES, RARITY_INFO, RARITY_ORDER, SHINY_RATE, type Line, type Rarity } from '../game/data';
import { getSave, updateSave, useSave } from '../game/save';
import { audio } from '../game/audio';
import { Coin, Sprite, eggUrl, fmtNum } from './common';

const COST_1 = 250;
const COST_10 = 2250;
const PITY = 70;

interface Pull { line: Line; shiny: boolean; isNew: boolean; refund: number }

function rollRarity(): Rarity {
  let r = Math.random() * 100;
  for (const k of RARITY_ORDER) {
    r -= RARITY_INFO[k].rate;
    if (r <= 0) return k;
  }
  return 'comun';
}

function doPulls(n: number): Pull[] {
  const save = getSave();
  let pity = save.pity;
  const rarities: Rarity[] = [];
  for (let i = 0; i < n; i++) {
    pity++;
    let r = rollRarity();
    if (pity >= PITY) r = 'legendaria';
    if (r === 'legendaria') pity = 0;
    rarities.push(r);
  }
  if (n === 10 && !rarities.some((r) => r === 'epica' || r === 'legendaria')) rarities[9] = 'epica';

  const owned = structuredClone(save.owned);
  const pulls: Pull[] = rarities.map((r) => {
    const pool = LINES.filter((l) => l.rarity === r);
    const line = pool[Math.floor(Math.random() * pool.length)];
    const shiny = Math.random() * 100 < SHINY_RATE;
    const prev = owned[line.id];
    const isNew = !prev || (shiny && !prev.shiny);
    const refund = isNew ? 0 : RARITY_INFO[r].dupCoins;
    owned[line.id] = { count: (prev?.count ?? 0) + 1, shiny: (prev?.shiny ?? false) || shiny };
    return { line, shiny, isNew, refund };
  });

  updateSave((d) => {
    d.coins -= n === 10 ? COST_10 : COST_1 * n;
    d.coins += pulls.reduce((s, p) => s + p.refund, 0);
    d.owned = owned;
    d.pity = pity;
    d.eggsOpened += n;
  });
  return pulls;
}

export function Gacha({ back }: { back: () => void }) {
  const save = useSave();
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [phase, setPhase] = useState<'egg' | 'cards'>('egg');
  const ownedCount = Object.keys(save.owned).length;

  const best = pulls ? RARITY_ORDER.find((r) => pulls.some((p) => p.line.rarity === r)) ?? 'comun' : 'comun';

  const pull = (n: number) => {
    const cost = n === 10 ? COST_10 : COST_1;
    if (getSave().coins < cost) return;
    audio.play('crack');
    setPulls(doPulls(n));
    setPhase('egg');
  };

  useEffect(() => {
    if (!pulls || phase !== 'egg') return;
    const t1 = window.setTimeout(() => audio.play('crack'), 600);
    const t2 = window.setTimeout(() => {
      setPhase('cards');
      audio.play(best === 'legendaria' || best === 'epica' ? 'legend' : 'reveal');
    }, 1400);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [pulls, phase, best]);

  return (
    <div className="screen">
      <div className="panel">
        <div className="panel-head">
          <h2>Incubadora</h2>
          <span className="spacer" />
          <button className="btn" onClick={back}>Volver</button>
        </div>
        <div className="scroll">
          <div className="egg-stage">
            <div>
              <h3>Digi-huevos del Archivo Primigenio</h3>
              <p>Cada huevo contiene una de las {LINES.length} especies del Mundo Digital. ¡Las legendarias esperan!</p>
              <p className="muted" style={{ marginTop: 8 }}>Tienes {ownedCount} de {LINES.length} · ✨ {Object.values(save.owned).filter((o) => o.shiny).length} variantes</p>
            </div>
            <div className="egg-showcase">
              <img className="px" src={eggUrl('#c84aff', '#ffd23f')} alt="" />
              <img className="px" src={eggUrl('#4a9aff')} alt="" style={{ width: 96 }} />
              <img className="px" src={eggUrl('#ffc93a', '#ff6a3a')} alt="" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, margin: '14px 0' }}>
            <button className="btn primary big" disabled={save.coins < COST_1} onClick={() => pull(1)}>
              Incubar ×1 · <Coin /> {COST_1}
            </button>
            <button className="btn primary big" disabled={save.coins < COST_10} onClick={() => pull(10)}>
              Incubar ×10 · <Coin /> {fmtNum(COST_10)}
            </button>
          </div>
          <p className="muted">Huevos sin legendaria: {save.pity} / {PITY} · Huevos abiertos: {save.eggsOpened}</p>

          <div className="panel" style={{ padding: 16, marginTop: 10 }}>
            <h3 style={{ marginTop: 0 }}>Probabilidades</h3>
            <table className="rates">
              <tbody>
                {RARITY_ORDER.map((r) => (
                  <tr key={r}>
                    <td style={{ color: RARITY_INFO[r].color }}>● {RARITY_INFO[r].name}</td>
                    <td>{RARITY_INFO[r].rate}% · {LINES.filter((l) => l.rarity === r).length}</td>
                  </tr>
                ))}
                <tr><td>✨ Variante de color</td><td>{SHINY_RATE}%</td></tr>
              </tbody>
            </table>
            <div className="notes" style={{ marginTop: 10 }}>
              · La incubación ×10 garantiza al menos una Épica.<br />
              · A los {PITY} huevos sin Legendaria, el siguiente lo es.<br />
              · Los repetidos se convierten en Bits. Las variantes no se repiten.<br />
              · Los Bits se consiguen jugando: monedas en el campo, tiempo sobrevivido, enemigos derrotados y jefes.
            </div>
          </div>
        </div>
      </div>

      {pulls && (
        <div className="reveal-wrap" onClick={() => phase === 'egg' && setPhase('cards')}>
          {phase === 'egg' ? (
            <>
              <img className="egg-big" src={eggUrl(RARITY_INFO[best].color, '#ffffff')} alt="" />
              <p className="muted">¡El huevo se está abriendo! (toca para saltar)</p>
            </>
          ) : (
            <>
              <div className="reveal-grid">
                {pulls.map((p, i) => (
                  <div key={i} className="reveal-card" style={{ borderColor: RARITY_INFO[p.line.rarity].color, animationDelay: `${i * 0.08}s` }}>
                    <Sprite line={p.line} shiny={p.shiny} size={80} />
                    <div><b>{p.line.forms[0].name}</b>{p.shiny && ' ✨'}</div>
                    <small style={{ color: RARITY_INFO[p.line.rarity].color }}>{RARITY_INFO[p.line.rarity].name}</small>
                    <div className="new">{p.isNew ? '¡NUEVO!' : <span className="muted">+{p.refund} Bits</span>}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn" onClick={() => setPulls(null)}>Cerrar</button>
                <button className="btn primary" disabled={save.coins < (pulls.length === 10 ? COST_10 : COST_1)} onClick={() => pull(pulls.length)}>
                  Otra vez ×{pulls.length}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
