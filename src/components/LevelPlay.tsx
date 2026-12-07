import { useEffect, useMemo, useState } from 'react'
import { formatSourceLine } from '../data/continents'
import type { Continent, Level, Obstacle } from '../data/types'
import { playCorrect, playWrong, startBgm, stopBgm, warmAudio } from '../lib/audio'
import { outfitById } from '../lib/save'
import {
  extractSpeakTarget,
  speakableFromAnswer,
  speakFeedback,
  stopLearningSpeak,
  stopSpeaking,
} from '../lib/speech'
import { MuteButton } from './MuteButton'
import { SpeakButton } from './SpeakButton'

interface ClearResult {
  mistakes: number
  comboMax: number
  gemsEarned: number
  missedIds: string[]
}

interface Props {
  continent: Continent
  level: Level
  outfitId: string
  onExit: () => void
  onClear: (result: ClearResult) => void
  onFail: (missed: string[]) => void
  onMiss?: (obstacleId: string) => void
}

type Phase = 'intro' | 'play' | 'fail'

function obstacleEmoji(kind: Obstacle['kind'], subject: string, isReview: boolean) {
  if (isReview) return '👹'
  if (kind === 'door') return subject === 'english' ? '🧰' : '🚪'
  if (kind === 'bridge') return '🌉'
  return '👾'
}

function actionVerb(kind: Obstacle['kind'], format?: Obstacle['format']) {
  if (format === 'drag') return '拖组'
  if (kind === 'door') return '开门'
  if (kind === 'bridge') return '修桥'
  return '打怪'
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function dragAnswerParts(answer: string) {
  return answer.split('|')
}

export function LevelPlay({
  continent,
  level,
  outfitId,
  onExit,
  onClear,
  onFail,
  onMiss,
}: Props) {
  const outfit = outfitById(outfitId)
  const isReview = level.kind === 'review'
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
  const [slots, setSlots] = useState<(string | null)[]>([])
  const [bank, setBank] = useState<string[]>([])

  const obstacle = level.obstacles[index]
  const isDrag = obstacle?.format === 'drag'
  /** 识字题：汉字山主线，或复习怪里语文知识点 */
  const literacySpeak = Boolean(
    obstacle && (level.subject === 'chinese' || obstacle.knowledgeId.startsWith('cn.')),
  )
  const promptSpeak = literacySpeak && obstacle ? extractSpeakTarget(obstacle.prompt) : null
  const answerSpeak = literacySpeak && obstacle ? speakableFromAnswer(obstacle.answer) : null
  const progress = useMemo(
    () => `${Math.min(index + 1, level.obstacles.length)} / ${level.obstacles.length}`,
    [index, level.obstacles.length],
  )
  const sourceLine = formatSourceLine(level)

  useEffect(() => {
    warmAudio()
    void startBgm()
    return () => {
      stopBgm()
      stopSpeaking()
    }
  }, [])

  useEffect(() => {
    // 切题只停「听发音」，表扬短句可自然播完
    stopLearningSpeak()
  }, [index])

  useEffect(() => {
    if (phase !== 'intro') return
    const t = window.setTimeout(() => setPhase('play'), 1600)
    return () => window.clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase === 'fail') stopBgm()
    if (phase === 'intro') void startBgm()
  }, [phase])

  useEffect(() => {
    if (!feedback) return
    const t = window.setTimeout(() => setFeedback(null), 350)
    return () => window.clearTimeout(t)
  }, [feedback])

  useEffect(() => {
    if (!obstacle || obstacle.format !== 'drag') {
      setSlots([])
      setBank([])
      return
    }
    const parts = dragAnswerParts(obstacle.answer)
    setSlots(Array.from({ length: parts.length }, () => null))
    setBank(shuffle(obstacle.choices))
  }, [obstacle])

  function finishWin(nextMistakes: number, nextComboMax: number, nextMissed: string[]) {
    const mult = nextComboMax >= 3 ? 1.5 : 1
    const reviewBonus = isReview ? 1.25 : 1
    const gemsEarned = Math.round(level.baseGems * mult * reviewBonus)
    onClear({
      mistakes: nextMistakes,
      comboMax: nextComboMax,
      gemsEarned,
      missedIds: nextMissed,
    })
  }

  function markWrong(obstacleId: string) {
    setMissed((m) => [...m, obstacleId])
    onMiss?.(obstacleId)
  }

  function handleCorrect(nextComboBase: number) {
    void playCorrect()
    void speakFeedback('correct')
    setFeedback('good')
    const nextCombo = nextComboBase + 1
    setCombo(nextCombo)
    setComboMax((m) => Math.max(m, nextCombo))
    const pts = 10 + (nextCombo >= 3 ? 10 : 0) + (isReview ? 5 : 0)
    setFloatPts(pts)
    setClearedAnim(true)

    window.setTimeout(() => {
      setFloatPts(null)
      setClearedAnim(false)
      setPicked(null)
      setLocked(false)
      const next = index + 1
      if (next >= level.obstacles.length) {
        stopBgm()
        finishWin(mistakes, Math.max(comboMax, nextCombo), missed)
      } else {
        setIndex(next)
      }
    }, 520)
  }

  function handleIncorrect() {
    if (!obstacle) return
    void playWrong()
    const nextHearts = hearts - 1
    // 最后一颗心掉完时改播「失败鼓励」，避免叠两句
    void speakFeedback(nextHearts > 0 ? 'wrong' : 'fail')
    setFeedback('bad')
    setShake(true)
    const nextMistakes = mistakes + 1
    setHearts(nextHearts)
    setMistakes(nextMistakes)
    setCombo(0)
    markWrong(obstacle.id)

    window.setTimeout(() => {
      setShake(false)
      setPicked(null)
      setLocked(false)
      if (isDrag) {
        const parts = dragAnswerParts(obstacle.answer)
        setSlots(Array.from({ length: parts.length }, () => null))
        setBank(shuffle(obstacle.choices))
      }
      if (nextHearts <= 0) {
        setPhase('fail')
        onFail([...missed, obstacle.id])
      }
    }, 450)
  }

  function answer(choice: string) {
    if (!obstacle || locked || phase !== 'play' || isDrag) return
    setLocked(true)
    setPicked(choice)
    if (choice === obstacle.answer) {
      handleCorrect(combo)
      return
    }
    handleIncorrect()
  }

  function placeToken(token: string, bankIndex: number) {
    if (!obstacle || locked || phase !== 'play' || !isDrag) return
    const emptyIdx = slots.findIndex((s) => s === null)
    if (emptyIdx < 0) return
    const nextSlots = [...slots]
    nextSlots[emptyIdx] = token
    const nextBank = bank.filter((_, i) => i !== bankIndex)
    setSlots(nextSlots)
    setBank(nextBank)

    if (nextSlots.every((s) => s !== null)) {
      setLocked(true)
      const joined = nextSlots.join('|')
      if (joined === obstacle.answer) {
        handleCorrect(combo)
      } else {
        handleIncorrect()
      }
    }
  }

  function clearSlot(slotIndex: number) {
    if (locked || phase !== 'play' || !isDrag) return
    const token = slots[slotIndex]
    if (!token) return
    const nextSlots = [...slots]
    nextSlots[slotIndex] = null
    setSlots(nextSlots)
    setBank((b) => [...b, token])
  }

  if (phase === 'intro') {
    return (
      <div className="panel intro-banner">
        <div className="intro-top">
          <MuteButton compact />
        </div>
        <h1>{level.title}</h1>
        <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>{level.goal}</p>
        {isReview && <p className="review-tag">支线 · 奖励更高 · 不挡主线</p>}
        {sourceLine && <p className="source-line">{sourceLine}</p>}
        <p className="muted">准备……用知识{actionVerb(obstacle?.kind ?? 'door', obstacle?.format)}！</p>
      </div>
    )
  }

  if (phase === 'fail') {
    return (
      <div className="panel result-banner">
        <div className="intro-top">
          <MuteButton compact />
        </div>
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
        <div className="hud-right">
          <MuteButton compact />
          <div className="chip">{isReview ? '复习怪' : '障碍'} {progress}</div>
        </div>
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
            {obstacleEmoji(obstacle.kind, continent.id, isReview)}
          </div>
        </div>
      </div>

      <div className="panel prompt-box">
        <div className="combo">{combo >= 2 ? `连击 ×${combo}${combo >= 3 ? ' 火焰加成！' : ''}` : ' '}</div>
        {sourceLine && <p className="source-line compact">{sourceLine}</p>}
        <div className="prompt-speak-row">
          <h2>
            {actionVerb(obstacle.kind, obstacle.format)}：{obstacle.prompt}
          </h2>
          {literacySpeak && (promptSpeak || answerSpeak) && (
            <SpeakButton text={promptSpeak || answerSpeak || ''} label="听发音" />
          )}
        </div>

        {isDrag ? (
          <div className="drag-board">
            <div className="drag-slots" aria-label="组词槽位">
              {slots.map((token, i) => (
                <div key={`slot-${i}`} className="speakable-item">
                  <button
                    type="button"
                    className={`drag-slot ${token ? 'filled' : ''} ${
                      locked && slots.every((s) => s)
                        ? slots.join('|') === obstacle.answer
                          ? 'correct'
                          : 'wrong'
                        : ''
                    }`}
                    disabled={locked || !token}
                    onClick={() => clearSlot(i)}
                  >
                    {token ?? '□'}
                  </button>
                  {literacySpeak && token && <SpeakButton text={token} compact />}
                </div>
              ))}
            </div>
            <p className="muted drag-hint">点下方词块填入；点槽位可拿回{literacySpeak ? '；🔊可听发音' : ''}</p>
            <div className="drag-bank">
              {bank.map((token, i) => (
                <div key={`${token}-${i}`} className="speakable-item">
                  <button
                    type="button"
                    className="drag-token"
                    disabled={locked}
                    onClick={() => placeToken(token, i)}
                  >
                    {token}
                  </button>
                  {literacySpeak && <SpeakButton text={token} compact />}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="choices">
            {obstacle.choices.map((c) => {
              let cls = 'choice'
              if (picked === c) cls += c === obstacle.answer ? ' correct' : ' wrong'
              return (
                <div key={c} className="speakable-item choice-row">
                  <button type="button" className={cls} disabled={locked} onClick={() => answer(c)}>
                    {c}
                  </button>
                  {literacySpeak && <SpeakButton text={c} compact />}
                </div>
              )
            })}
          </div>
        )}

        <p className="hint">
          {feedback === 'bad' || (picked && picked !== obstacle.answer)
            ? `提示：${obstacle.hint}`
            : isDrag
              ? '拖对顺序就能前进！'
              : '选对就能前进！'}
        </p>
      </div>
    </div>
  )
}
