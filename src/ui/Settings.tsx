import { useState } from 'react';
import { resetSave, updateSave, useSave, type Settings as S } from '../game/save';
import { audio } from '../game/audio';

type Tab = 'sonido' | 'graficos' | 'controles' | 'cuenta';

export function SettingsModal({ close }: { close: () => void }) {
  const save = useSave();
  const s = save.settings;
  const [tab, setTab] = useState<Tab>('sonido');
  const set = <K extends keyof S>(k: K, v: S[K]) => {
    updateSave((d) => { d.settings[k] = v; });
    audio.applySettings();
  };
  const Toggle = ({ k }: { k: 'damageNumbers' | 'shake' | 'joystick' | 'muted' }) => (
    <button className={'btn ' + (s[k] ? 'primary' : '')} onClick={() => set(k, !s[k])}>{s[k] ? 'Sí' : 'No'}</button>
  );

  return (
    <div className="modal-back" onClick={close}>
      <div className="panel modal" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h2>Ajustes</h2>
          <span className="spacer" />
          <button className="btn" onClick={close}>Cerrar</button>
        </div>
        <div className="tabs">
          {(['sonido', 'graficos', 'controles', 'cuenta'] as Tab[]).map((t) => (
            <button key={t} className={'chip ' + (tab === t ? 'on' : '')} onClick={() => setTab(t)}>
              {{ sonido: 'Sonido', graficos: 'Gráficos', controles: 'Controles', cuenta: 'Cuenta' }[t]}
            </button>
          ))}
        </div>
        <div className="scroll">
          {tab === 'sonido' && (
            <>
              <div className="row"><label>🎵 Música</label>
                <input type="range" min={0} max={1} step={0.05} value={s.music} onChange={(e) => set('music', +e.target.value)} /></div>
              <div className="row"><label>🔊 Efectos</label>
                <input type="range" min={0} max={1} step={0.05} value={s.sfx} onChange={(e) => { set('sfx', +e.target.value); audio.play('pickup'); }} /></div>
              <div className="row"><label>Silenciar todo</label><Toggle k="muted" /></div>
            </>
          )}
          {tab === 'graficos' && (
            <>
              <div className="row"><label>Números de daño<small>Muestra el daño sobre los enemigos.</small></label><Toggle k="damageNumbers" /></div>
              <div className="row"><label>Temblor de pantalla<small>Explosiones, jefes y ataques definitivos.</small></label><Toggle k="shake" /></div>
            </>
          )}
          {tab === 'controles' && (
            <>
              <div className="row"><label>Joystick con ratón<small>Permite arrastrar con el ratón para moverte (en táctil siempre está activo).</small></label><Toggle k="joystick" /></div>
              <div className="notes" style={{ paddingTop: 10 }}>
                <b>Teclado:</b> WASD / flechas para moverte · Espacio o E: ataque definitivo · Esc o P: pausa · 1-4: elegir mejora.
              </div>
            </>
          )}
          {tab === 'cuenta' && (
            <div className="row">
              <label>Borrar partida guardada<small>Se perderán tus Bits, compañeros y mejoras. No se puede deshacer.</small></label>
              <button className="btn" style={{ background: '#8a1a2a' }} onClick={() => { if (confirm('¿Seguro que quieres borrar todo tu progreso?')) { resetSave(); close(); } }}>Borrar</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
