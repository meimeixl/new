export type SubjectId = 'chinese' | 'math' | 'english'
export type ObstacleKind = 'door' | 'bridge' | 'monster'
export type QuestionFormat = 'choice' | 'drag'
export type LevelKind = 'normal' | 'treasure' | 'boss' | 'review'
export type VolumeId = '上册' | '下册' | '全一册'

export interface CurriculumSource {
  /** 年级，如「二年级」 */
  grade: string
  /** 册次，如「上册」 */
  volume: string
  /** 课本简称，如「人教版语文」 */
  book: string
  /** 知识点一句话（自编映射，非教材原文） */
  topic: string
}

/** 可扩展题库条目：按年级册次知识点索引，可分批入库 */
export interface BankItem {
  id: string
  subject: SubjectId
  /** 1–6 */
  grade: number
  volume: VolumeId
  knowledgeId: string
  kind: ObstacleKind
  format?: QuestionFormat
  prompt: string
  choices: string[]
  answer: string
  hint: string
  /** 可选标签：生字 / 词语 / 古诗 / 运算 … */
  tags?: string[]
}

/** 课标目录节点：结构可容纳全量，首批可部分填题 */
export interface CurriculumNode {
  id: string
  subject: SubjectId
  grade: number
  volume: VolumeId
  knowledgeId: string
  label: string
  book: string
  topic: string
  /** first-batch | stub | planned */
  coverage: 'first-batch' | 'stub' | 'planned'
}

export interface Obstacle {
  id: string
  kind: ObstacleKind
  /** 默认 choice；drag = 拖放组词/拼句 */
  format?: QuestionFormat
  prompt: string
  /** choice：选项；drag：可拖词块池 */
  choices: string[]
  /** choice：正确选项；drag：用 | 连接的正确顺序 */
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
  /** FreePEP / 人教版知识点出处（自编题） */
  source?: CurriculumSource
  /** Boss 通关徽章 id */
  badgeId?: string
}

export interface Continent {
  id: SubjectId
  name: string
  tagline: string
  accent: string
  levels: Level[]
  badge: { id: string; name: string; emoji: string }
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
  /** 错过的题目 obstacle id，驱动复习怪 */
  missBag: string[]
  /** Lifetime best combo across cleared runs */
  bestCombo: number
  /** 已点亮的 Boss / 大陆徽章 */
  badges: string[]
}
