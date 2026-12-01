import { useEffect, useState } from 'react';
import { LINE_BY_ID, STARTERS, ELEMENT_INFO, ATTRIBUTE_INFO, WEAPONS, type Difficulty } from './game/data';
import { updateSave, useSave } from './game/save';
import { audio } from './game/audio';
import { Menu, type Screen } from './ui/Menu';
import { Gacha } from './ui/Gacha';
import { Partners } from './ui/Partners';
import { Upgrades } from './ui/Upgrades';
import { SettingsModal } from './ui/Settings';
import { GameScreen } from './ui/GameScreen';
import { Sprite, TopBar } from './ui/common';

export function App() {
  const save = useSave();
  const [screen, setScreen] = useState<Screen>('menu');
  const [settings, setSettings] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');

  // Desbloquear el audio con el primer gesto del usuario.
  useEffect(() => {
    const unlock = () => {
      audio.unlock();
      if (screen !== 'game') audio.playMusic('menu');
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [screen]);

  const go = (s: Screen) => {
    audio.play('click');
    setScreen(s);
  };

  if (screen === 'game' && save.partner) {
    return <GameScreen difficulty={difficulty} exit={() => setScreen('menu')} />;
  }

  return (
    <div className="app">
      <TopBar onSettings={() => setSettings(true)} />
      {screen === 'menu' && <Menu go={go} difficulty={difficulty} setDifficulty={setDifficulty} />}
      {screen === 'gacha' && <Gacha back={() => go('menu')} />}
      {screen === 'partners' && <Partners back={() => go('menu')} />}
      {screen === 'upgrades' && <Upgrades back={() => go('menu')} />}
      {settings && <SettingsModal close={() => setSettings(false)} />}
      {!save.partner && <StarterPick />}
    </div>
  );
}

function StarterPick() {
  return (
    <div className="modal-back">
      <div className="panel modal" style={{ width: 'min(900px, 100%)' }}>
        <h2 className="center" style={{ fontFamily: 'var(--font-title)', margin: '0 0 4px' }}>¡Bienvenido al Mundo Digital!</h2>
        <p className="center muted" style={{ marginTop: 0 }}>Los Digimon virus están invadiendo la Isla File. ¡Elige a tu primer compañero, Niño Elegido!</p>
        <div className="scroll" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {STARTERS.map((id) => {
            const l = LINE_BY_ID[id];
            return (
              <button
                key={id}
                className="mon"
                style={{ padding: 14 }}
                onClick={() => {
                  updateSave((d) => {
                    d.owned[id] = { count: 1, shiny: false };
                    d.partner = id;
                  });
                  audio.unlock();
                  audio.play('reveal');
                }}
              >
                <Sprite line={l} size={110} />
                <h3 style={{ margin: '6px 0' }}>{l.forms[0].name}</h3>
                <div className="chips" style={{ justifyContent: 'center' }}>
                  <span className="tag" style={{ background: ELEMENT_INFO[l.element].color }}>{ELEMENT_INFO[l.element].name}</span>
                  <span className="tag" style={{ background: ATTRIBUTE_INFO[l.attribute].color }}>{ATTRIBUTE_INFO[l.attribute].name}</span>
                </div>
                <p className="muted" style={{ fontSize: 14 }}>{l.forms[0].desc}</p>
                <small>{WEAPONS[l.signature].icon} {l.sigName}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
