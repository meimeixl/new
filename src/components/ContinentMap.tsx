import type { Continent, SaveData } from '../data/types'

interface Props {
  continent: Continent
  save: SaveData
  onBack: () => void
  onPlay: (levelId: string) => void
}

function kindLabel(kind: string) {
  if (kind === 'boss') return 'Boss'
  if (kind === 'treasure') return '宝藏'
  return '普通'
}

export function ContinentMap({ continent, save, onBack, onPlay }: Props) {
  return (
    <div>
      <div className="topbar">
        <div>
          <button className="btn btn-ghost" type="button" onClick={onBack}>
            ← 回首页
          </button>
          <h1 className="brand" style={{ marginTop: 10, color: continent.accent }}>
            {continent.name}
          </h1>
          <p className="sub">{continent.tagline}</p>
        </div>
        <div className="wallet">
          <div className="chip">⭐ {save.stars}</div>
          <div className="chip">💎 {save.gems}</div>
        </div>
      </div>

      <div className="panel path-list">
        {continent.levels.map((level, index) => {
          const prevId = index === 0 ? null : continent.levels[index - 1].id
          const unlocked = index === 0 || Boolean(prevId && save.levelStars[prevId])
          const stars = save.levelStars[level.id] ?? 0
          const freshlyUnlocked = unlocked && stars === 0 && index > 0
          return (
            <div
              key={level.id}
              className={`path-node ${unlocked ? '' : 'locked'} ${freshlyUnlocked ? 'fresh' : ''}`}
            >
              <div className="idx" style={{ background: continent.accent }}>
                {index + 1}
              </div>
              <div className="meta">
                <h3>
                  {level.title}
                  <span className="muted" style={{ fontSize: '0.85rem', marginLeft: 8 }}>
                    {kindLabel(level.kind)}
                  </span>
                  {freshlyUnlocked && <span className="new-badge">新解锁</span>}
                </h3>
                <p>{level.goal}</p>
                {stars > 0 && <div className="stars-inline">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>}
              </div>
              <button
                className="btn btn-primary"
                type="button"
                disabled={!unlocked}
                onClick={() => onPlay(level.id)}
              >
                {stars > 0 ? '再挑战' : unlocked ? '闯关' : '未解锁'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
