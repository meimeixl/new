import { useEffect, useMemo, useState } from 'react'
import type { Continent, Level, Obstacle } from '../data/types'
import { outfitById } from '../lib/save'

interface ClearResult {
  mistakes: number
  comboMax: number
  gemsEarned: number
}

interface Props {
  continent: Continent
  level: Level
  outfitId: string
  onExit: () => void
  onClear: (result: ClearResult) => void
  onFail: (missed: string[]) => void
}

type Phase = 'intro' | 'play' | 'fail'

function obstacleEmoji(kind: Obstacle['kind'], subject: string) {
  if (kind === 'door') return subject === 'english' ? '🧰' : '🚪'
  if (kind === 'bridge') return '🌉'
  return '👾'
}

function actionVerb(kind: Obstacle['kind']) {
  if (kind === 'door') return '开门'
  if (kind === 'bridge') return '修桥'
  return '打怪'
}

export function LevelPlay({ continent, level, outfitId, onExit, onClear, onFail }: Props) {
  const outfit = outfitById(outfitId)
  const [phase, setPhase] = useState<Phase>('intro')
  const [index, setIndex] = useState(0)
  const [hearts, setHearts] = useState(3)
  const [mistakes, setMistakes] = useState(0)
  const [combo, setCombo] = useState(0)
  const [comboMax, setComboMax] = useState(0)
  const [missed, setMissed] = useState<string[]>([])
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null)
  const [shake, setShake] = useState(false)
  const [clearedAnim, setClearedAnim] = useState(false)
  const [floatPts, setFloatPts] = useState<number | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)

  const obstacle = level.obstacles[index]
  const progress = useMemo(
    () => `${Math.min(index + 1, level.obstacles.length)} / ${level.obstacles.length}`,
    [index, level.obstacles.length],
  )

  useEffect(() => {
    if (phase !== 'intro') return
    const t = window.setTimeout(() => setPhase('play'), 1600)
    return () => window.clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (!feedback) return
    const t = window.setTimeout(() => setFeedback(null), 350)
    return () => window.clearTimeout(t)
  }, [feedback])

  function finishWin(nextMistakes: number, nextComboMax: number) {
    const mult = nextComboMax >= 3 ? 1.5 : 1
    const gemsEarned = Math.round(level.baseGems * mult)
    onClear({ mistakes: nextMistakes, comboMax: nextComboMax, gemsEarned })
  }

  function answer(choice: string) {
    if (!obstacle || locked || phase !== 'play') return
    setLocked(true)
    setPicked(choice)
    const correct = choice === obstacle.answer

    if (correct) {
      setFeedback('good')
      const nextCombo = combo + 1
      setCombo(nextCombo)
      setComboMax((m) => Math.max(m, nextCombo))
      const pts = 10 + (nextCombo >= 3 ? 10 : 0)
      setFloatPts(pts)
      setClearedAnim(true)

      window.setTimeout(() => {
        setFloatPts(null)
        setClearedAnim(false)
        setPicked(null)
        setLocked(false)
        const next = index + 1
        if (next >= level.obstacles.length) {
          finishWin(mistakes, Math.max(comboMax, nextCombo))
        } else {
          setIndex(next)
        }
      }, 520)
      return
    }

    setFeedback('bad')
    setShake(true)
    const nextHearts = hearts - 1
    const nextMistakes = mistakes + 1
    setHearts(nextHearts)
    setMistakes(nextMistakes)
    setCombo(0)
    setMissed((m) => [...m, obstacle.id])

    window.setTimeout(() => {
      setShake(false)
      setPicked(null)
      setLocked(false)
      if (nextHearts <= 0) {
        setPhase('fail')
        onFail([...missed, obstacle.id])
      }
    }, 450)
  }

  if (phase === 'intro') {
    return (
      <div className="panel intro-banner">
        <h1>{level.title}</h1>
        <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{level.goal}</p>
        <p className="muted">准备……用知识{actionVerb(obstacle?.kind ?? 'door')}！</p>
      </div>
    )
  }

  if (phase === 'fail') {
    return (
      <div className="panel result-banner">
        <h1>再试一次！</h1>
        <p>心用完了，永久奖励还在，马上重来就能赢。</p>
        <div className="actions" style={{ justifyContent: 'center' }}>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              setPhase('intro')
              setIndex(0)
              setHearts(3)
              setMistakes(0)
              setCombo(0)
              setComboMax(0)
              setMissed([])
              setPicked(null)
              setLocked(false)
            }}
          >
            重新闯关
          </button>
          <button className="btn btn-ghost" type="button" onClick={onExit}>
            回地图
          </button>
        </div>
      </div>
    )
  }

  const total = level.obstacles.length
  const clearedCount = index
  // Fill and avatar stay left of the obstacle; last question keeps room to "rush the door".
  const fillPct = total === 0 ? 0 : (clearedCount / total) * 100
  const avatarPct = total === 0 ? 0 : Math.min(78, (clearedCount / total) * 78)

  return (
    <div className="level-screen">
      <div className="hud">
        <button className="btn btn-ghost" type="button" onClick={onExit}>
          ← 退出
        </button>
        <div className="hearts" aria-label="生命">
          {'❤️'.repeat(hearts)}
          {'🖤'.repeat(3 - hearts)}
        </div>
        <div className="chip">障碍 {progress}</div>
      </div>

      <div className={`scene ${continent.id}`}>
        {feedback && <div className={`flash ${feedback === 'bad' ? 'bad' : ''}`} />}
        {floatPts !== null && <div className="float-score">+{floatPts}</div>}
        <div className="runway" aria-label="闯关进度">
          <div className="runway-line">
            <span className="runway-fill" style={{ width: `${fillPct}%` }} />
          </div>
          <div className="runway-dots">
            {level.obstacles.map((o, i) => (
              <span
                key={o.id}
                className={`run-dot ${i < clearedCount ? 'done' : ''} ${i === index ? 'current' : ''}`}
              />
            ))}
          </div>
          <div
            className="avatar-run on-runway"
            style={{
              left: `calc(${avatarPct}% + 4px)`,
              transform: `scale(${1 + Math.min(combo, 3) * 0.04})`,
            }}
          >
            {outfit.emoji}
          </div>
          <div
            className={`obstacle-visual on-runway-end ${clearedAnim ? 'cleared' : ''} ${shake ? 'shake' : ''} ${
              feedback === 'good' ? 'pulse-win' : ''
            }`}
          >
            {obstacleEmoji(obstacle.kind, continent.id)}
          </div>
        </div>
      </div>

      <div className="panel prompt-box">
        <div className="combo">{combo >= 2 ? `连击 ×${combo}${combo >= 3 ? ' 火焰加成！' : ''}` : ' '}</div>
        <h2>
          {actionVerb(obstacle.kind)}：{obstacle.prompt}
        </h2>
        <div className="choices">
          {obstacle.choices.map((c) => {
            let cls = 'choice'
            if (picked === c) cls += c === obstacle.answer ? ' correct' : ' wrong'
            return (
              <button key={c} type="button" className={cls} disabled={locked} onClick={() => answer(c)}>
                {c}
              </button>
            )
          })}
        </div>
        <p className="hint">{picked && picked !== obstacle.answer ? `提示：${obstacle.hint}` : '选对就能前进！'}</p>
      </div>
    </div>
  )
}
