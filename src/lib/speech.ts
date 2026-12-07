/**
 * 识字读音 + 答对/答错反馈语音：Web Speech API（zh-CN）。
 * - 学习读音（听发音按钮）：与全局静音独立，始终可播。
 * - 表扬/鼓励反馈：跟随全局静音（与 BGM/音效同类反馈）。
 */

import { isMuted, subscribeMuted } from './audio'

export type SpeakStatus = 'ok' | 'unsupported' | 'empty' | 'error' | 'muted'
export type FeedbackKind = 'correct' | 'wrong' | 'fail' | 'clear'

const PINYIN_RE =
  /(?:[bpmfdtnlgkhjqxzcsryw]?h?|[zcs]h)?[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+[ngr]?/giu
const HAN_RE = /[\u4e00-\u9fff]+/u

/** 当前 utterance 用途：切题只停学习读音，表扬短句可播完 */
type SpeakRole = 'learn' | 'feedback'
let activeRole: SpeakRole | null = null
let muteWatchReady = false

const FEEDBACK_LINES: Record<FeedbackKind, string[]> = {
  correct: ['太棒了！', '答对了！', '真厉害！', '做得好！', '你真聪明！'],
  wrong: ['没关系，再试一次。', '别放弃，加油！', '再选一次就好。', '没关系哦，慢慢来。'],
  fail: ['别灰心，再闯一次！', '没关系，马上重来就能赢。', '加油，再试一关！'],
  clear: ['太厉害了，通关啦！', '真棒，闯关成功！', '恭喜你，过关了！', '哇，你做到了！'],
}

const feedbackCursor: Record<FeedbackKind, number> = {
  correct: 0,
  wrong: 0,
  fail: 0,
  clear: 0,
}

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

function ensureMuteWatch() {
  if (muteWatchReady || typeof window === 'undefined') return
  muteWatchReady = true
  subscribeMuted((muted) => {
    // 静音只打断表扬/鼓励；学习读音仍可继续或再点播
    if (muted && activeRole === 'feedback') stopSpeaking()
  })
}

function nextFeedbackLine(kind: FeedbackKind): string {
  const lines = FEEDBACK_LINES[kind]
  const start = feedbackCursor[kind] % lines.length
  feedbackCursor[kind] = start + 1
  return lines[start]
}

async function speakUtterance(
  text: string,
  role: SpeakRole,
  opts: { rate: number; pitch: number },
): Promise<SpeakStatus> {
  const trimmed = text.trim()
  if (!trimmed) return 'empty'
  if (!canSpeak()) return 'unsupported'

  try {
    await ensureVoices()
    window.speechSynthesis.cancel()
    activeRole = role
    const u = new SpeechSynthesisUtterance(trimmed)
    u.lang = 'zh-CN'
    u.rate = opts.rate
    u.pitch = opts.pitch
    const voice = pickZhVoice()
    if (voice) u.voice = voice
    u.onend = () => {
      if (activeRole === role) activeRole = null
    }
    u.onerror = () => {
      if (activeRole === role) activeRole = null
    }
    window.speechSynthesis.speak(u)
    return 'ok'
  } catch {
    activeRole = null
    return 'error'
  }
}

/**
 * 学习读音。不检查全局静音。
 * 返回状态供 UI 提示；失败不抛错、不卡死。
 */
export async function speakZh(text: string): Promise<SpeakStatus> {
  return speakUtterance(text, 'learn', { rate: 0.9, pitch: 1 })
}

/**
 * 答对表扬 / 答错鼓励 / 失败重来 / 通关庆祝。
 * 跟随全局静音（反馈音效类）；与听发音按钮共用 Web Speech，会互相打断。
 */
export async function speakFeedback(kind: FeedbackKind): Promise<SpeakStatus> {
  ensureMuteWatch()
  if (isMuted()) return 'muted'
  const line = nextFeedbackLine(kind)
  // 鼓励略慢一点、表扬略欢快一点；失败温和、通关更有精神
  const tone =
    kind === 'correct'
      ? { rate: 1.05, pitch: 1.15 }
      : kind === 'clear'
        ? { rate: 1.08, pitch: 1.2 }
        : kind === 'fail'
          ? { rate: 0.95, pitch: 1.05 }
          : { rate: 0.98, pitch: 1.08 }
  return speakUtterance(line, 'feedback', tone)
}

/** 停止全部语音（离开关卡等） */
export function stopSpeaking(): void {
  if (!canSpeak()) {
    activeRole = null
    return
  }
  try {
    window.speechSynthesis.cancel()
  } catch {
    /* ignore */
  }
  activeRole = null
}

/** 切题时只停学习读音，让表扬短句播完 */
export function stopLearningSpeak(): void {
  if (activeRole !== 'learn') return
  stopSpeaking()
}
