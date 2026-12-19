import type { InputKey } from '../contract'
import type { Room, Target } from './rooms'

export const FLOOR = 472
export const DOOR_X = 862
export const PICTURE_X = [198, 434, 670]
const HALF_PLATFORM = 84
export const START_X = 74
export const SPEED = 300
const GRAVITY = 1650
const JUMP_SPEED = 714

// Each frame is one-way: the player can jump up through the shelf beneath it.
export class Motion {
  x = START_X
  y = FLOOR
  vx = 0
  vy = 0
  facingRight = true
  time = 0
  private support: number | 'floor' | null = 'floor'
  private grace = 0
  private jumpBuffer = 0
  private room: Room

  constructor(room: Room) {
    this.room = room
  }

  get grounded() {
    return this.support !== null
  }

  shelf(i: number, time = this.time) {
    const offset = this.room.lift[i] * Math.sin(time * 2.4 + i * 1.57)
    return FLOOR - this.room.heights[i] + offset
  }

  requestJump() {
    this.jumpBuffer = 0.14
  }

  // Use relative crossings to land even when a shelf moves between updates.
  step(dt: number, keys: ReadonlySet<InputKey>): boolean {
    this.vx = (Number(keys.has('right')) - Number(keys.has('left'))) * SPEED
    if (this.vx) this.facingRight = this.vx > 0
    this.x = Math.max(26, Math.min(934, this.x + this.vx * dt))

    const previousTime = this.time
    this.time += dt
    if (typeof this.support === 'number') {
      if (Math.abs(this.x - PICTURE_X[this.support]) > HALF_PLATFORM + 6) this.support = null
      else this.y = this.shelf(this.support)
    }

    if (this.grounded) this.grace = 0.1
    const jumping = this.jumpBuffer > 0 && this.grace > 0
    if (jumping) {
      this.vy = -JUMP_SPEED
      this.support = null
      this.grace = this.jumpBuffer = 0
    }
    this.jumpBuffer -= dt
    this.grace -= dt
    if (this.grounded) return false

    const startY = this.y
    this.y += (this.vy + 0.5 * GRAVITY * dt) * dt
    this.vy += GRAVITY * dt
    if (this.vy < 0) return jumping

    for (let i = 0; i < PICTURE_X.length; i++) {
      if (!this.room.heights[i] || Math.abs(this.x - PICTURE_X[i]) > HALF_PLATFORM + 6) continue
      if (startY <= this.shelf(i, previousTime) && this.y >= this.shelf(i)) {
        this.y = this.shelf(i)
        this.vy = 0
        this.support = i
        break
      }
    }
    if (this.y >= FLOOR) {
      this.y = FLOOR
      this.vy = 0
      this.support = 'floor'
    }
    return jumping
  }

  target(): Target | null {
    if (!this.grounded) return null
    if (this.support === 'floor' && Math.abs(this.x - DOOR_X) <= 74) return 'door'
    const i = PICTURE_X.findIndex(x => Math.abs(this.x - x) <= 74)
    if (i === -1) return null
    return this.support === i || this.room.heights[i] === 0 ? i : null
  }
}
