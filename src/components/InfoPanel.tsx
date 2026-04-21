import { useEffect, useState, type CSSProperties } from 'react';
import type { HeroExhibit } from '../data/heroData';

type InfoPanelProps = {
  hero: HeroExhibit | null;
  visible: boolean;
  onClose: () => void;
};

function InfoPanel({ hero, visible, onClose }: InfoPanelProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [hero?.id]);

  const panelStyle = {
    '--panel-accent': hero?.lightColor ?? '#82c6ff',
    '--panel-theme': hero?.themeColor ?? '#4f6ca7',
  } as CSSProperties;

  return (
    <aside className={`info-panel ${visible ? 'visible' : ''}`} style={panelStyle}>
      <div className="info-panel__header">
        <div>
          <p className="info-panel__eyebrow">英雄档案</p>
          <h2>{hero?.name ?? '未选择展品'}</h2>
          {hero ? <p className="info-panel__subtitle">{hero.title}</p> : null}
        </div>
        <button type="button" className="info-panel__close" onClick={onClose}>
          关闭
        </button>
      </div>

      {hero ? (
        <div className="info-panel__content">
          <section className="info-panel__media">
            {hero.image && !imageFailed ? (
              <img src={hero.image} alt={`${hero.name} 展示配图`} onError={() => setImageFailed(true)} />
            ) : (
              <div className="info-panel__media-fallback">
                <span>{hero.title}</span>
                <strong>{hero.name}</strong>
                <p>可在 `public/images/` 中放入同名配图后自动替换</p>
              </div>
            )}
          </section>

          <section className="info-panel__meta-grid">
            <div className="info-panel__meta-card">
              <h3>定位</h3>
              <p>{hero.role}</p>
            </div>
            <div className="info-panel__meta-card">
              <h3>主题识别</h3>
              <p>{hero.keywords.slice(0, 2).join(' / ')}</p>
            </div>
          </section>

          <section>
            <h3>关键词</h3>
            <div className="info-panel__tags">
              {hero.keywords.map((keyword) => (
                <span key={keyword}>{keyword}</span>
              ))}
            </div>
          </section>

          <section>
            <h3>特征描述</h3>
            <p>{hero.description}</p>
          </section>

          <section className="info-panel__quote">
            <h3>代表语录</h3>
            <blockquote>{hero.quote}</blockquote>
          </section>
        </div>
      ) : (
        <div className="info-panel__empty">
          <p>靠近展品并点击后，这里会显示对应英雄的图文档案与语录。</p>
        </div>
      )}
    </aside>
  );
}

export default InfoPanel;
