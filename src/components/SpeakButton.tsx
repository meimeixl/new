import { useState, type MouseEvent } from 'react'
import { canSpeak, speakZh, type SpeakStatus } from '../lib/speech'

interface Props {
  /** 要朗读的字 / 词 / 拼音 */
  text: string
  /** 紧凑：贴在选项旁 */
  compact?: boolean
  className?: string
  /** 阻止冒泡，避免点「听」误选答案 */
  stopPropagation?: boolean
  label?: string
}

const STATUS_TIP: Record<Exclude<SpeakStatus, 'ok' | 'empty' | 'muted'>, string> = {
  unsupported: '这台设备暂时不能读音，请请大人帮忙念一念～',
  error: '读音出了点小问题，请再试一次或请大人帮忙念～',
}

export function SpeakButton({
  text,
  compact = false,
  className = '',
  stopPropagation = true,
  label,
}: Props) {
  const [tip, setTip] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const display = playing ? (compact ? '…' : '播放中') : label ?? (compact ? '听' : '听发音')
  const trimmed = text.trim()
  if (!trimmed) return null

  async function onSpeak(e: MouseEvent) {
    if (stopPropagation) {
      e.preventDefault()
      e.stopPropagation()
    }
    setTip(null)
    const status = await speakZh(trimmed)
    if (status === 'ok') {
      setPlaying(true)
      window.setTimeout(() => setPlaying(false), 900)
      return
    }
    if (status === 'empty' || status === 'muted') return
    setTip(STATUS_TIP[status])
    window.setTimeout(() => setTip(null), 3200)
  }

  return (
    <span className={`speak-wrap ${compact ? 'speak-wrap-compact' : ''} ${className}`.trim()}>
      <button
        type="button"
        className={`btn speak-btn ${compact ? 'speak-btn-compact' : ''} ${playing ? 'playing' : ''}`.trim()}
        aria-label={`听发音：${trimmed}`}
        title={canSpeak() ? `听「${trimmed}」` : '本设备可能不支持读音'}
        onClick={onSpeak}
      >
        <span className="speak-icon" aria-hidden>
          🔊
        </span>
        <span className="speak-label">{display}</span>
      </button>
      {tip && (
        <span className="speak-tip" role="status">
          {tip}
        </span>
      )}
    </span>
  )
}
