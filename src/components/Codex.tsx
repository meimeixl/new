import { KNOWLEDGE_LABELS } from '../data/continents'
import type { SaveData } from '../data/types'

interface Props {
  save: SaveData
  onBack: () => void
}

export function Codex({ save, onBack }: Props) {
  const allIds = Object.keys(KNOWLEDGE_LABELS)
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
          <p className="sub">通关点亮的要点，家长也能一眼看到</p>
        </div>
      </div>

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
          <h3 style={{ marginTop: 0 }}>今日复习袋（首版仅记录）</h3>
          <p className="muted">错过的题目会记在这里，后续会变成「复习怪」支线。</p>
          <ul>
            {save.missBag.slice(-8).map((id) => (
              <li key={id}>{id}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
