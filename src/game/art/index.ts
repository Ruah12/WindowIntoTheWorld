import type Phaser from 'phaser'
import { door, floor, frame, platform, prompt, star } from './gallery'
import { drawHero } from './hero'
import { Pixels } from './pixels'

export function bakeArt(scene: Phaser.Scene): void {
  function bake(key: string, w: number, h: number, draw: (p: Pixels) => void) {
    if (scene.textures.exists(key)) return
    const texture = scene.textures.createCanvas(key, w * 2, h * 2)
    if (!texture) throw new Error(`Could not create texture ${key}`)
    const ctx = texture.getContext()
    ctx.scale(2, 2)
    draw(new Pixels(ctx))
    texture.refresh()
  }

  for (const pose of ['idle', 'run'] as const) {
    for (let i = 0; i < (pose === 'idle' ? 5 : 6); i++) {
      bake(`hero-${pose}-${i}`, 36, 32, p => drawHero(p, pose, i))
    }
  }
  for (const pose of ['jump', 'fall'] as const) bake(`hero-${pose}`, 36, 32, p => drawHero(p, pose))
  for (let i = 0; i < 15; i++) bake(`painting-${i}`, 72, 65, p => frame(p, i))
  for (const state of ['closed', 'open', 'final'] as const) bake(`door-${state}`, 60, 90, p => door(p, state))
  bake('platform', 84, 14, platform)
  bake('floor', 480, 34, floor)
  bake('prompt', 18, 18, prompt)
  bake('star', 17, 17, star)
}
