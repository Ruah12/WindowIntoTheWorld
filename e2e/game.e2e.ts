import { expect, test, type Page } from '@playwright/test'
import { DOOR_X, PICTURE_X, SPEED, START_X } from '../src/game/motion'
import { clue, ROOMS } from '../src/game/rooms'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

// Traverse one gap at a time, using the same keys as the player. Advance
// browser frames rather than depending on the wall-clock speed of the runner.
async function move(page: Page, distance: number, jump: boolean) {
  const direction = distance > 0 ? 'ArrowRight' : 'ArrowLeft'
  await page.keyboard.down(direction)
  if (jump) await page.keyboard.down('Space')
  await page.clock.runFor(Math.round(Math.abs(distance) * 1000 / SPEED))
  await page.keyboard.up(direction)
  if (jump) await page.keyboard.up('Space')
  await page.clock.runFor(800) // Finish landing before the next action.
}

async function interact(page: Page) {
  await page.keyboard.down('e')
  await page.clock.runFor(64)
  await page.keyboard.up('e')
  await page.clock.runFor(128)
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
})

async function waitForGame(page: Page, room: number) {
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('#room-name')).toContainText(ROOMS[room].name)
  await page.clock.pauseAt(new Date('2026-01-01T01:00:00Z'))
  await page.clock.runFor(800)
}

test('read all fifteen pictures and reach the real window', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('./')
  await button(page, 'Начать игру').click()
  await waitForGame(page, 0)
  await page.keyboard.press('Escape')
  const pause = page.getByRole('dialog', { name: 'Пауза' })
  await expect(pause).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(pause).toBeHidden()
  await page.clock.runFor(250)

  const stars = page.locator('#stars')
  const hint = page.locator('#hint')
  for (const [index, room] of ROOMS.entries()) {
    await test.step(room.name, async () => {
      await expect(page.locator('#room-name')).toContainText(room.name)
      await expect(stars).toHaveAttribute('data-count', '0')
      await expect(hint).toHaveText(clue(room, 0))
      expect(await page.evaluate(() => localStorage.getItem('witw-room'))).toBe(String(index))
      let x = START_X
      let position = -1
      for (const [count, target] of room.order.entries()) {
        while (position !== target) {
          position += Math.sign(target - position)
          const nextX = PICTURE_X[position]
          // A high first picture must be approached later from the middle ledge.
          const height = room.heights[position]
          await move(page, nextX - x, height > 0 && (position > 0 || target === 0))
          x = nextX
          // Pictures crossed en route can be out of order or already collected.
          if (position !== target) {
            await interact(page)
            await expect(stars).toHaveAttribute('data-count', String(count))
          }
        }
        await interact(page)
        await expect(stars).toHaveAttribute('data-count', String(count + 1))
        await expect(hint).toHaveText(clue(room, count + 1))
      }
      await move(page, DOOR_X - x, false)
      await interact(page)
      await page.clock.runFor(1500)
    })
  }

  await expect(page.getByText('Окно найдено', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('witw-room'))).toBeNull()
  await page.clock.resume()
  await button(page, 'Играть снова').click()
  await expect(page.locator('#room-name')).toContainText(ROOMS[0].name)
  await expect(stars).toHaveAttribute('data-count', '0')
  expect(errors).toEqual([])
})

test.describe('touch and saved progress', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })

  test('read help, resume a saved room and pause using touch controls', async ({ page }) => {
    await page.goto('./')
    await button(page, 'Как играть').tap()
    await button(page, 'Закрыть').tap()
    await page.evaluate(() => localStorage.setItem('witw-room', '3'))
    await page.reload()
    await button(page, 'Продолжить').tap()
    await waitForGame(page, 3)
    for (const control of ['Влево', 'Вправо', 'Прыжок', 'Действие']) {
      await expect(button(page, control)).toBeInViewport()
    }

    // Chromium can hold two fingers down together. Walk and jump onto
    // the first moving ledge, then use a normal touchscreen tap.
    const touchPoints = await Promise.all(['Вправо', 'Прыжок'].map(name =>
      button(page, name).evaluate(el => {
        const { x, y, width, height } = el.getBoundingClientRect()
        return { x: x + width / 2, y: y + height / 2 }
      })
    ))
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
    await page.clock.runFor(Math.round((PICTURE_X[0] - START_X) * 1000 / SPEED))
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.clock.runFor(600)
    await button(page, 'Действие').tap()
    await page.clock.runFor(128)
    await expect(page.locator('#stars')).toHaveAttribute('data-count', '1')
    await button(page, 'Пауза').tap()
    await button(page, 'В меню').tap()
    await expect(button(page, 'Продолжить')).toBeVisible()
  })
})

test('keep the HUD and pause button visible in narrow and square windows', async ({ page }) => {
  await page.goto('./')
  await button(page, 'Начать игру').click()
  await expect(page.locator('#room-name')).toContainText(ROOMS[0].name)
  for (const [width, height] of [[768, 768], [820, 710], [390, 844], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('canvas')).toBeInViewport({ ratio: 0.99 })
    for (const selector of ['#room-name', '#stars', '#hint', '#pause']) {
      await expect(page.locator(selector)).toBeInViewport({ ratio: 1 })
    }
  }
})
