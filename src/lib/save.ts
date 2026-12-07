import type { SaveData } from '../data/types'
import { OUTFITS } from '../data/continents'

const KEY = 'xiaoxue-tongguan-save-v1'

export function defaultSave(): SaveData {
  return {
    stars: 0,
    gems: 0,
    unlockedOutfits: ['basic'],
    equippedOutfit: 'basic',
    levelStars: {},
    clearedKnowledge: [],
    missBag: [],
    bestCombo: 0,
    badges: [],
  }
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultSave()
    const parsed = JSON.parse(raw) as Partial<SaveData>
    return { ...defaultSave(), ...parsed }
  } catch {
    return defaultSave()
  }
}

export function writeSave(data: SaveData) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function outfitById(id: string) {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0]
}

/** Star rating: 3 = zero mistakes, 2 = <=1 mistake, 1 = cleared with more mistakes */
export function calcStars(mistakes: number): number {
  if (mistakes <= 0) return 3
  if (mistakes <= 1) return 2
  return 1
}

/** 错题 id 去重后移到队尾，避免同一题重复累计夸大复习袋 */
export function pushMissIds(prev: string[], ids: string[], max = 40): string[] {
  if (ids.length === 0) return prev
  let next = [...prev]
  for (const id of ids) {
    next = next.filter((x) => x !== id)
    next.push(id)
  }
  return next.slice(-max)
}

export function removeMissIds(prev: string[], ids: string[]): string[] {
  if (ids.length === 0) return prev
  const drop = new Set(ids)
  return prev.filter((id) => !drop.has(id))
}
