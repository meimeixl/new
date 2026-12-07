import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Codex } from './components/Codex'
import { ContinentMap } from './components/ContinentMap'
import { Home } from './components/Home'
import { LevelPlay } from './components/LevelPlay'
import { Result } from './components/Result'
import { Shop } from './components/Shop'
import { OUTFITS, getContinent, getLevel } from './data/continents'
import type { SaveData, SubjectId } from './data/types'
import { calcStars, loadSave, writeSave } from './lib/save'

type Screen =
  | { name: 'home' }
  | { name: 'map'; subject: SubjectId }
  | { name: 'level'; levelId: string }
  | {
      name: 'result'
      levelId: string
      stars: number
      gemsEarned: number
      isNewBest: boolean
      comboMax: number
      unlockedNext: boolean
      isBestCombo: boolean
    }
  | { name: 'shop' }
  | { name: 'codex' }

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave())
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  useEffect(() => {
    writeSave(save)
  }, [save])

  const patchSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => updater(prev))
  }, [])

  function handleClear(
    levelId: string,
    result: { mistakes: number; comboMax: number; gemsEarned: number },
  ) {
    const found = getLevel(levelId)
    if (!found) return
    const stars = calcStars(result.mistakes)
    const prevBest = save.levelStars[levelId] ?? 0
    const isNewBest = stars > prevBest
    const starDelta = Math.max(0, stars - prevBest)
    const levels = found.continent.levels
    const idx = levels.findIndex((l) => l.id === levelId)
    const next = levels[idx + 1]
    const unlockedNext = Boolean(next && prevBest === 0)
    const isBestCombo = result.comboMax > (save.bestCombo ?? 0)

    patchSave((prev) => {
      const knowledge = new Set(prev.clearedKnowledge)
      for (const k of found.level.knowledgeIds) knowledge.add(k)
      return {
        ...prev,
        gems: prev.gems + result.gemsEarned,
        stars: prev.stars + starDelta,
        levelStars: {
          ...prev.levelStars,
          [levelId]: Math.max(prevBest, stars),
        },
        clearedKnowledge: [...knowledge],
        bestCombo: Math.max(prev.bestCombo ?? 0, result.comboMax),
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
    })
  }

  function goNextAfterResult(levelId: string) {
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
        onOpenContinent={(id) => setScreen({ name: 'map', subject: id })}
        onOpenShop={() => setScreen({ name: 'shop' })}
        onOpenCodex={() => setScreen({ name: 'codex' })}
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
          onBack={() => setScreen({ name: 'home' })}
          onPlay={(levelId) => setScreen({ name: 'level', levelId })}
        />
      )
    }
  } else if (screen.name === 'level') {
    const found = getLevel(screen.levelId)
    if (!found) {
      body = <p>找不到关卡</p>
    } else {
      body = (
        <LevelPlay
          key={screen.levelId}
          continent={found.continent}
          level={found.level}
          outfitId={save.equippedOutfit}
          onExit={() => setScreen({ name: 'map', subject: found.continent.id })}
          onClear={(result) => handleClear(screen.levelId, result)}
          onFail={(missed) =>
            patchSave((prev) => ({
              ...prev,
              missBag: [...prev.missBag, ...missed].slice(-40),
            }))
          }
        />
      )
    }
  } else if (screen.name === 'result') {
    const found = getLevel(screen.levelId)
    body = found ? (
      <Result
        level={found.level}
        stars={screen.stars}
        gemsEarned={screen.gemsEarned}
        isNewBest={screen.isNewBest}
        comboMax={screen.comboMax}
        unlockedNext={screen.unlockedNext}
        isBestCombo={screen.isBestCombo}
        onNext={() => goNextAfterResult(screen.levelId)}
        onMap={() => setScreen({ name: 'map', subject: found.continent.id })}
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
