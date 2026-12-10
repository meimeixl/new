import type { Level } from '../../types'
import { chunkIntoLevels, gradeLabel } from '../pack'
import { ENGLISH_BANK } from './bank'

const TOPIC_HINT: Record<string, string> = {
  'en.word.greeting': '问候滩',
  'en.word.color': '颜色湾',
  'en.word.number': '数字湾',
  'en.word.animal': '动物岛',
  'en.word.school': '校园箱',
  'en.word.body': '身体岸',
  'en.word.family': '家庭湾',
  'en.word.food': '食物湾',
  'en.word.time': '时间桥',
  'en.word.place': '地点桥',
  'en.word.weather': '天气岸',
  'en.word.travel': '出行港',
  'en.word.basic': '词汇海',
  'en.grammar.be': 'be 动词湾',
  'en.grammar.ing': '进行时岸',
  'en.grammar.compare': '比较坡',
  'en.grammar.past': '过去时礁',
  'en.phrase': '短语湾',
}

function topicTitle(knowledgeId: string): string {
  for (const [prefix, label] of Object.entries(TOPIC_HINT)) {
    if (knowledgeId.startsWith(prefix) || knowledgeId === prefix) return label
  }
  return '单词关'
}

export function buildEnglishLevels(): Level[] {
  return chunkIntoLevels('english', ENGLISH_BANK, {
    idPrefix: 'en',
    book: '人教版英语 PEP（三年级起点）/ 低年级启蒙',
    size: 3,
    treasureEvery: 4,
    bossBadgeId: 'badge-english',
    titleFor: (chunk, index, total) => {
      if (index === total - 1) return '单词海怪'
      const g = gradeLabel(chunk[0].grade)
      const vol = chunk[0].volume === '全一册' ? '启蒙' : chunk[0].volume
      return `${g}${vol}·${topicTitle(chunk[0].knowledgeId)}·${index + 1}`
    },
    goalFor: (chunk, index, total) => {
      if (index === total - 1) return '击败海怪，点亮单词岛徽章'
      const tags = [...new Set(chunk.flatMap((c) => c.tags ?? []))]
      return `寻到 ${chunk.length} 件宝物（${tags.join('·') || '英语'}）`
    },
  })
}
