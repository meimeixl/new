import type { Level } from '../data/types'

interface Props {
  level: Level
  stars: number
  gemsEarned: number
  isNewBest: boolean
  onNext: () => void
  onMap: () => void
}

export function Result({ level, stars, gemsEarned, isNewBest, onNext, onMap }: Props) {
  return (
    <div className="panel result-banner">
      <h1>通关！</h1>
      <div className="result-stars">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>
      <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>
        {level.title} 征服成功
      </p>
      <p>
        获得 💎 {gemsEarned}
        {isNewBest ? ' · 新纪录星级！' : ''}
      </p>
      <p className="muted">星星已加入账户，可去换装炫耀一下</p>
      <div className="actions" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" type="button" onClick={onNext}>
          下一关
        </button>
        <button className="btn btn-secondary" type="button" onClick={onMap}>
          回地图
        </button>
      </div>
    </div>
  )
}
