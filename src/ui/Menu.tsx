import { useState } from 'react';
import { ATTRIBUTE_INFO, DIFFICULTY_INFO, ELEMENT_INFO, LINE_BY_ID, LINES, STAGES, type Difficulty } from '../game/data';
import { useSave } from '../game/save';
import { Sprite, fmtNum, fmtTime } from './common';

export type Screen = 'menu' | 'game' | 'gacha' | 'partners' | 'upgrades';

export function Menu({ go, difficulty, setDifficulty }: {
  go: (s: Screen) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
}) {
  const save = useSave();
  const [help, setHelp] = useState(false);
  const partner = save.partner ? LINE_BY_ID[save.partner] : null;
  const owned = Object.keys(save.owned).length;
  const unlocked: Record<Difficulty, boolean> = {
    normal: true,
    dificil: !!save.stats.wins.normal,
    pesadilla: !!save.stats.wins.dificil,
  };

  return (
    <div className="screen">
      <div className="main-layout">
        <div className="panel">
          <div className="menu-grid">
            <button className="tile play" onClick={() => go('game')} disabled={!partner}>
              <span className="ico">⚔️</span>
              Jugar
            </button>
            <button className="tile" onClick={() => go('gacha')}>
              <span className="ico">🥚</span> Digihuevos
            </button>
            <button className="tile" onClick={() => go('partners')}>
              <span className="badge">{owned}/{LINES.length}</span>
              <span className="ico">📟</span> Digivice
            </button>
            <button className="tile" onClick={() => go('upgrades')}>
              <span className="ico">⬆️</span> Mejoras
            </button>
            <button className="tile" onClick={() => setHelp(true)}>
              <span className="ico">📖</span> Cómo jugar
            </button>
          </div>

          <div className="menu-grid two" style={{ marginTop: 10 }}>
            <div className="tile" style={{ cursor: 'default', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
              <b>🚩 Objetivo</b>
              <span className="muted" style={{ fontSize: 14 }}>
                Sobrevive 15 minutos en el Mundo Digital y derrota a <b style={{ color: '#ff8aa0' }}>Apocalymon</b>.
                Sube de nivel para digievolucionar: Novato → Campeón (Nv.10) → Ultra (Nv.25) → Mega (Nv.45).
              </span>
            </div>
            <div className="tile diff" style={{ cursor: 'default' }}>
              {(Object.keys(DIFFICULTY_INFO) as Difficulty[]).map((d) => (
                <button key={d} className={difficulty === d ? 'on' : ''} disabled={!unlocked[d]} onClick={() => setDifficulty(d)}>
                  <span className="dot" /> {DIFFICULTY_INFO[d].name} {!unlocked[d] && '🔒'}
                  {d !== 'normal' && <small className="muted"> ×{DIFFICULTY_INFO[d].coins} Bits</small>}
                </button>
              ))}
            </div>
          </div>

          <div className="tile stats-row" style={{ marginTop: 10, cursor: 'default' }}>
            <div><span>Partidas</span><b>{save.stats.runs}</b></div>
            <div><span>Mejor tiempo</span><b>{fmtTime(save.stats.bestTime)}</b></div>
            <div><span>Mejor nivel</span><b>{save.stats.bestLevel}</b></div>
            <div><span>Derrotados</span><b>{fmtNum(save.stats.totalKills)}</b></div>
          </div>
        </div>

        <div className="panel partner-card">
          <div style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
            <b style={{ flex: 1 }}>Tu compañero</b>
            <button className="btn ghost" onClick={() => go('partners')}>Cambiar</button>
          </div>
          {partner && (
            <>
              <div className="partner-frame">
                <Sprite line={partner} shiny={save.partnerShiny} size={160} />
              </div>
              <h3 style={{ margin: 0, fontSize: 24 }}>{partner.forms[0].name}{save.partnerShiny && ' ✨'}</h3>
              <div className="chips" style={{ justifyContent: 'center' }}>
                <span className="tag" style={{ background: ELEMENT_INFO[partner.element].color }}>{ELEMENT_INFO[partner.element].name}</span>
                <span className="tag" style={{ background: ATTRIBUTE_INFO[partner.attribute].color }}>{ATTRIBUTE_INFO[partner.attribute].name}</span>
              </div>
              <div style={{ display: 'flex', gap: 4, opacity: 0.85 }}>
                {[1, 2, 3].map((s) => <Sprite key={s} line={partner} stage={s} shiny={save.partnerShiny} size={44} locked={(save.bestStage[partner.id] ?? 0) < s} />)}
              </div>
              <small className="muted">Mejor etapa alcanzada: {STAGES[save.bestStage[partner.id] ?? 0]}</small>
            </>
          )}
        </div>
      </div>

      {help && (
        <div className="modal-back" onClick={() => setHelp(false)}>
          <div className="panel modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head"><h2>Cómo jugar</h2><span className="spacer" /><button className="btn" onClick={() => setHelp(false)}>Cerrar</button></div>
            <div className="scroll notes">
              <p>🎮 <b>Movimiento:</b> WASD o flechas. En móvil, arrastra el dedo por la pantalla (joystick virtual).</p>
              <p>⚔️ <b>Ataques automáticos:</b> tu compañero ataca solo. Recoge los <b>datos</b> (gemas) que sueltan los enemigos para subir de nivel.</p>
              <p>⬆️ <b>Subir de nivel:</b> elige entre nuevos ataques (máx. 6) o <b>chips</b> pasivos (máx. 6). Cada ataque llega a nivel 7.</p>
              <p>🧬 <b>Digievolución:</b> en los niveles 10, 25 y 45 tu Digimon digievoluciona (p. ej. Agumon → Greymon → MetalGreymon → WarGreymon). Recupera toda la vida, gana estadísticas y su ataque firma se potencia.</p>
              <p>✦ <b>Ataque especial:</b> desde la etapa Campeón, pulsa <b>Espacio</b> (o el botón redondo) para lanzar el ataque especial de tu Digimon (Mega Flama, Gigadestructor, Terra Force…). Cambia en cada etapa.</p>
              <p>🔺 <b>Triángulo de atributos:</b> <span style={{ color: ATTRIBUTE_INFO.vacuna.color }}>Vacuna</span> vence a <span style={{ color: ATTRIBUTE_INFO.virus.color }}>Virus</span>,
                Virus vence a <span style={{ color: ATTRIBUTE_INFO.datos.color }}>Datos</span> y Datos vence a Vacuna (×1,5 de daño; ×0,75 en contra). El cuadradito de color sobre cada enemigo indica su atributo.</p>
              <p>👑 <b>Jefes</b> en los minutos 3, 6, 9 y 12, y el jefe final en el 15. Los <b>élites</b> sueltan cofres con mejoras.</p>
              <p>🥚 <b>Digihuevos:</b> gasta Bits para abrir Digihuevos y conseguir nuevos Digimon. 1% de probabilidad de variante de color.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
