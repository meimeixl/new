export type SubjectId = 'chinese' | 'math' | 'english'
export type ObstacleKind = 'door' | 'bridge' | 'monster'
export type LevelKind = 'normal' | 'treasure' | 'boss'

export interface Obstacle {
  id: string
  kind: ObstacleKind
  prompt: string
  choices: string[]
  answer: string
  hint: string
  knowledgeId: string
}

export interface Level {
  id: string
  subject: SubjectId
  title: string
  goal: string
  kind: LevelKind
  knowledgeIds: string[]
  obstacles: Obstacle[]
  baseGems: number
}

export interface Continent {
  id: SubjectId
  name: string
  tagline: string
  accent: string
  levels: Level[]
}

export interface Outfit {
  id: string
  name: string
  price: number
  emoji: string
  desc: string
}

export interface SaveData {
  stars: number
  gems: number
  unlockedOutfits: string[]
  equippedOutfit: string
  levelStars: Record<string, number>
  clearedKnowledge: string[]
  missBag: string[]
  /** Lifetime best combo across cleared runs */
  bestCombo: number
}
