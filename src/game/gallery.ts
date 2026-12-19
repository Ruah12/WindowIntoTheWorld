import Phaser from 'phaser'
import type { GameEvents, InputKey } from '../contract'
import { bakeArt } from './art'
import { DOOR_X, FLOOR, Motion, PICTURE_X } from './motion'
import { clue, interact, ROOMS, type Target } from './rooms'

type Image = Phaser.GameObjects.Image

const FRAME_OFFSET = 139

export class Gallery extends Phaser.Scene {
  private roomIndex: number
  private notify: GameEvents
  private keys = new Set<InputKey>()
  private ready = false
  private disposed = false
  private stars = 0
  private body!: Motion
  private hero!: Image
  private heroLight!: Image
  private shadow!: Phaser.GameObjects.Ellipse
  private door!: Image
  private doorLight!: Image
  private prompt!: Image
  private glints!: Phaser.GameObjects.Graphics
  private frames!: { image: Image, light: Image, shelf?: Image, star: Image }[]
  private messageUntil = 0
  private pendingAction = 0

  constructor(startRoom: number, notify: GameEvents) {
    super('Gallery')
    this.roomIndex = startRoom
    this.notify = notify
  }

  private get room() {
    return ROOMS[this.roomIndex]
  }

  preload() {
    if (!this.disposed && !this.textures.exists('gallery')) this.load.image('gallery', './art/gallery.webp')
  }

  create() {
    // Game.destroy() runs on the next frame. Ignore a load that finishes in between.
    if (this.disposed) return
    if (!this.textures.exists('hero-idle-0')) bakeArt(this)
    this.body = new Motion(this.room)
    this.stars = this.messageUntil = 0
    this.releaseKeys()
    this.buildRoom()
    this.cameras.main.fadeIn(300, 18, 10, 23)
    this.ready = true
    this.notify.room(this.roomIndex, this.room.name)
    this.notify.stars(0)
    this.notify.hint(clue(this.room, 0))
  }

  private buildRoom() {
    const { tint, light, heights } = this.room
    this.add.image(0, 0, 'gallery').setOrigin(0).setDisplaySize(960, FLOOR + 12)
    this.add.rectangle(0, 0, 960, FLOOR, parseInt(tint.slice(1, 7), 16), parseInt(tint.slice(7), 16) / 255)
      .setOrigin(0)

    const halo = 'halo-' + this.roomIndex
    if (!this.textures.exists(halo)) {
      const canvas = this.textures.createCanvas(halo, 256, 256)!
      const ctx = canvas.getContext()
      const glow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
      glow.addColorStop(0, light)
      glow.addColorStop(0.5, light + '66')
      glow.addColorStop(1, light + '00')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, 256, 256)
      canvas.refresh()
    }
    const ropes = this.add.graphics()
    this.frames = PICTURE_X.map((x, i) => {
      const y = FLOOR - heights[i] - FRAME_OFFSET
      const peak = y - 92
      ropes.lineStyle(4, 0x120e1a).lineBetween(x - 43, y - 60, x, peak).lineBetween(x + 43, y - 60, x, peak)
      ropes.lineStyle(2, 0xbd813f).lineBetween(x - 43, y - 62, x, peak).lineBetween(x + 43, y - 62, x, peak)
      ropes.fillStyle(0x47212c).fillRect(x - 5, peak - 5, 10, 10)
      ropes.fillStyle(0xffca60).fillRect(x - 3, peak - 3, 6, 6)
      const light = this.add.image(x, y, halo).setBlendMode(Phaser.BlendModes.ADD)
      this.add.rectangle(x + 4, y + 6, 144, 130, 0x070412, 0.42)
      const image = this.add.image(x, y, 'painting-' + (this.roomIndex * 3 + i))
      const shelf = heights[i]
        ? this.add.image(x, this.body.shelf(i), 'platform').setOrigin(0.5, 0)
        : undefined
      const star = this.add.image(x, y - 62, 'star').setVisible(false)
      return { image, light, shelf, star }
    })

    this.doorLight = this.add.image(DOOR_X, FLOOR - 95, halo).setBlendMode(Phaser.BlendModes.ADD)
    this.door = this.add.image(DOOR_X, FLOOR, 'door-closed').setOrigin(0.5, 1)
    this.add.image(0, FLOOR, 'floor').setOrigin(0)
    this.glints = this.add.graphics()
    this.heroLight = this.add.image(this.body.x, FLOOR - 32, halo)
      .setBlendMode(Phaser.BlendModes.ADD).setScale(0.55).setAlpha(0.42)
    this.shadow = this.add.ellipse(this.body.x, FLOOR + 2, 48, 8, 0x120912, 0.6)
    this.hero = this.add.image(this.body.x, FLOOR, 'hero-idle-0').setOrigin(0.5, 1)
    this.prompt = this.add.image(0, 0, 'prompt').setVisible(false)
  }

  releaseKeys() {
    this.keys.clear()
    this.pendingAction = 0
  }

  dispose() {
    this.disposed = true
    this.ready = false
    this.releaseKeys()
  }

  inputKey(key: InputKey, down: boolean) {
    if (!down) {
      this.keys.delete(key)
      return
    }
    if (!this.ready || this.keys.has(key)) return
    this.keys.add(key)
    if (key === 'jump') this.body.requestJump()
    if (key === 'action') {
      // Briefly buffer a press made just before a landing.
      this.pendingAction = 0.16
      this.tryAction()
    }
  }

  private tryAction() {
    const target = this.body.target()
    if (target === null) {
      if (this.pendingAction > 0 && !this.body.grounded) return
      this.pendingAction = 0
      this.notify.sound('read')
      this.feedback('Подойди ближе. Ищи значок E')
      return
    }
    this.pendingAction = 0
    const outcome = interact(this.room, this.stars, target)
    this.notify.sound(outcome)
    switch (outcome) {
      case 'open':
        this.leaveRoom()
        break
      case 'star':
        if (target !== 'door') this.takeStar(target)
        break
      case 'read':
        this.messageUntil = 0
        this.notify.hint(clue(this.room, this.stars))
        break
      case 'error':
        this.feedback(target === 'door' ? 'Нужны три звезды с картин' : 'Ещё рано. ' + clue(this.room, this.stars))
        break
    }
  }

  private feedback(message: string) {
    this.messageUntil = this.body.time + 1.8
    this.notify.hint(message)
  }

  private takeStar(i: number) {
    const { image, star } = this.frames[i]
    star.setVisible(true).setScale(0.2).setY(image.y)
    this.tweens.add({ targets: star, y: image.y - 62, scale: 1, duration: 490, ease: 'Back.Out' })
    this.messageUntil = 0
    this.stars++
    this.notify.stars(this.stars)
    this.notify.hint(clue(this.room, this.stars))
    if (this.stars === 3) {
      this.door.setTexture(this.roomIndex === ROOMS.length - 1 ? 'door-final' : 'door-open')
    }
  }

  private leaveRoom() {
    this.ready = false
    this.releaseKeys()
    this.prompt.setVisible(false)
    this.notify.hint(null)
    const final = this.roomIndex === ROOMS.length - 1
    const camera = this.cameras.main
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.disposed) return
      if (final) this.notify.win()
      else {
        this.roomIndex++
        this.scene.restart()
      }
    })
    this.tweens.add({ targets: this.hero, x: DOOR_X, y: FLOOR - 16, alpha: 0, duration: 320 })
    camera.fadeOut(450, 255, 226, 158)
  }

  update(_time: number, delta: number) {
    if (!this.ready) return
    // Keep the integration stable on throttled mobile devices.
    for (let remaining = Math.min(delta, 100); remaining > 0; remaining -= 10) {
      const dt = Math.min(10, remaining) / 1000
      if (this.body.step(dt, this.keys)) this.notify.sound('jump')
    }
    if (this.pendingAction > 0) {
      this.pendingAction -= delta / 1000
      this.tryAction()
      if (!this.ready) return
    }
    const { time, grounded, vx, vy, x, y, facingRight } = this.body
    if (this.messageUntil && time >= this.messageUntil) {
      this.messageUntil = 0
      this.notify.hint(clue(this.room, this.stars))
    }

    const idleFrame = time % 3.6 > 3.48 ? 4 : Math.floor(time * 5) % 4
    const frame = !grounded
      ? vy < 0 ? 'hero-jump' : 'hero-fall'
      : vx ? 'hero-run-' + Math.floor(time * 12) % 6 : 'hero-idle-' + idleFrame
    this.hero.setTexture(frame).setFlipX(!facingRight).setPosition(x, y)
    this.heroLight.setPosition(x, y - 32)
    this.shadow.setPosition(x, y + 2).setVisible(grounded)
    this.decorate(this.body.target(), time)
  }

  private decorate(target: Target | null, time: number) {
    const pulse = Math.sin(5 * time)
    this.prompt.setVisible(target !== null)
    if (target !== null) {
      const x = target === 'door' ? DOOR_X + 74 : PICTURE_X[target] + 97
      this.prompt.setPosition(x, this.body.y - 92 + 3 * pulse)
    }
    for (const [i, { light, shelf, star }] of this.frames.entries()) {
      if (shelf) shelf.y = this.body.shelf(i)
      const active = target === i || star.visible
      light.setAlpha(active ? 0.78 + pulse * 0.18 : 0.28)
    }
    this.doorLight.setAlpha(this.stars === 3 ? 0.86 + pulse * 0.14 : 0.12)
    this.glints.clear()
    for (let i = 0; i < 54; i++) {
      const x = (i * 173) % 960 + Math.sin(time + i) * 7
      const y = 474 - ((i * 101 + time * (8 + i % 5)) % 415)
      const alpha = (Math.sin(i * 31 + time * 2) + 1) * 0.36
      this.glints.fillStyle(0xffe090, alpha).fillRect(x, y, 2, 2)
    }
    if (this.stars === 3) {
      for (let i = 0; i < 14; i++) {
        const x = DOOR_X + 50 * Math.sin(i * 8 + time)
        const y = FLOOR - (i * 31 + time * 50) % 195
        this.glints.fillStyle(0xfffbc4, 0.8).fillRect(x - 3, y, 8, 2).fillRect(x, y - 3, 2, 8)
      }
    }
  }
}
