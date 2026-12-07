import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Codex } from './components/Codex'
import { ContinentMap } from './components/ContinentMap'
import { Home } from './components/Home'
import { LevelPlay } from './components/LevelPlay'
import { Result } from './components/Result'
import { Shop } from './components/Shop'
import {
  CONTINENTS,
  OUTFITS,
  REVIEW_LEVEL_ID,
  buildReviewLevel,
  getBadgeMeta,
  getContinent,
  getLevel,
} from './data/continents'
import type { Level, SaveData, SubjectId } from './data/types'
import { warmAudio } from './lib/audio'
import { calcStars, loadSave, pushMissIds, removeMissIds, writeSave } from './lib/save'

type Screen =
  | { name: 'home' }
  | { name: 'map'; subject: SubjectId }
  | { name: 'level'; levelId: string; review?: boolean }
  | {
      name: 'result'
      levelId: string
      stars: number
      gemsEarned: number
      isNewBest: boolean
      comboMax: number
      unlockedNext: boolean
      isBestCombo: boolean
      newBadgeId?: string
      isReview: boolean
    }
  | { name: 'shop' }
  | { name: 'codex' }

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave())
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => {
    writeSave(save)
  }, [save])

  const reviewLevel = useMemo(() => buildReviewLevel(save.missBag), [save.missBag])

  const patchSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => updater(prev))
  }, [])

  function resolvePlayable(levelId: string): { continent: (typeof CONTINENTS)[0]; level: Level } | undefined {
    if (levelId === REVIEW_LEVEL_ID) {
      const built = buildReviewLevel(save.missBag)
      if (!built) return undefined
      const continent = getContinent(built.subject) ?? CONTINENTS[0]
      return { continent, level: built }
    }
    return getLevel(levelId)
  }

  function handleClear(
    levelId: string,
    result: { mistakes: number; comboMax: number; gemsEarned: number; missedIds: string[] },
  ) {
    const isReview = levelId === REVIEW_LEVEL_ID
    const found = resolvePlayable(levelId)
    if (!found) return
    const stars = calcStars(result.mistakes)
    const prevBest = isReview ? 0 : (save.levelStars[levelId] ?? 0)
    const isNewBest = !isReview && stars > prevBest
    const starDelta = isReview ? 0 : Math.max(0, stars - prevBest)
    const levels = found.continent.levels
    const idx = levels.findIndex((l) => l.id === levelId)
    const next = !isReview ? levels[idx + 1] : undefined
    const unlockedNext = Boolean(next && prevBest === 0)
    const isBestCombo = result.comboMax > (save.bestCombo ?? 0)
    const badgeId = found.level.badgeId
    const alreadyHasBadge = badgeId ? save.badges.includes(badgeId) : true
    const newBadgeId = badgeId && !alreadyHasBadge ? badgeId : undefined

    patchSave((prev) => {
      const knowledge = new Set(prev.clearedKnowledge)
      for (const k of found.level.knowledgeIds) knowledge.add(k)
      // 答错时已通过 onMiss 写入 missBag，结算不再重复累加
      let missBag = prev.missBag
      if (isReview) {
        missBag = removeMissIds(missBag, found.level.obstacles.map((o) => o.id))
      }
      const badges = newBadgeId ? [...prev.badges, newBadgeId] : prev.badges
      return {
        ...prev,
        gems: prev.gems + result.gemsEarned,
        stars: prev.stars + starDelta,
        levelStars: isReview
          ? prev.levelStars
          : {
              ...prev.levelStars,
              [levelId]: Math.max(prevBest, stars),
            },
        clearedKnowledge: [...knowledge],
        bestCombo: Math.max(prev.bestCombo ?? 0, result.comboMax),
        missBag,
        badges,
      }
    })

    setScreen({
      name: 'result',
      levelId,
      stars,
      gemsEarned: result.gemsEarned,
      isNewBest,
      comboMax: result.comboMax,
      unlockedNext,
      isBestCombo,
      newBadgeId,
      isReview,
    })
  }

  function goNextAfterResult(levelId: string) {
    if (levelId === REVIEW_LEVEL_ID) {
      setScreen({ name: 'home' })
      return
    }
    const found = getLevel(levelId)
    if (!found) {
      setScreen({ name: 'home' })
      return
    }
    const levels = found.continent.levels
    const idx = levels.findIndex((l) => l.id === levelId)
    const next = levels[idx + 1]
    if (next) {
      setScreen({ name: 'level', levelId: next.id })
    } else {
      setScreen({ name: 'map', subject: found.continent.id })
    }
  }

  let body: ReactNode = null

  if (screen.name === 'home') {
    body = (
      <Home
        save={save}
        reviewReady={Boolean(reviewLevel)}
        onOpenContinent={(id) => setScreen({ name: 'map', subject: id })}
        onOpenShop={() => setScreen({ name: 'shop' })}
        onOpenCodex={() => setScreen({ name: 'codex' })}
        onPlayReview={() => {
          warmAudio()
          setScreen({ name: 'level', levelId: REVIEW_LEVEL_ID, review: true })
        }}
      />
    )
  } else if (screen.name === 'map') {
    const continent = getContinent(screen.subject)
    if (!continent) {
      body = <p>找不到大陆</p>
    } else {
      body = (
        <ContinentMap
          continent={continent}
          save={save}
          reviewReady={Boolean(reviewLevel)}
          onBack={() => setScreen({ name: 'home' })}
          onPlay={(levelId) => {
            warmAudio()
            setScreen({ name: 'level', levelId })
          }}
          onPlayReview={() => {
            warmAudio()
            setScreen({ name: 'level', levelId: REVIEW_LEVEL_ID, review: true })
          }}
        />
      )
    }
  } else if (screen.name === 'level') {
    const found = resolvePlayable(screen.levelId)
    if (!found) {
      body = (
        <div className="panel">
          <p>复习怪还没攒够错题（至少 2 道）。先去主线闯关吧！</p>
          <button className="btn btn-primary" type="button" onClick={() => setScreen({ name: 'home' })}>
            回首页
          </button>
        </div>
      )
    } else {
      body = (
        <LevelPlay
          key={`${screen.levelId}-${found.level.obstacles.map((o) => o.id).join('-')}`}
          continent={found.continent}
          level={found.level}
          outfitId={save.equippedOutfit}
          onExit={() =>
            screen.levelId === REVIEW_LEVEL_ID
              ? setScreen({ name: 'home' })
              : setScreen({ name: 'map', subject: found.continent.id })
          }
          onClear={(result) => handleClear(screen.levelId, result)}
          onFail={(missed) =>
            patchSave((prev) => ({
              ...prev,
              missBag: pushMissIds(prev.missBag, missed),
            }))
          }
          onMiss={(obstacleId) =>
            patchSave((prev) => ({
              ...prev,
              missBag: pushMissIds(prev.missBag, [obstacleId]),
            }))
          }
        />
      )
    }
  } else if (screen.name === 'result') {
    const found = resolvePlayable(screen.levelId)
    const badge = screen.newBadgeId ? getBadgeMeta(screen.newBadgeId) : undefined
    body = found ? (
      <Result
        level={found.level}
        stars={screen.stars}
        gemsEarned={screen.gemsEarned}
        isNewBest={screen.isNewBest}
        comboMax={screen.comboMax}
        unlockedNext={screen.unlockedNext}
        isBestCombo={screen.isBestCombo}
        newBadge={badge}
        isReview={screen.isReview}
        onNext={() => goNextAfterResult(screen.levelId)}
        onMap={() =>
          screen.isReview
            ? setScreen({ name: 'home' })
            : setScreen({ name: 'map', subject: found.continent.id })
        }
      />
    ) : (
      <p>结算异常</p>
    )
  } else if (screen.name === 'shop') {
    body = (
      <Shop
        save={save}
        onBack={() => setScreen({ name: 'home' })}
        onBuy={(outfitId) => {
          const item = OUTFITS.find((o) => o.id === outfitId)
          if (!item) return
          patchSave((prev) => {
            if (prev.gems < item.price || prev.unlockedOutfits.includes(outfitId)) return prev
            return {
              ...prev,
              gems: prev.gems - item.price,
              unlockedOutfits: [...prev.unlockedOutfits, outfitId],
              equippedOutfit: outfitId,
            }
          })
        }}
        onEquip={(outfitId) =>
          patchSave((prev) => ({
            ...prev,
            equippedOutfit: outfitId,
          }))
        }
      />
    )
  } else if (screen.name === 'codex') {
    body = <Codex save={save} onBack={() => setScreen({ name: 'home' })} />
  }

  return <div className="app-shell">{body}</div>
}
