import { useEffect, useState } from 'react'
import { isMuted, subscribeMuted, toggleMuted, warmAudio } from '../lib/audio'

interface Props {
  /** 紧凑样式用于关卡 HUD */
  compact?: boolean
  className?: string
}

export function MuteButton({ compact = false, className = '' }: Props) {
  const [muted, setMutedState] = useState(() => isMuted())

  useEffect(() => subscribeMuted(setMutedState), [])

  return (
    <button
      type="button"
      className={`btn btn-ghost mute-btn ${compact ? 'mute-btn-compact' : ''} ${className}`.trim()}
      aria-pressed={muted}
      aria-label={muted ? '开启声音' : '静音'}
      title={muted ? '开启声音' : '静音'}
      onClick={() => {
        warmAudio()
        void toggleMuted().then(setMutedState)
      }}
    >
      {muted ? (compact ? '🔇 静音' : '🔇 已静音') : compact ? '🔊 声音' : '🔊 声音开'}
    </button>
  )
}
