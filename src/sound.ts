import type { Cue } from './contract'

// Small music-box arrangement. Start only after a user gesture.
export class Soundtrack {
  private context?: AudioContext
  private master?: GainNode
  private timer?: number
  private step = 0

  setEnabled(on: boolean) {
    if (!window.AudioContext) return
    if (!on) {
      window.clearInterval(this.timer)
      this.timer = undefined
      if (this.master && this.context) this.master.gain.setTargetAtTime(0, this.context.currentTime, .04)
      return
    }
    if (!this.context) {
      this.context = new AudioContext()
      this.master = this.context.createGain()
      this.master.connect(this.context.destination)
    }
    if (this.context.state === 'suspended') void this.context.resume()
    this.master!.gain.setTargetAtTime(.55, this.context.currentTime, .05)
    if (this.timer !== undefined) return
    const chords = [[50,57,62,66,69], [45,52,61,64,69], [47,54,62,66,71], [43,50,59,62,69]]
    const tune = [0,2,1,3,4,2,3,1,0,2,3,4,2,1,3,2]
    this.timer = window.setInterval(() => {
      const chord = chords[Math.floor(this.step / 8) % chords.length]
      const note = chord[tune[this.step % tune.length]]
      this.tone(note, 2.4, .08)
      if (this.step % 4 === 0) this.tone(chord[0] - 12, 3, .055)
      if (this.step % 16 === 6) this.tone(note + 12, 1.5, .025)
      this.step++
    }, 465)
  }

  play(cue: Cue | 'win') {
    if (this.timer === undefined) return
    const notes = {
      jump: [62, 69], read: [62], error: [52, 50],
      star: [74, 78, 81], open: [57, 62, 66, 69], win: [62, 66, 69, 74, 78, 81, 86],
    }
    notes[cue].forEach((note, index) => {
      const jump = cue === 'jump'
      this.tone(note, jump ? .14 : .75, jump ? .08 : .16, index * (jump ? .045 : .095))
    })
  }

  private tone(midi: number, duration: number, volume: number, delay = 0) {
    const ctx = this.context!
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    const t = ctx.currentTime + delay
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(volume, t + .018)
    env.gain.exponentialRampToValueAtTime(.0001, t + duration)
    osc.connect(env).connect(this.master!)
    osc.start(t)
    osc.stop(t + duration)
  }
}
