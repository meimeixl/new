import type { Continent, Level, Obstacle, Outfit, SubjectId } from './types'
import { CHINESE_BANK } from './curriculum/chinese/bank'
import { buildChineseLevels, chineseCoverageMeta } from './curriculum/chinese/levels'
import { ENGLISH_BANK } from './curriculum/english/bank'
import { buildEnglishLevels } from './curriculum/english/levels'
import { MATH_BANK } from './curriculum/math/bank'
import { buildMathLevels } from './curriculum/math/levels'
import { KNOWLEDGE_LABELS as LABELS } from './knowledgeLabels'

export const OUTFITS: Outfit[] = [
  { id: 'basic', name: '勇敢学员', price: 0, emoji: '🧒', desc: '出发时的样子' },
  { id: 'hat', name: '探险帽', price: 30, emoji: '🧢', desc: '爬山开路更精神' },
  { id: 'cape', name: '通关披风', price: 50, emoji: '🦸', desc: '连击时特别帅' },
  { id: 'crown', name: '知识王冠', price: 80, emoji: '👑', desc: '三星收集者专属' },
]

export const KNOWLEDGE_LABELS = LABELS

/** 全量可索引题库（首批）；关卡由抽样/切块生成，单关仍短 */
export const ALL_BANKS = {
  chinese: CHINESE_BANK,
  math: MATH_BANK,
  english: ENGLISH_BANK,
} as const

/**
 * 关卡题库：知识点对齐 FreePEP 人教版小学目录（1–6 年级渐进）。
 * 题面全部自编，不抄录教材原文/插图。英语 FreePEP 多从三年级起，低年级为启蒙略扩。
 * 单关障碍少（普通/宝藏约 3 题，Boss 可至 5 题），注意力友好。
 */
export const CONTINENTS: Continent[] = [
  {
    id: 'chinese',
    name: '汉字山',
    tagline: '开石门，认汉字 · 生字词语古诗',
    accent: '#e07a3d',
    badge: { id: 'badge-chinese', name: '汉字山徽章', emoji: '🏔️' },
    levels: buildChineseLevels(),
  },
  {
    id: 'math',
    name: '算术谷',
    tagline: '修桥打怪 · 四则·单位·几何',
    accent: '#3d8fe0',
    badge: { id: 'badge-math', name: '算术谷徽章', emoji: '🧮' },
    levels: buildMathLevels(),
  },
  {
    id: 'english',
    name: '单词岛',
    tagline: '寻宝拼句 · 小学单词短语',
    accent: '#3dbf7a',
    badge: { id: 'badge-english', name: '单词岛徽章', emoji: '🏝️' },
    levels: buildEnglishLevels(),
  },
]

export const REVIEW_LEVEL_ID = 'review-monster'

export function getContinent(id: string) {
  return CONTINENTS.find((c) => c.id === id)
}

export function getLevel(levelId: string) {
  for (const c of CONTINENTS) {
    const level = c.levels.find((l) => l.id === levelId)
    if (level) return { continent: c, level }
  }
  return undefined
}

export function getBadgeMeta(badgeId: string) {
  return CONTINENTS.find((c) => c.badge.id === badgeId)?.badge
}

export function allObstacles(): Obstacle[] {
  const list: Obstacle[] = []
  for (const c of CONTINENTS) {
    for (const level of c.levels) {
      list.push(...level.obstacles)
    }
  }
  return list
}

export function findObstacle(id: string): Obstacle | undefined {
  return allObstacles().find((o) => o.id === id)
}

/** 用 missBag 生成复习怪短关（2〜3 题），不挡主线 */
export function buildReviewLevel(missBag: string[]): Level | null {
  const unique = [...new Set(missBag)].reverse()
  const picked: Obstacle[] = []
  for (const id of unique) {
    const ob = findObstacle(id)
    if (ob) picked.push({ ...ob, kind: 'monster' })
    if (picked.length >= 3) break
  }
  if (picked.length < 2) return null

  const subject: SubjectId =
    CONTINENTS.find((c) =>
      c.levels.some((l) => l.obstacles.some((o) => o.id === picked[0].id)),
    )?.id ?? 'chinese'

  return {
    id: REVIEW_LEVEL_ID,
    subject,
    title: '复习怪出击',
    goal: '打回错过的题，赢更高宝石！',
    kind: 'review',
    knowledgeIds: [...new Set(picked.map((p) => p.knowledgeId))],
    obstacles: picked,
    baseGems: 40,
    source: {
      grade: '复习',
      volume: '错题袋',
      book: '主线错题重打',
      topic: '间隔巩固 · 不挡主线',
    },
  }
}

export function formatSourceLine(level: Level): string {
  if (!level.source) return ''
  const { grade, volume, book, topic } = level.source
  return `${grade}${volume} · ${book} · ${topic}`
}

/** 规模统计：给文档/验收用 */
export function curriculumStats() {
  const bankTotal =
    CHINESE_BANK.length + MATH_BANK.length + ENGLISH_BANK.length
  const levels = CONTINENTS.map((c) => ({
    id: c.id,
    levels: c.levels.length,
    obstacles: c.levels.reduce((n, l) => n + l.obstacles.length, 0),
  }))
  return {
    bankTotal,
    banks: {
      chinese: CHINESE_BANK.length,
      math: MATH_BANK.length,
      english: ENGLISH_BANK.length,
    },
    chineseSampling: chineseCoverageMeta(),
    levels,
    levelTotal: levels.reduce((n, l) => n + l.levels, 0),
    obstacleTotal: levels.reduce((n, l) => n + l.obstacles, 0),
  }
}
