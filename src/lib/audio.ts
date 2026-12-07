/**
 * 关卡音频：全部由 Web Audio API 实时合成，无第三方采样。
 * 来源：本仓库自研合成（可商用 / 免版税）。
 * 详见 README「音频说明」。
 */

const MUTE_KEY = 'xiaoxue-tongguan-audio-muted'

type Listener = (muted: boolean) => void

let ctx: AudioContext | null = null
let master: GainNode | null = null
let bgmGain: GainNode | null = null
let sfxGain: GainNode | null = null
let muted = readMuted()
/** 关卡希望播 BGM（静音时仍为 true，解除静音后恢复） */
let bgmDesired = false
let bgmActive = false
let bgmTimer: number | null = null
let bgmNextNote = 0
const listeners = new Set<Listener>()

/** BPM 略偏轻快，制造节奏感与紧迫感，但不吓人 */
const BGM_BPM = 128
const BGM_BEAT = 60 / BGM_BPM
/** 主旋律（C 大调五声音阶片段），4 小节循环 */
const MELODY = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 0,
  523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 523.25,
  392.0, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 0,
]
/** 低音脉冲，踩在强拍上 */
const BASS = [130.81, 0, 130.81, 0, 146.83, 0, 146.83, 0, 164.81, 0, 164.81, 0, 130.81, 0, 174.61, 0]

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function writeMuted(value: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0')
  } catch {
    /* ignore quota / private mode */
  }
}

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)

    bgmGain = ctx.createGain()
    bgmGain.gain.value = 0.11
    bgmGain.connect(master)

    sfxGain = ctx.createGain()
    sfxGain.gain.value = 0.28
    sfxGain.connect(master)
  }
  return ctx
}

async function unlock(): Promise<AudioContext> {
  const c = getCtx()
  if (c.state === 'suspended') {
    try {
      await c.resume()
    } catch {
      /* autoplay policy — next gesture will retry */
    }
  }
  return c
}

function notify() {
  for (const fn of listeners) fn(muted)
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  gainNode: GainNode,
  peak = 0.2,
) {
  if (freq <= 0 || !ctx) return
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  env.gain.setValueAtTime(0.0001, start)
  env.gain.exponentialRampToValueAtTime(peak, start + 0.02)
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(env)
  env.connect(gainNode)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

function scheduleBgmSlice() {
  if (!bgmActive || !ctx || !bgmGain || muted) return
  const horizon = ctx.currentTime + 0.35
  while (bgmNextNote < horizon) {
    const step = Math.floor((bgmNextNote / (BGM_BEAT * 0.5)) % MELODY.length)
    const t = bgmNextNote
    const mel = MELODY[step]
    const bass = BASS[step % BASS.length]
    if (mel > 0) {
      tone(mel, t, BGM_BEAT * 0.42, 'triangle', bgmGain, 0.14)
      tone(mel * 2, t, BGM_BEAT * 0.28, 'sine', bgmGain, 0.04)
    }
    if (bass > 0) {
      tone(bass, t, BGM_BEAT * 0.35, 'sine', bgmGain, 0.12)
    }
    if (step % 2 === 0) {
      const noiseDur = 0.05
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * noiseDur), ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
      }
      const src = ctx.createBufferSource()
      const ng = ctx.createGain()
      src.buffer = buffer
      ng.gain.setValueAtTime(0.03, t)
      ng.gain.exponentialRampToValueAtTime(0.0001, t + noiseDur)
      src.connect(ng)
      ng.connect(bgmGain)
      src.start(t)
    }
    bgmNextNote += BGM_BEAT * 0.5
  }
}

function tickBgm() {
  scheduleBgmSlice()
  if (bgmActive) {
    bgmTimer = window.setTimeout(tickBgm, 80)
  }
}

function haltBgmClock() {
  if (bgmTimer !== null) {
    window.clearTimeout(bgmTimer)
    bgmTimer = null
  }
  bgmActive = false
}

function runBgmClock() {
  if (!ctx || !bgmGain || muted || bgmActive) return
  bgmActive = true
  bgmGain.gain.setValueAtTime(0.11, ctx.currentTime)
  bgmNextNote = ctx.currentTime + 0.05
  scheduleBgmSlice()
  if (bgmTimer !== null) window.clearTimeout(bgmTimer)
  bgmTimer = window.setTimeout(tickBgm, 80)
}

export function isMuted(): boolean {
  return muted
}

export function subscribeMuted(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export async function setMuted(next: boolean): Promise<void> {
  muted = next
  writeMuted(next)
  await unlock()
  if (master && ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(next ? 0 : 1, ctx.currentTime, 0.03)
  }
  if (next) {
    haltBgmClock()
  } else if (bgmDesired) {
    runBgmClock()
  }
  notify()
}

export async function toggleMuted(): Promise<boolean> {
  await setMuted(!muted)
  return muted
}

/** 进关后调用：循环轻快紧迫 BGM。首屏勿调。 */
export async function startBgm(): Promise<void> {
  bgmDesired = true
  if (muted) return
  await unlock()
  runBgmClock()
}

export function stopBgm(): void {
  bgmDesired = false
  haltBgmClock()
}

function playChord(freqs: number[], type: OscillatorType, dur: number, peak: number) {
  if (muted || !sfxGain) return
  const c = getCtx()
  const t = c.currentTime + 0.01
  for (const f of freqs) {
    tone(f, t, dur, type, sfxGain, peak)
  }
}

/** 答对：短促明亮叮 */
export async function playCorrect(): Promise<void> {
  if (muted) return
  await unlock()
  playChord([659.25, 880.0], 'triangle', 0.16, 0.22)
  if (!sfxGain || !ctx) return
  tone(1174.66, ctx.currentTime + 0.08, 0.12, 'sine', sfxGain, 0.16)
}

/** 答错：轻柔下挫，不吓人 */
export async function playWrong(): Promise<void> {
  if (muted) return
  await unlock()
  playChord([392.0, 311.13], 'sine', 0.22, 0.18)
}

/** 通关：短促欢快尾音 */
export async function playClear(): Promise<void> {
  if (muted) return
  await unlock()
  if (!sfxGain || !ctx) return
  const t = ctx.currentTime + 0.02
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((f, i) => {
    tone(f, t + i * 0.09, 0.2, 'triangle', sfxGain!, 0.2)
  })
}

/** 用户手势时预热 AudioContext（进关点击） */
export function warmAudio(): void {
  void unlock()
}
