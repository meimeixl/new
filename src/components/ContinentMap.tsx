import type { Continent, SaveData } from '../data/types'
import { formatSourceLine } from '../data/continents'
import { MuteButton } from './MuteButton'

interface Props {
  continent: Continent
  save: SaveData
  reviewReady: boolean
  onBack: () => void
  onPlay: (levelId: string) => void
  onPlayReview: () => void
}

function kindLabel(kind: string) {
  if (kind === 'boss') return 'Boss'
  if (kind === 'treasure') return '宝藏'
  if (kind === 'review') return '复习'
  return '普通'
}

export function ContinentMap({
  continent,
  save,
  reviewReady,
  onBack,
  onPlay,
  onPlayReview,
}: Props) {
  const hasBadge = (save.badges ?? []).includes(continent.badge.id)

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
          <MuteButton />
          <div className="chip">⭐ {save.stars}</div>
          <div className="chip">💎 {save.gems}</div>
          <div className={`chip badge-chip ${hasBadge ? 'lit' : 'dim'}`} title={continent.badge.name}>
            {continent.badge.emoji} {hasBadge ? '已点亮' : '未点亮'}
          </div>
        </div>
      </div>

      {reviewReady && (
        <div className="panel review-banner" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0 }}>复习怪在附近晃悠</h3>
            <p className="muted" style={{ margin: '6px 0 0' }}>
              支线短关，宝石更高，打完不挡主线进度
            </p>
          </div>
          <button className="btn btn-review" type="button" onClick={onPlayReview}>
            出击
          </button>
        </div>
      )}

      <div className="panel path-list">
        {continent.levels.map((level, index) => {
          const prevId = index === 0 ? null : continent.levels[index - 1].id
          const unlocked = index === 0 || Boolean(prevId && save.levelStars[prevId])
          const stars = save.levelStars[level.id] ?? 0
          const freshlyUnlocked = unlocked && stars === 0 && index > 0
          const source = formatSourceLine(level)
          const bossCleared = level.kind === 'boss' && stars > 0
          return (
            <div
              key={level.id}
              className={`path-node ${unlocked ? '' : 'locked'} ${freshlyUnlocked ? 'fresh' : ''} ${
                bossCleared ? 'boss-cleared' : ''
              }`}
            >
              <div className="idx" style={{ background: continent.accent }}>
                {level.kind === 'boss' ? continent.badge.emoji : index + 1}
              </div>
              <div className="meta">
                <h3>
                  {level.title}
                  <span className="muted" style={{ fontSize: '0.85rem', marginLeft: 8 }}>
                    {kindLabel(level.kind)}
                  </span>
                  {freshlyUnlocked && <span className="new-badge">新解锁</span>}
                  {bossCleared && <span className="new-badge badge-won">徽章已得</span>}
                </h3>
                <p>{level.goal}</p>
                {source && <p className="source-line compact">{source}</p>}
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
