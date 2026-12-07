import { useEffect } from 'react'
import type { Level } from '../data/types'
import { formatSourceLine } from '../data/continents'
import { playClear, stopBgm } from '../lib/audio'
import { speakFeedback, stopSpeaking } from '../lib/speech'
import { MuteButton } from './MuteButton'

interface BadgeInfo {
  id: string
  name: string
  emoji: string
}

interface Props {
  level: Level
  stars: number
  gemsEarned: number
  isNewBest: boolean
  comboMax: number
  unlockedNext: boolean
  isBestCombo: boolean
  newBadge?: BadgeInfo
  isReview: boolean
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
  newBadge,
  isReview,
  onNext,
  onMap,
}: Props) {
  const source = formatSourceLine(level)

  useEffect(() => {
    stopBgm()
    void playClear()
    void speakFeedback('clear')
    return () => stopSpeaking()
  }, [])

  return (
    <div className="panel result-banner">
      <div className="intro-top">
        <MuteButton compact />
      </div>
      <h1>{isReview ? '复习怪倒下！' : '通关！'}</h1>
      {!isReview && <div className="result-stars">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</div>}
      <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>{level.title} 征服成功</p>
      {newBadge && (
        <div className="badge-award" role="status">
          <span className="badge-award-emoji" aria-hidden>
            {newBadge.emoji}
          </span>
          <div>
            <strong>获得徽章：{newBadge.name}</strong>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              已点亮，可在首页与地图查看
            </p>
          </div>
        </div>
      )}
      {unlockedNext && !isReview && <p className="unlock-banner">解锁下一关！继续冲！</p>}
      {isReview && <p className="unlock-banner">错题已清掉一批 · 宝石加成到手</p>}
      <p>
        获得 💎 {gemsEarned}
        {isNewBest ? ' · 新纪录星级！' : ''}
        {isReview ? ' · 支线高奖励' : ''}
      </p>
      <p className="combo-line">
        本关最高连击 ×{comboMax}
        {isBestCombo && comboMax > 0 ? ' · 历史新高！' : ''}
      </p>
      {!isReview && <p className="muted">{starHint(stars)}</p>}
      {source && <p className="source-line">{source}</p>}
      <p className="muted">{isReview ? '回首页还能继续主线' : '星星已加入账户，可去换装炫耀一下'}</p>
      <div className="actions" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" type="button" onClick={onNext}>
          {isReview ? '回首页' : unlockedNext ? '冲下一关' : '下一关'}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onMap}>
          {isReview ? '再看看' : '回地图'}
        </button>
      </div>
    </div>
  )
}
