import type { BankItem, Level } from '../../types'
import { chunkIntoLevels, gradeLabel, sortBank } from '../pack'
import { CHINESE_BANK } from './bank'

const TOPIC_HINT: Record<string, string> = {
  'cn.char': '生字门',
  'cn.word': '词语桥',
  'cn.poem': '古诗坡',
  'cn.sentence': '排句台',
  'cn.idiom': '成语谷',
  'cn.rhetoric': '修辞岭',
  'cn.conj': '关联关',
  'cn.classical': '文言径',
  'cn.summary': '综合峰',
}

function topicTitle(knowledgeId: string): string {
  for (const [prefix, label] of Object.entries(TOPIC_HINT)) {
    if (knowledgeId.startsWith(prefix)) return label
  }
  return '语文关'
}

/**
 * 生字词表可很大：结构保留全量 CHINESE_BANK，
 * 关卡按「年级×册次×知识点」抽样（每节点最多 maxPerNode 题），保证短关可玩。
 */
function sampleForLevels(bank: BankItem[], maxPerNode = 6): BankItem[] {
  const sorted = sortBank(bank)
  const groups = new Map<string, BankItem[]>()
  for (const item of sorted) {
    const key = `${item.grade}|${item.volume}|${item.knowledgeId}`
    const list = groups.get(key) ?? []
    list.push(item)
    groups.set(key, list)
  }
  const picked: BankItem[] = []
  for (const list of groups.values()) {
    // 生字节点抽样；词语/古诗等本身较少则尽量全收
    const isChar = list[0]?.knowledgeId.includes('.char.')
    const limit = isChar ? maxPerNode : Math.max(maxPerNode, list.length)
    picked.push(...list.slice(0, limit))
  }
  return picked
}

export function buildChineseLevels(): Level[] {
  const sampled = sampleForLevels(CHINESE_BANK, 6)
  return chunkIntoLevels('chinese', sampled, {
    idPrefix: 'cn',
    book: '人教版语文',
    size: 3,
    treasureEvery: 5,
    bossBadgeId: 'badge-chinese',
    titleFor: (chunk, index, total) => {
      if (index === total - 1) return '山顶字灵'
      const g = gradeLabel(chunk[0].grade)
      const vol = chunk[0].volume === '全一册' ? '' : chunk[0].volume
      return `${g}${vol}·${topicTitle(chunk[0].knowledgeId)}`
    },
    goalFor: (chunk, index, total) => {
      if (index === total - 1) return '击败字灵，点亮汉字山徽章'
      const tags = [...new Set(chunk.flatMap((c) => c.tags ?? []))]
      return `闯过 ${chunk.length} 道关卡（${tags.join('·') || '语文'}）`
    },
  })
}

/** 词表规模 vs 已进关规模（缺口补全用） */
export function chineseCoverageMeta() {
  const sampled = sampleForLevels(CHINESE_BANK, 6)
  return {
    bankSize: CHINESE_BANK.length,
    inLevels: sampled.length,
    reservedForNextPass: CHINESE_BANK.length - sampled.length,
  }
}
