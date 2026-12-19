import Phaser from 'phaser'
import type { GameEvents, GameHandle } from '../contract'
import { Gallery } from './gallery'
import { ROOMS } from './rooms'

export function mountGame(container: HTMLElement, startRoom: number, events: GameEvents): GameHandle {
  const gallery = new Gallery(ROOMS[startRoom] ? startRoom : 0, events)
  const game = new Phaser.Game({
    parent: container,
    type: Phaser.CANVAS,
    width: 960,
    height: 540,
    backgroundColor: '#05182a',
    // The surrounding 16:9 CSS stage handles resize and orientation changes.
    scale: { mode: Phaser.Scale.NONE },
    pixelArt: true,
    banner: false,
    autoFocus: false,
    // The HTML layer handles controls and sound for both menus and gameplay.
    input: { keyboard: false, touch: false, mouse: false },
    audio: { noAudio: true },
    scene: gallery,
  })
  return {
    input(key, down) {
      if (!game.isPaused) gallery.inputKey(key, down)
    },
    pause(paused) {
      if (paused) {
        gallery.releaseKeys()
        game.pause()
      } else {
        game.resume()
      }
    },
    destroy() {
      gallery.dispose()
      game.destroy(true)
    },
  }
}
