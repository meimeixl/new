import type { BankItem, CurriculumSource, Level, LevelKind, Obstacle, SubjectId } from '../types'
import { CURRICULUM_CATALOG } from './catalog'

function knowledgeLabel(id: string): string {
  return CURRICULUM_CATALOG.find((n) => n.knowledgeId === id)?.label ?? id
}

export function gradeLabel(grade: number): string {
  const map: Record<number, string> = {
    1: '一年级',
    2: '二年级',
    3: '三年级',
    4: '四年级',
    5: '五年级',
    6: '六年级',
  }
  return map[grade] ?? `${grade}年级`
}

export function itemToObstacle(item: BankItem): Obstacle {
  return {
    id: item.id,
    kind: item.kind,
    format: item.format,
    prompt: item.prompt,
    choices: item.choices,
    answer: item.answer,
    hint: item.hint,
    knowledgeId: item.knowledgeId,
  }
}

export interface PackSpec {
  id: string
  title: string
  goal: string
  kind?: LevelKind
  baseGems?: number
  badgeId?: string
  book: string
  /** 从 bank 中按 id 取题；保持短关 3〜5 题 */
  itemIds: string[]
}

export function packLevel(
  subject: SubjectId,
  bankById: Map<string, BankItem>,
  spec: PackSpec,
): Level {
  const items = spec.itemIds.map((id) => {
    const item = bankById.get(id)
    if (!item) throw new Error(`Missing bank item: ${id}`)
    return item
  })
  if (items.length < 2 || items.length > 5) {
    throw new Error(`Level ${spec.id} must have 2–5 obstacles, got ${items.length}`)
  }
  const first = items[0]
  const source: CurriculumSource = {
    grade: gradeLabel(first.grade),
    volume: first.volume === '全一册' ? '全一册' : first.volume,
    book: spec.book,
    topic: [...new Set(items.map((i) => knowledgeLabel(i.knowledgeId)))].join(' · '),
  }
  return {
    id: spec.id,
    subject,
    title: spec.title,
    goal: spec.goal,
    kind: spec.kind ?? 'normal',
    knowledgeIds: [...new Set(items.map((i) => i.knowledgeId))],
    obstacles: items.map(itemToObstacle),
    baseGems: spec.baseGems ?? (spec.kind === 'boss' ? 30 : spec.kind === 'treasure' ? 16 : 12),
    source,
    badgeId: spec.badgeId,
  }
}

/** 按年级→册次→知识点稳定排序，便于渐进解锁 */
export function sortBank(items: BankItem[]): BankItem[] {
  const volRank = (v: string) => (v === '上册' ? 0 : v === '下册' ? 1 : 2)
  return [...items].sort((a, b) => {
    if (a.grade !== b.grade) return a.grade - b.grade
    if (volRank(a.volume) !== volRank(b.volume)) return volRank(a.volume) - volRank(b.volume)
    if (a.knowledgeId !== b.knowledgeId) return a.knowledgeId.localeCompare(b.knowledgeId)
    return a.id.localeCompare(b.id)
  })
}

/** 将题库按每关 size 道切成短关（末关可标 boss） */
export function chunkIntoLevels(
  subject: SubjectId,
  items: BankItem[],
  opts: {
    idPrefix: string
    book: string
    size?: number
    titleFor: (chunk: BankItem[], index: number, total: number) => string
    goalFor: (chunk: BankItem[], index: number, total: number) => string
    bossBadgeId?: string
    treasureEvery?: number
  },
): Level[] {
  const size = opts.size ?? 3
  const sorted = sortBank(items)
  const chunks: BankItem[][] = []
  for (let i = 0; i < sorted.length; i += size) {
    chunks.push(sorted.slice(i, i + size))
  }
  // 合并末尾过短碎片到前一关，避免 1 题关
  if (chunks.length >= 2 && chunks[chunks.length - 1].length < 2) {
    const last = chunks.pop()!
    chunks[chunks.length - 1].push(...last)
  }

  const bankById = new Map(sorted.map((it) => [it.id, it]))
  return chunks.map((chunk, index) => {
    const total = chunks.length
    const isBoss = Boolean(opts.bossBadgeId) && index === total - 1
    const isTreasure = !isBoss && opts.treasureEvery != null && (index + 1) % opts.treasureEvery === 0
    return packLevel(subject, bankById, {
      id: `${opts.idPrefix}-${index + 1}`,
      title: opts.titleFor(chunk, index, total),
      goal: opts.goalFor(chunk, index, total),
      kind: isBoss ? 'boss' : isTreasure ? 'treasure' : 'normal',
      badgeId: isBoss ? opts.bossBadgeId : undefined,
      book: opts.book,
      itemIds: chunk.map((c) => c.id),
      baseGems: isBoss ? 32 : isTreasure ? 18 : 12,
    })
  })
}
