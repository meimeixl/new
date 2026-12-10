import type { BankItem, VolumeId } from '../../types'
import primaryChars from './primary-chars.json'

type CharRow = { c: string; p: string; g: number; v: string; h: string }

function detShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  let s = seed
  for (let i = a.length - 1; i > 0; i -= 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const EXTRA = '明朋晶冒华画话田甜添树书数属岛乌鸣春夏秋冬风雨雪云东西南北'

function charChoices(correct: string, pool: string[], seed: number): string[] {
  const others = pool.filter((c) => c !== correct)
  const picked = detShuffle(others, seed).slice(0, 3)
  let i = 0
  while (picked.length < 3) {
    const d = EXTRA[i % EXTRA.length]
    i += 1
    if (d !== correct && !picked.includes(d)) picked.push(d)
  }
  return detShuffle([correct, ...picked], seed + 7)
}

/**
 * 公开小学常用/识字表向生字题（自编拼音选字茎；字表来源见 freeprep-curriculum-notes）。
 * 全部进关：每字一题。
 */
export function buildCharBankItems(): BankItem[] {
  const rows = primaryChars as CharRow[]
  const pool = rows.map((r) => r.c)
  return rows.map((r, idx) => {
    const volume = r.v as VolumeId
    const kid = `cn.char.g${r.g}${volume === '上册' ? 'u' : 'd'}`
    return {
      id: `cn-ch-g${r.g}${volume === '上册' ? 'u' : 'd'}-${idx + 1}`,
      subject: 'chinese' as const,
      grade: r.g,
      volume,
      knowledgeId: kid,
      kind: 'door' as const,
      prompt: `选对汉字，打开石门：${r.p}`,
      choices: charChoices(r.c, pool, (idx + 1) * 17),
      answer: r.c,
      hint: r.h || `读${r.p}`,
      tags: ['生字'],
    }
  })
}

export function primaryCharCount() {
  return (primaryChars as CharRow[]).length
}
