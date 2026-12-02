import type { AudioStyle } from '../../../shared/types'

class AudioEngine {
  private audio: HTMLAudioElement
  private audioContext: AudioContext | null = null
  private sourceNode: MediaElementAudioSourceNode | null = null
  private effectNodes: AudioNode[] = []
  private currentStyle: AudioStyle = 'plain'

  onTimeUpdate?: (currentTime: number) => void
  onDurationChange?: (duration: number) => void
  onEnded?: () => void

  constructor() {
    this.audio = new Audio()
    this.audio.preload = 'auto'

    this.audio.addEventListener('timeupdate', () => {
      if (this.onTimeUpdate) this.onTimeUpdate(this.audio.currentTime)
    })

    this.audio.addEventListener('loadedmetadata', () => {
      if (this.onDurationChange) this.onDurationChange(this.audio.duration)
    })

    this.audio.addEventListener('ended', () => {
      if (this.onEnded) this.onEnded()
    })
  }

  private ensureAudioGraph() {
    if (this.audioContext) return
    this.audioContext = new AudioContext()
    this.sourceNode = this.audioContext.createMediaElementSource(this.audio)
    this.applyStyle(this.currentStyle)
  }

  private disconnectEffects() {
    if (!this.sourceNode || !this.audioContext) return
    this.sourceNode.disconnect()
    this.effectNodes.forEach((node) => node.disconnect())
    this.effectNodes = []
  }

  private applyStyle(style: AudioStyle) {
    if (!this.audioContext || !this.sourceNode) return
    this.disconnectEffects()

    const ctx = this.audioContext
    const source = this.sourceNode

    switch (style) {
      case 'plain':
        source.connect(ctx.destination)
        break

      case 'echo': {
        const delay = ctx.createDelay(1.0)
        delay.delayTime.value = 0.3
        const feedback = ctx.createGain()
        feedback.gain.value = 0.4
        const echoGain = ctx.createGain()
        echoGain.gain.value = 0.5

        source.connect(ctx.destination)
        source.connect(delay)
        delay.connect(feedback)
        feedback.connect(delay)
        delay.connect(echoGain)
        echoGain.connect(ctx.destination)

        this.effectNodes.push(delay, feedback, echoGain)
        break
      }

      case 'beat': {
        const gainNode = ctx.createGain()
        gainNode.gain.value = 0.8
        const oscillator = ctx.createOscillator()
        oscillator.frequency.value = 4 // 4 Hz beat
        const lfoGain = ctx.createGain()
        lfoGain.gain.value = 0.2
        oscillator.connect(lfoGain)
        lfoGain.connect(gainNode.gain)
        oscillator.start()

        source.connect(gainNode)
        gainNode.connect(ctx.destination)

        this.effectNodes.push(gainNode, oscillator, lfoGain)
        break
      }
    }
  }

  load(url: string) {
    this.audio.src = url
    this.audio.load()
  }

  play() {
    this.ensureAudioGraph()
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }
    this.audio.play()
  }

  pause() {
    this.audio.pause()
  }

  seek(time: number) {
    this.audio.currentTime = time
  }

  setVolume(volume: number) {
    this.audio.volume = volume
  }

  getCurrentTime() {
    return this.audio.currentTime
  }

  getDuration() {
    return this.audio.duration
  }

  setAudioStyle(style: AudioStyle) {
    this.currentStyle = style
    if (this.audioContext) {
      this.applyStyle(style)
    }
  }
}

export const audioEngine = new AudioEngine()