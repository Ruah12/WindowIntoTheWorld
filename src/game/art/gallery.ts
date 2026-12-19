import type { Pixels } from './pixels'
import { drawLandscape } from './landscapes'

const ink = '#210f20'
const shade = '#461829'
const rust = '#793327'
const bronze = '#bb5b27'
const gold = '#f6a838'
const light = '#ffdb6c'
const white = '#fff2ab'

function jewel(p: Pixels, x: number, y: number) {
  p.stamp(x - 3, y - 3, { k: ink, b: bronze, g: gold, l: light, w: white }, [
    '..kgk..',
    '.kgllk.',
    'kgwwglk',
    'glwglgb',
    'kglggbk',
    '.kbgbk.',
    '..kbk..',
  ])
}

export function frame(p: Pixels, id: number) {
  p.rect(2, 3, 68, 62, '#170e1b99')
  p.rect(1, 2, 70, 60, ink)
  p.rect(2, 3, 68, 58, bronze)
  p.rect(3, 4, 66, 56, light)
  p.rect(4, 5, 64, 54, rust)
  p.rect(5, 6, 62, 52, shade)
  p.rect(6, 7, 60, 50, gold)
  p.rect(7, 8, 58, 48, ink)
  p.ctx.save()
  p.ctx.translate(8, 9)
  drawLandscape(p, id)
  p.ctx.restore()
  // Diagonal reflections on the glass stay clear of the main motif.
  for (let i = 0; i < 11; i++) {
    p.rect(8 + i, 29 - 2 * i, 1, 2, '#ffffec36')
    p.rect(8 + i, 37 - 2 * i, 1, 5, '#ffffec25')
    p.rect(63 - i, 32 + 2 * i, 1, 3, '#ffffec21')
  }
  p.rect(8, 9, 56, 2, '#2b162541')
  p.rect(8, 11, 1, 44, '#2b162532')
  p.rect(9, 54, 55, 1, '#fff4b13a')
  for (const x of [3, 68]) {
    p.rect(x, 10, 1, 44, gold)
    jewel(p, x, 32)
    for (const y of [4, 59]) {
      p.rect(x - 3, y - 3, 7, 7, ink)
      p.rect(x - 2, y - 2, 5, 5, rust)
      jewel(p, x, y)
    }
  }
  for (let x = 10; x <= 62; x += 4) {
    p.rect(x, 3, 2, 1, white)
    p.rect(x, 60, 2, 1, gold)
  }
}

export function platform(p: Pixels) {
  for (const x of [6, 64]) {
    for (let i = 0; i < 7; i++) p.rect(x + i, 7 + i, 14 - 2 * i, 1, i < 2 ? shade : rust)
    p.rect(x + 6, 9, 2, 4, gold)
  }
  p.rect(0, 0, 84, 7, ink)
  p.rect(1, 0, 82, 1, white)
  p.rect(1, 1, 82, 2, gold)
  p.rect(2, 3, 80, 2, bronze)
  p.rect(2, 5, 80, 1, rust)
  for (const x of [3, 16, 41, 67, 80]) jewel(p, x, 3)
}

export function floor(p: Pixels) {
  p.rect(0, 0, 480, 34, ink)
  for (let i = 0; i < 3; i++) {
    const y = i * 11
    for (let x = i * 29 - 80; x < 480; x += 80) {
      p.rect(x, y, 79, 10, i ? shade : rust)
      p.rect(x, y, 79, 2, i ? rust : gold)
      p.rect(x, y + 2, 79, 1, i ? '#572121' : bronze)
      p.rect(x, y + 9, 79, 1, i ? '#2e1421' : shade)
      p.rect(x + 1, y, 76, 1, i ? bronze : light)
      p.rect(x + 78, y + 2, 1, 7, '#230d2066')
      p.rect(x, y + 2, 1, 7, '#f4712d60')
      const knot = x + 15 + (x + 80) % 37
      p.oval(knot - 7, y + 4, 16, 5, '#ff9c491c')
      p.oval(knot - 5, y + 4, 12, 4, '#22071c55')
      p.rect(knot - 3, y + 5, 9, 1, '#ff9c4922')
      for (let n = 0; n < 6; n++) {
        p.rect(x + (n * 43 + x + 90) % 56, y + 3 + n, n * 3 + 5, 1, n % 2 ? '#ff9c491a' : '#280e172d')
      }
      for (const at of [x + 2, x + 74]) {
        p.rect(at, y + 4, 2, 3, ink)
        p.rect(at, y + 4, 2, 1, i ? bronze : light)
      }
    }
  }
}

export function door(p: Pixels, state: 'closed' | 'open' | 'final') {
  function arch(inset: number, color: string) {
    const width = 56 - inset * 2
    p.oval(2 + inset, 3 + inset, width, width, color)
    p.rect(2 + inset, 31, width, 56, color)
  }
  arch(0, ink)
  arch(1, bronze)
  arch(2, gold)
  arch(3, rust)
  arch(5, shade)
  arch(6, gold)
  arch(7, bronze)
  arch(8, ink)
  if (state === 'closed') {
    arch(9, '#55202a')
    for (let i = -18; i <= 18; i += 6) {
      const top = 32 - Math.round(Math.sqrt(19 * 19 - i * i))
      p.rect(30 + i, top, 1, 87 - top, ink)
      p.rect(31 + i, top, 1, 87 - top, rust)
      p.rect(34 + i, 38 + i % 7, 1, 21, '#a1523226')
      p.rect(33 + i, 61 + i % 7, 1, 15, '#22071c44')
    }
    for (const y of [31, 66]) {
      for (const x of [11, 34]) {
        p.rect(x, y, 15, 4, ink)
        p.rect(x, y, 15, 1, '#85483c')
        p.rect(x + 5, y + 1, 2, 1, bronze)
      }
    }
    p.oval(19, 40, 22, 22, ink)
    p.oval(20, 41, 20, 20, bronze)
    p.oval(21, 42, 18, 18, gold)
    p.oval(22, 43, 16, 16, '#db782d')
    p.oval(26, 45, 8, 8, ink)
    p.rect(28, 50, 4, 7, ink)
  } else {
    arch(8, light)
    arch(9, white)
    arch(11, '#ffffd8')
    if (state === 'final') {
      arch(10, '#47d0ed')
      p.rect(12, 39, 36, 46, '#94f4f1')
      p.oval(12, 29, 17, 6, '#fffaeb')
      p.oval(18, 25, 7, 7, '#fffaeb')
      p.oval(31, 34, 17, 5, '#fffaeb')
      p.oval(35, 30, 9, 7, '#fffaeb')
      for (let x = 12; x <= 47; x++) {
        const h = Math.round(6 * Math.sin(x * .35))
        p.rect(x, 51 + h, 1, 34 - h, '#2780bb')
        p.rect(x, 51 + h, 1, Math.max(0, 1 - h / 2), '#efffff')
        p.rect(x, 62 + Math.sin(x * .25) * 3, 1, 18, '#439655')
        p.rect(x, 71 + x % 3, 1, 13, '#b9dd40')
      }
      p.rect(29, 13, 2, 73, white)
      p.rect(11, 41, 38, 2, white)
    } else {
      p.rect(16, 59, 2, 27, '#fff6b6')
      p.rect(40, 36, 3, 50, '#fff6b6')
      p.rect(24, 49, 2, 37, '#fff6b6')
    }
  }
  for (const x of [0, 48]) {
    p.rect(x, 80, 12, 7, ink)
    p.rect(x + 1, 80, 10, 3, bronze)
    p.rect(x, 27, 12, 4, shade)
    p.rect(x, 27, 12, 1, light)
    jewel(p, x + 6, 29)
  }
  jewel(p, 29, 4)
  for (const x of [6, 53]) {
    p.rect(x, 36, 1, 39, bronze)
    p.rect(x, 38, 1, 35, shade)
    jewel(p, x, 55)
  }
  p.rect(0, 85, 60, 5, ink)
  p.rect(1, 85, 58, 2, state === 'closed' ? gold : white)
  p.rect(2, 87, 56, 2, bronze)
}

export function star(p: Pixels) {
  p.stamp(0, 0, { k: shade, o: bronze, y: '#ffc21d', l: '#ffef59', w: '#fffde8' }, [
    '.......kkk.......',
    '.......kwk.......',
    '......kwwlk......',
    '......kwllk......',
    '.....kwwlllk.....',
    '.kkkkwwllllykkkk.',
    'kwwwwwwlllyyyyyyk',
    '.kwwlllllyyyyyok.',
    '..kwlllllyyyyok..',
    '...kwlllyyyyok...',
    '....kllyyyyok....',
    '...kllyyyyyyok...',
    '...klyyyoyyyok...',
    '...klyookooyok...',
    '..klyokk.kkoook..',
    '..kook.....kook..',
    '..kk.........kk..',
  ])
}

export function prompt(p: Pixels) {
  p.rect(0, 2, 18, 14, ink)
  p.rect(2, 0, 14, 18, ink)
  p.rect(1, 1, 16, 16, bronze)
  p.rect(1, 1, 16, 14, white)
  p.rect(2, 2, 14, 12, light)
  p.rect(5, 4, 2, 9, ink)
  for (const y of [4, 8, 11]) p.rect(6, y, y === 8 ? 6 : 7, 2, ink)
}
