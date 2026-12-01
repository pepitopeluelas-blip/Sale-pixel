import { META_UPGRADES, metaCost } from '../game/data';
import { getSave, updateSave, useSave } from '../game/save';
import { audio } from '../game/audio';
import { Coin, fmtNum } from './common';

export function Upgrades({ back }: { back: () => void }) {
  const save = useSave();
  const buy = (id: string) => {
    const u = META_UPGRADES.find((x) => x.id === id)!;
    const lv = getSave().upgrades[id] ?? 0;
    if (lv >= u.max) return;
    const cost = metaCost(u, lv);
    if (getSave().coins < cost) return;
    updateSave((d) => {
      d.coins -= cost;
      d.upgrades[id] = lv + 1;
    });
    audio.play('levelup');
  };
  const refund = () => {
    let total = 0;
    for (const u of META_UPGRADES) {
      const lv = save.upgrades[u.id] ?? 0;
      for (let i = 0; i < lv; i++) total += metaCost(u, i);
    }
    if (!total || !confirm(`¿Reiniciar todas las mejoras y recuperar ${fmtNum(total)} Bits?`)) return;
    updateSave((d) => { d.upgrades = {}; d.coins += total; });
  };

  return (
    <div className="screen">
      <div className="panel">
        <div className="panel-head">
          <h2>Mejoras</h2>
          <span className="muted">Permanentes para todas las partidas</span>
          <span className="spacer" />
          <button className="btn ghost" onClick={refund}>Reiniciar</button>
          <button className="btn" onClick={back}>Volver</button>
        </div>
        <div className="scroll">
          <div className="up-grid">
            {META_UPGRADES.map((u) => {
              const lv = save.upgrades[u.id] ?? 0;
              const max = lv >= u.max;
              const cost = metaCost(u, lv);
              return (
                <div className="up" key={u.id}>
                  <h4><span>{u.icon}</span> {u.name}</h4>
                  <div className="pips">{Array.from({ length: u.max }, (_, i) => <i key={i} className={i < lv ? 'on' : ''} />)}</div>
                  <p>{u.desc}</p>
                  <button className="btn primary" disabled={max || save.coins < cost} onClick={() => buy(u.id)}>
                    {max ? 'Máximo' : <><Coin /> {fmtNum(cost)}</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
