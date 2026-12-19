import { describe, expect, it } from 'vitest'
import { clue, interact, ROOMS } from '../src/game/rooms'

it('gives every gallery a different route through its three pictures', () => {
  expect(ROOMS).toHaveLength(5)
  expect(new Set(ROOMS.map(room => room.name)).size).toBe(ROOMS.length)
  expect(new Set(ROOMS.map(room => room.order.join())).size).toBe(ROOMS.length)
})

describe.each(ROOMS)('$name', room => {
  it('has one picture and one platform per stop on the route', () => {
    expect([...room.order].sort()).toEqual([0, 1, 2])
    expect(room.heights).toHaveLength(3)
    expect(room.pictures).toHaveLength(3)
    expect(new Set(room.pictures).size).toBe(3)
  })

  it('only awards stars in sequence and opens the door after the last star', () => {
    for (const [stars, next] of room.order.entries()) {
      expect(interact(room, stars, 'door')).toBe('error')
      expect(interact(room, stars, next)).toBe('star')
      for (const previous of room.order.slice(0, stars)) {
        expect(interact(room, stars, previous)).toBe('read')
      }
      for (const future of room.order.slice(stars + 1)) {
        expect(interact(room, stars, future)).toBe('error')
      }
    }
    for (const picture of room.order) {
      expect(interact(room, 3, picture)).toBe('read')
    }
    expect(interact(room, 3, 'door')).toBe('open')
  })

  it('provides a fresh direction after every correct interaction', () => {
    const hints = [0, 1, 2, 3].map(stars => clue(room, stars).trim())
    expect(hints).not.toContain('')
    expect(new Set(hints).size).toBe(4)
  })
})
