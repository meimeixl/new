import { CONTINENTS, KNOWLEDGE_LABELS, getBadgeMeta } from '../data/continents'
import type { SaveData } from '../data/types'

interface Props {
  save: SaveData
  onBack: () => void
}

export function Codex({ save, onBack }: Props) {
  const allIds = Object.keys(KNOWLEDGE_LABELS)
  const badges = CONTINENTS.map((c) => c.badge)

  return (
    <div>
      <div className="topbar">
        <div>
          <button className="btn btn-ghost" type="button" onClick={onBack}>
            ← 回首页
          </button>
          <h1 className="brand" style={{ marginTop: 10 }}>
            知识图鉴
          </h1>
          <p className="sub">通关点亮的要点与 Boss 徽章</p>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>大陆徽章</h3>
        <div className="badge-row">
          {badges.map((b) => {
            const lit = (save.badges ?? []).includes(b.id)
            const meta = getBadgeMeta(b.id)
            return (
              <span key={b.id} className={`badge-chip ${lit ? 'lit' : 'dim'}`}>
                <span aria-hidden>{meta?.emoji ?? '❔'}</span> {lit ? b.name : '尚未点亮'}
              </span>
            )
          })}
        </div>
      </section>

      <div className="codex-grid">
        {allIds.map((id) => {
          const lit = save.clearedKnowledge.includes(id)
          return (
            <div key={id} className="codex-item" style={{ opacity: lit ? 1 : 0.45 }}>
              <div className="emoji">{lit ? '📖' : '❔'}</div>
              <h3 style={{ margin: '8px 0 0', fontSize: '1.05rem' }}>
                {lit ? KNOWLEDGE_LABELS[id] : '尚未点亮'}
              </h3>
            </div>
          )
        })}
      </div>

      {save.missBag.length > 0 && (
        <div className="panel" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>今日复习袋</h3>
          <p className="muted">错过的题会变成「复习怪」支线（首页可打，奖励更高）。</p>
          <p>
            当前 {new Set(save.missBag).size} 道 · 凑满 2 道不同题即可出击
          </p>
        </div>
      )}
    </div>
  )
}
