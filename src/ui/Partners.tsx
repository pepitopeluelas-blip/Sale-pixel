import { useMemo, useState } from 'react';
import {
  ATTRIBUTE_INFO, ELEMENT_INFO, EVOLVE_LEVELS, LINES, RARITY_INFO, STAGES, WEAPONS, type Line,
} from '../game/data';
import { updateSave, useSave } from '../game/save';
import { audio } from '../game/audio';
import { Sprite } from './common';

type Filter = 'todos' | 'mios' | 'variantes' | 'bloqueados';

export function Partners({ back }: { back: () => void }) {
  const save = useSave();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('todos');
  const [selId, setSelId] = useState(save.partner ?? LINES[0].id);
  const [shinyView, setShinyView] = useState(save.partnerShiny);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return LINES.map((l, i) => ({ l, num: i + 1 })).filter(({ l, num }) => {
      const o = save.owned[l.id];
      if (filter === 'mios' && !o) return false;
      if (filter === 'variantes' && !o?.shiny) return false;
      if (filter === 'bloqueados' && o) return false;
      if (!s) return true;
      return String(num).includes(s) || l.forms.some((f) => f.name.toLowerCase().includes(s)) || (o && ELEMENT_INFO[l.element].name.toLowerCase().includes(s));
    });
  }, [q, filter, save.owned]);

  const sel: Line = LINES.find((l) => l.id === selId) ?? LINES[0];
  const owned = save.owned[sel.id];
  const shiny = shinyView && !!owned?.shiny;
  const isPartner = save.partner === sel.id && save.partnerShiny === shiny;
  const best = save.bestStage[sel.id] ?? 0;
  const sig = WEAPONS[sel.signature];

  return (
    <div className="screen">
      <div className="panel">
        <div className="panel-head">
          <h2>Digivice</h2>
          <span className="muted">{Object.keys(save.owned).length}/{LINES.length} Digimon</span>
          <span className="spacer" />
          <button className="btn" onClick={back}>Volver</button>
        </div>
        <div className="detail" style={{ flex: 1, minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, gap: 10 }}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre o número"
              style={{ background: 'var(--panel-3)', border: '3px solid var(--line-soft)', borderRadius: 12, padding: '10px 14px', color: 'var(--text)', fontFamily: 'inherit', fontSize: 16 }}
            />
            <div className="chips">
              {(['todos', 'mios', 'variantes', 'bloqueados'] as Filter[]).map((f) => (
                <button key={f} className={'chip ' + (filter === f ? 'on' : '')} onClick={() => setFilter(f)}>
                  {{ todos: 'Todos', mios: 'Conseguidos', variantes: 'Variantes ✨', bloqueados: 'Por descubrir' }[f]}
                </button>
              ))}
            </div>
            <div className="scroll">
              <div className="mon-grid">
                {list.map(({ l, num }) => {
                  const o = save.owned[l.id];
                  return (
                    <button
                      key={l.id}
                      className={'mon ' + (l.id === selId ? 'sel ' : '') + (o ? '' : 'locked')}
                      onClick={() => { setSelId(l.id); setShinyView(save.partner === l.id ? save.partnerShiny : false); audio.play('click'); }}
                    >
                      <span className="num">{String(num).padStart(3, '0')}</span>
                      {save.partner === l.id && <span className="crown">👑</span>}
                      <Sprite line={l} locked={!o} shiny={false} />
                      <div className="nm">{o ? l.forms[0].name : '???'}{o?.shiny && ' ✨'}</div>
                      <small style={{ color: RARITY_INFO[l.rarity].color }}>{RARITY_INFO[l.rarity].name}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="panel scroll" style={{ padding: 16, background: 'rgba(10,20,60,0.35)', boxShadow: 'none', borderColor: 'var(--line-soft)' }}>
            <div className="partner-frame" style={{ aspectRatio: '16/8', maxWidth: 380, margin: '0 auto' }}>
              <Sprite line={sel} shiny={shiny} size={140} locked={!owned} />
            </div>
            <h2 className="center" style={{ margin: '10px 0 6px' }}>{owned ? sel.forms[0].name : '???'}{shiny && ' ✨'}</h2>
            <div className="chips" style={{ justifyContent: 'center', marginBottom: 12 }}>
              <span className="tag" style={{ background: ELEMENT_INFO[sel.element].color }}>{ELEMENT_INFO[sel.element].name}</span>
              <span className="tag" style={{ background: ATTRIBUTE_INFO[sel.attribute].color }}>{ATTRIBUTE_INFO[sel.attribute].name}</span>
              <span className="tag" style={{ background: RARITY_INFO[sel.rarity].color }}>{RARITY_INFO[sel.rarity].name}</span>
            </div>

            {owned ? (
              <button
                className={'btn big ' + (isPartner ? '' : 'primary')}
                style={{ width: '100%' }}
                disabled={isPartner}
                onClick={() => { updateSave((d) => { d.partner = sel.id; d.partnerShiny = shiny; }); audio.play('reveal'); }}
              >
                {isPartner ? 'Es tu compañero' : 'Elegir como compañero'}
              </button>
            ) : (
              <p className="center muted">Consíguelo en la Incubadora.</p>
            )}

            {owned?.shiny && (
              <div className="chips" style={{ justifyContent: 'center', marginTop: 10 }}>
                <button className={'chip ' + (!shinyView ? 'on' : '')} onClick={() => setShinyView(false)}>Normal</button>
                <button className={'chip ' + (shinyView ? 'on' : '')} onClick={() => setShinyView(true)}>Variante ✨</button>
              </div>
            )}

            <h3>Línea evolutiva</h3>
            <div className="evo-line">
              {sel.forms.map((f, i) => (
                <div className="evo-step" key={i}>
                  <Sprite line={sel} stage={i} shiny={shiny} size={64} locked={!owned || i > best} />
                  <div style={{ fontSize: 13 }}>{owned && i <= best ? f.name : '???'}</div>
                  <small>{STAGES[i]} · Nv.{EVOLVE_LEVELS[i]}</small>
                </div>
              ))}
            </div>
            {owned && (
              <p className="muted" style={{ fontSize: 14 }}>
                {sel.forms[Math.min(best, 3)].desc} {best < 3 && 'Digievoluciona en partida para descubrir sus siguientes formas.'}
              </p>
            )}

            <dl className="info-list">
              <dt>Ataque firma</dt><dd>{sig.icon} {sel.sigName} — {sig.desc}</dd>
              <dt>Especiales</dt><dd>{sel.ultimates.map((u, i) => <div key={u}>✦ {u} <small className="muted">({STAGES[i + 1]})</small></div>)}</dd>
              <dt>Vida</dt><dd>{Math.round(sel.stats.hp * 100)}%</dd>
              <dt>Velocidad</dt><dd>{Math.round(sel.stats.speed * 100)}%</dd>
              <dt>Poder</dt><dd>{Math.round(sel.stats.might * 100)}%</dd>
              <dt>Fuerte contra</dt><dd style={{ color: ATTRIBUTE_INFO[ATTRIBUTE_INFO[sel.attribute].beats].color }}>{ATTRIBUTE_INFO[ATTRIBUTE_INFO[sel.attribute].beats].name}</dd>
              {owned && <><dt>Copias</dt><dd>{owned.count}</dd></>}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
