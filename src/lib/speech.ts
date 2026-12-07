/**
 * 识字读音：Web Speech API（zh-CN）合成。
 * 与关卡 BGM/音效静音独立——读音是学习必需，始终可播。
 */

export type SpeakStatus = 'ok' | 'unsupported' | 'empty' | 'error'

const PINYIN_RE =
  /(?:[bpmfdtnlgkhjqxzcsryw]?h?|[zcs]h)?[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+[ngr]?/giu
const HAN_RE = /[\u4e00-\u9fff]+/u

/** 浏览器是否支持语音合成 */
export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
}

/**
 * 从题干里抽出最适合朗读的片段：
 * 冒号后的拼音/汉字，或引号内汉字；否则取题干中的汉字/拼音。
 */
export function extractSpeakTarget(prompt: string): string | null {
  const colon = prompt.match(/[：:]\s*(.+)$/)
  if (colon?.[1]) {
    const tail = colon[1].trim()
    if (tail) return stripDecor(tail)
  }
  const quoted = prompt.match(/[「『“"]([^」』”"]+)[」』”"]/)
  if (quoted?.[1]) {
    const q = quoted[1].trim()
    if (q) return stripDecor(q)
  }
  const han = prompt.match(HAN_RE)
  if (han?.[0]) return han[0]
  const py = prompt.match(PINYIN_RE)
  if (py?.[0]) return py[0]
  return null
}

function stripDecor(s: string): string {
  return s.replace(/[？?！!。．.、，,：:；;（）()【】\[\]「」『』“”"']/g, '').trim()
}

/** 拖组答案「春|天」→「春天」 */
export function speakableFromAnswer(answer: string): string {
  return answer.includes('|') ? answer.split('|').join('') : answer
}

function pickZhVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const preferred =
    voices.find((v) => /zh-CN/i.test(v.lang) && /female|女|Xiaoxiao|Xiaoyi|Tingting|Huihui/i.test(v.name)) ||
    voices.find((v) => /zh-CN/i.test(v.lang)) ||
    voices.find((v) => /^zh/i.test(v.lang))
  return preferred ?? null
}

/** 确保 voices 列表已加载（部分浏览器首次为空） */
function ensureVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const ready = window.speechSynthesis.getVoices()
    if (ready.length) {
      resolve(ready)
      return
    }
    const onVoices = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices)
      resolve(window.speechSynthesis.getVoices())
    }
    window.speechSynthesis.addEventListener('voiceschanged', onVoices)
    // 兜底：短超时后继续（可能仍无中文声）
    window.setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices)
      resolve(window.speechSynthesis.getVoices())
    }, 400)
  })
}

/**
 * 朗读文本。不检查全局静音。
 * 返回状态供 UI 提示；失败不抛错、不卡死。
 */
export async function speakZh(text: string): Promise<SpeakStatus> {
  const trimmed = text.trim()
  if (!trimmed) return 'empty'
  if (!canSpeak()) return 'unsupported'

  try {
    await ensureVoices()
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(trimmed)
    u.lang = 'zh-CN'
    u.rate = 0.9
    u.pitch = 1
    const voice = pickZhVoice()
    if (voice) u.voice = voice
    window.speechSynthesis.speak(u)
    return 'ok'
  } catch {
    return 'error'
  }
}

export function stopSpeaking(): void {
  if (!canSpeak()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    /* ignore */
  }
}
