import type { Level } from '../data/types'

interface Props {
  level: Level
  stars: number
  gemsEarned: number
  isNewBest: boolean
  comboMax: number
  unlockedNext: boolean
  isBestCombo: boolean
  onNext: () => void
  onMap: () => void
}

function starHint(stars: number) {
  if (stars >= 3) return '三星：零失误通关！'
  if (stars === 2) return '二星：通关且错题不超过 1'
  return '一星：成功通关'
}

export function Result({
  level,
  stars,
  gemsEarned,
  isNewBest,
  comboMax,
  unlockedNext,
  isBestCombo,
  onNext,
  onMap,
}: Props) {
  return (
    <div className="panel result-banner">
      <h1>通关！</h1>
      <div className="result-stars">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
      <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>{level.title} 征服成功</p>
      {unlockedNext && <p className="unlock-banner">解锁下一关！继续冲！</p>}
      <p>
        获得 💎 {gemsEarned}
        {isNewBest ? ' · 新纪录星级！' : ''}
      </p>
      <p className="combo-line">
        本关最高连击 ×{comboMax}
        {isBestCombo && comboMax > 0 ? ' · 历史新高！' : ''}
      </p>
      <p className="muted">{starHint(stars)}</p>
      <p className="muted">星星已加入账户，可去换装炫耀一下</p>
      <div className="actions" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" type="button" onClick={onNext}>
          {unlockedNext ? '冲下一关' : '下一关'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onMap}>
          回地图
        </button>
      </div>
    </div>
  )
}
