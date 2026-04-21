import { useMemo, useState } from 'react';
import InfoPanel from './components/InfoPanel';
import MuseumScene from './components/MuseumScene';
import { heroData } from './data/heroData';

function App() {
  const [nearbyExhibitId, setNearbyExhibitId] = useState<string | null>(null);
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
  const [isPanelVisible, setIsPanelVisible] = useState(false);

  const selectedHero = useMemo(
    () => heroData.find((hero) => hero.id === selectedHeroId) ?? null,
    [selectedHeroId],
  );

  const nearbyHero = useMemo(
    () => heroData.find((hero) => hero.id === nearbyExhibitId) ?? null,
    [nearbyExhibitId],
  );

  const handleSelectHero = (id: string) => {
    if (id !== nearbyExhibitId) {
      return;
    }

    setSelectedHeroId(id);
    setIsPanelVisible(true);
  };

  return (
    <div className="app-shell">
      <MuseumScene
        nearbyExhibitId={nearbyExhibitId}
        onNearbyExhibitChange={setNearbyExhibitId}
        onSelectHero={handleSelectHero}
      />

      <header className="overlay overlay--title">
        <p className="overlay__eyebrow">Runeterra Showcase</p>
        <h1>英雄联盟 3D 陈列馆</h1>
        <p className="overlay__subtitle">四展台梯形陈列：前排两座，后排两座</p>
      </header>

      <div className="overlay overlay--tips">
        <p>WASD 移动 / 鼠标转向 / Esc 退出鼠标锁定</p>
        <p>点击场景锁定视角，靠近任一展台后点击查看图文档案</p>
      </div>

      <div className="overlay overlay--hint">
        {nearbyHero ? (
          <div className="interaction-hint">
            <span className="interaction-hint__tag">可交互</span>
            <p>点击查看英雄档案：{nearbyHero.name}</p>
          </div>
        ) : (
          <div className="interaction-hint interaction-hint--idle">
            <p>靠近任一展台即可触发高亮与查看提示</p>
          </div>
        )}
      </div>

      <InfoPanel hero={selectedHero} visible={isPanelVisible} onClose={() => setIsPanelVisible(false)} />
    </div>
  );
}

export default App;
