import type { Level } from '../../types'
import { chunkIntoLevels, gradeLabel } from '../pack'
import { MATH_BANK } from './bank'

const TOPIC_HINT: Record<string, string> = {
  'math.add': '加法桥',
  'math.sub': '减法桥',
  'math.mul': '乘法关',
  'math.div': '除法关',
  'math.compare': '比较湾',
  'math.shape': '图形湾',
  'math.within': '万以内关',
  'math.unit': '单位换算',
  'math.peri': '周长关',
  'math.area': '面积关',
  'math.area.composite': '组合面积',
  'math.large': '大数坡',
  'math.ops': '四则关',
  'math.fraction': '分数谷',
  'math.decimal': '小数谷',
  'math.percent': '百分数',
  'math.ratio': '比的化简',
  'math.mix': '综合谷',
}

function topicTitle(knowledgeId: string): string {
  const entries = Object.entries(TOPIC_HINT).sort((a, b) => b[0].length - a[0].length)
  for (const [prefix, label] of entries) {
    if (knowledgeId.startsWith(prefix) || knowledgeId === prefix) return label
  }
  return '算术关'
}

export function buildMathLevels(): Level[] {
  return chunkIntoLevels('math', MATH_BANK, {
    idPrefix: 'ma',
    book: '人教版数学',
    size: 3,
    treasureEvery: 4,
    bossBadgeId: 'badge-math',
    titleFor: (chunk, index, total) => {
      if (index === total - 1) return '山谷算王'
      const g = gradeLabel(chunk[0].grade)
      const vol = chunk[0].volume === '全一册' ? '' : chunk[0].volume
      return `${g}${vol}·${topicTitle(chunk[0].knowledgeId)}·${index + 1}`
    },
    goalFor: (chunk, index, total) => {
      if (index === total - 1) return '击败算王，点亮算术谷徽章'
      const tags = [...new Set(chunk.flatMap((c) => c.tags ?? []))]
      return `修好 ${chunk.length} 处障碍（${tags.join('·') || '数学'}）`
    },
  })
}
