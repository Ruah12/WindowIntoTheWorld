import { expect, it } from 'vitest'
import type { InputKey } from '../src/contract'
import { FLOOR, Motion, PICTURE_X } from '../src/game/motion'
import { ROOMS } from '../src/game/rooms'

const idle = new Set<InputKey>()

it('allows walking under a shelf but requires landing on it to read a picture', () => {
  const hero = new Motion(ROOMS[0])
  hero.x = PICTURE_X[1]
  expect(hero.target()).toBeNull()
  hero.requestJump()
  for (let frame = 0; frame < 60; frame++) {
    hero.step(1 / 60, idle)
    if (!hero.grounded) expect(hero.target()).toBeNull()
  }
  expect(hero.y).toBe(hero.shelf(1))
  expect(hero.target()).toBe(1)
})

it('rejects mid-air jumps and buffers a jump just before landing', () => {
  const hero = new Motion(ROOMS[0])
  hero.requestJump()
  expect(hero.step(1 / 60, idle)).toBe(true)
  hero.requestJump()
  for (let frame = 1; frame < 50; frame++) {
    expect(hero.step(1 / 60, idle)).toBe(false)
  }
  expect(hero.grounded).toBe(false)
  hero.requestJump()
  let jumps = 0
  for (let frame = 50; frame < 60; frame++) {
    if (hero.step(1 / 60, idle)) jumps++
  }
  expect(jumps).toBe(1)
  expect(hero.y).toBeLessThan(FLOOR)
})

it.each([30, 60, 120])('carries the hero on a moving shelf at %i fps', fps => {
  const hero = new Motion(ROOMS[4])
  hero.x = PICTURE_X[1]
  hero.requestJump()
  for (let frame = 0; frame < fps * 4; frame++) {
    hero.step(1 / fps, idle)
    if (frame >= fps) {
      expect(hero.y).toBeCloseTo(hero.shelf(1))
      expect(hero.target()).toBe(1)
    }
  }
})
