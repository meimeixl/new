import { CONTINENTS } from '../data/continents'
import type { SaveData, SubjectId } from '../data/types'
import { outfitById } from '../lib/save'

interface Props {
  save: SaveData
  onOpenContinent: (id: SubjectId) => void
  onOpenShop: () => void
  onOpenCodex: () => void
}

export function Home({ save, onOpenContinent, onOpenShop, onOpenCodex }: Props) {
  const outfit = outfitById(save.equippedOutfit)
  const cleared = Object.keys(save.levelStars).length
  const totalLevels = CONTINENTS.reduce((n, c) => n + c.levels.length, 0)
  const nextGoal =
    cleared === 0 ? '今天先闯过第 1 关！' : cleared >= totalLevels ? '全部通关啦，去刷三星吧！' : '再闯 1 关，变强一点点！'

  return (
    <div>
      <div className="topbar">
        <div>
          <h1 className="brand">知识大陆通关记</h1>
          <p className="sub">用知识开门、修桥、打怪 —— 短回合爽通关</p>
        </div>
        <div className="wallet">
          <div className="chip">⭐ {save.stars}</div>
          <div className="chip">💎 {save.gems}</div>
          <div className="chip" title="历史最高连击">
            🔥 最高连击 ×{save.bestCombo ?? 0}
          </div>
        </div>
      </div>

      <section className="panel character-stage" style={{ marginBottom: 18 }}>
        <div className="character">
          <div className="face" aria-hidden>
            {outfit.emoji}
          </div>
          <div className="label">{outfit.name}</div>
        </div>
        <p className="goal-line">今日目标：{nextGoal}</p>
        <div className="progress-bar" aria-label="总进度">
          <span style={{ width: `${(cleared / totalLevels) * 100}%` }} />
        </div>
        <p className="muted" style={{ marginTop: 8 }}>
          已通关 {cleared}/{totalLevels} 关
        </p>
        <div className="actions">
          <button className="btn btn-secondary" type="button" onClick={onOpenShop}>
            换装背包
          </button>
          <button className="btn btn-ghost" type="button" onClick={onOpenCodex}>
            知识图鉴
          </button>
        </div>
      </section>

      <section className="panel">
        <h2 style={{ marginTop: 0, fontFamily: "'ZCOOL KuaiLe', sans-serif" }}>选择大陆</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          一次只打一个短关，答对就能前进！
        </p>
        <div className="continents" style={{ marginTop: 14 }}>
          {CONTINENTS.map((c) => {
            const done = c.levels.filter((l) => save.levelStars[l.id]).length
            return (
              <button
                key={c.id}
                type="button"
                className="continent-card"
                style={{ borderColor: c.accent }}
                onClick={() => onOpenContinent(c.id)}
              >
                <h3 style={{ color: c.accent }}>{c.name}</h3>
                <p>{c.tagline}</p>
                <p className="stars-inline" style={{ marginTop: 8 }}>
                  {done}/{c.levels.length} 关
                </p>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
