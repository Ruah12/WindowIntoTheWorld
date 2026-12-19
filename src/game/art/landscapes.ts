import type { Pixels } from './pixels'

const sky = ['#247eca', '#269bda', '#42c2eb', '#92e7f4', '#d4faf0']
const dawn = ['#ab548c', '#e36771', '#ff9664', '#ffbc63', '#ffe47f']
const night = ['#241e52', '#342e73', '#4f4999', '#675ac6', '#aa8ae4']
const white = '#fffadf'

function backdrop(p: Pixels, bands: string[]) {
  bands.forEach((color, i) => p.rect(0, i * 7, 56, i === 4 ? 20 : 7, color))
  if (bands === night) {
    for (let i = 0; i < 26; i++) p.rect(i * 23 % 55, i * i % 23 + 2, 1, 1, white)
    return
  }
  const shade = bands === sky ? '#a9e1f5' : '#ffaf81'
  for (const [x, y] of [[-3, 11], [44, 16], [7, 22], [49, 6]] as const) {
    p.oval(x - 2, y, 16, 4, shade)
    p.oval(x, y - 3, 9, 6, white)
    p.oval(x + 5, y - 1, 7, 4, white)
    p.rect(x - 3, y + 1, 17, 2, white)
    p.rect(x - 7, y + 2, 2, 1, white)
  }
}

function water(p: Pixels, sunset = false) {
  p.rect(0, 32, 56, 16, sunset ? '#cf5371' : '#1b73af')
  p.rect(0, 33, 56, 5, sunset ? '#fe7d60' : '#37bfd2')
  p.rect(0, 42, 56, 6, sunset ? '#993e72' : '#20518b')
  for (let i = 0; i < 46; i++) {
    const x = i * 41 % 59
    const reflection = sunset && x > 15 && x < 35
    p.rect(x, 32 + i * 7 % 16, i % 7 + 2, 1, reflection ? '#fff582' : sunset ? '#ffad5a' : '#86f7ea')
  }
}

function meadow(p: Pixels) {
  p.oval(-20, 27, 59, 30, '#328e6a')
  p.oval(20, 28, 60, 28, '#2d7970')
  p.oval(-10, 32, 88, 24, '#9fc440')
  p.oval(-10, 39, 80, 30, '#559f3d')
  for (let i = 0; i < 30; i++) {
    p.rect(i * 7 % 57, 40 + i * 5 % 8, i % 2 + 1, 1, i % 3 ? '#b2d642' : '#fff49b')
  }
}

function desert(p: Pixels) {
  p.oval(-20, 28, 61, 26, '#bc5c48')
  p.oval(10, 31, 64, 26, '#e68745')
  p.oval(-10, 37, 68, 14, '#ffcc64')
  p.oval(18, 43, 60, 20, '#d86535')
  for (let i = 0; i < 10; i++) p.rect(i * 7 % 57, 40 + i * 5 % 8, 3, 1, '#f1973e')
}

function mountains(p: Pixels) {
  for (let i = 0; i < 56; i++) {
    const h = Math.round(Math.sin(i / 8) * 4 + Math.cos(i / 3) * 2 + i % 2)
    p.rect(i, 28 + h, 1, 21 - h, '#465692')
    p.rect(i, 34 - h, 1, 15 + h, '#24335f')
    p.rect(i, 38 + h, 1, 11 - h, '#1c1e43')
  }
}

function tree(p: Pixels) {
  p.rect(0, 34, 56, 14, '#e2ffff')
  for (let i = 0; i < 35; i++) p.rect(i * 43 % 56, i * 7 % 33, 1, 1, white)
  p.oval(12, 38, 29, 5, '#8ccce1')
  p.rect(26, 33, 5, 8, '#633639')
  for (let i = 3; i >= 0; i--) {
    for (let j = 0; j <= 11; j++) {
      const half = i * 2 + j - (j % 3 === 2 ? 1 : 0)
      const y = 5 + i * 7 + j
      p.rect(28 - half, y, half * 2 + 1, 1, j > 9 ? '#103f52' : '#0c6459')
      p.rect(28 - half, y, half, 1, j < 8 ? '#2d9b64' : '#197863')
      p.rect(28 - half, y, 2, 1, white)
      p.rect(28 + half, y, 1, 1, '#a3e3df')
    }
  }
}

function tower(p: Pixels, x: number, y: number, height: number, stripes = false) {
  p.rect(x - 5, y, 10, height, '#ba7752')
  p.rect(x - 5, y, 6, height, white)
  if (stripes) {
    for (let i = 0; i < height; i += 8) {
      p.rect(x - 5, y + i, 10, 4, '#b72433')
      p.rect(x - 5, y + i, 6, 4, '#fc5033')
    }
  }
  p.rect(x - 2, y + 2, 2, 4, '#44293b')
  for (let j = 0; j < 8; j++) {
    p.rect(x - j, y - 8 + j, j * 2 + 1, 1, '#b4243e')
    p.rect(x - j, y - 8 + j, j, 1, '#f95138')
  }
  p.rect(x - 7, y - 1, 15, 2, '#6f2637')
}

function peak(p: Pixels, lava = false) {
  for (let i = -27; i <= 27; i++) {
    const px = 28 + i
    const y = 5 + Math.round(Math.abs(i) * 1.35) + i % 2
    const top = Math.max(lava ? 13 : 6, y)
    const dark = i > Math.sin(i * 0.5) * 4
    p.rect(px, top, 1, 42 - top, dark ? '#473356' : '#7165a0')
    const cap = Math.max(0, (lava ? 8 : 12) - Math.abs(i) + (i * i % 5))
    p.rect(px, top, 1, cap, lava
      ? (dark ? '#ed361f' : '#ff8e26') : (dark ? '#add7ff' : white))
  }
  if (lava) {
    for (let i = 0; i < 16; i++) p.rect(23 + (i * 7 % 13), i % 10, 1, 2, i % 2 ? '#ffbd21' : '#ff5f25')
    p.oval(21, 11, 14, 4, '#ffd833')
    for (let i = 0; i < 24; i++) {
      const x = 31 + i / 2 + Math.sin(i / 2) * 2
      p.rect(x, 15 + i, 4, 1, '#f73222')
      p.rect(x, 15 + i, 2, 1, '#ffc929')
    }
    p.oval(-10, 39, 80, 30, '#301b3b')
  } else {
    p.oval(-17, 37, 90, 23, '#cbf8ff')
    p.oval(7, 41, 66, 14, white)
  }
}

function subject(p: Pixels, id: number) {
  switch (id) {
    case 0: // Sun
      p.oval(11, 5, 34, 34, '#ffb42e')
      p.oval(14, 8, 28, 28, '#ffe438')
      p.oval(16, 10, 24, 24, '#fffcc0')
      water(p, true)
      break
    case 1:
      tree(p)
      break
    case 2: // Moon
      for (let y = -12; y <= 12; y++) {
        const r = Math.round(Math.sqrt(156 - y * y))
        const cx = Math.round(11 - Math.sqrt(Math.max(0, 169 - (y + 7) ** 2)))
        p.rect(26 - r, 16 + y, Math.min(2 * r, r + cx), 1, '#ffeb9a')
      }
      mountains(p)
      break
    case 3: // Lighthouse
      water(p)
      p.oval(7, 31, 40, 10, '#463748')
      p.oval(14, 30, 28, 5, '#774450')
      tower(p, 28, 12, 20, true)
      p.rect(22, 11, 12, 5, '#3a253a')
      p.rect(24, 11, 8, 4, '#ffaf2a')
      p.rect(26, 11, 4, 4, white)
      p.rect(20, 15, 16, 2, '#3a253a')
      break
    case 4:
      peak(p)
      break
    case 5: // Sailboat
      water(p)
      p.rect(29, 6, 2, 29, '#4e293c')
      for (let j = 0; j <= 22; j++) {
        const w = Math.round(j * .78)
        p.rect(28 - w, 9 + j, w, 1, white)
        p.rect(31, 9 + j, j * .61, 1, '#ed3a2d')
      }
      for (let j = 0; j < 5; j++) p.rect(9 + j, 33 + j, 38 - 2 * j, 1, j ? '#54212b' : '#985124')
      p.rect(31, 6, 7, 3, '#e82138')
      break
    case 6: // Windmill
      meadow(p)
      tower(p, 28, 20, 19)
      for (const dx of [-1, 1]) {
        for (const dy of [-1, 1]) {
          for (let i = 0; i <= 13; i++) {
            p.rect(28 + i * dx - 1, 18 + i * dy, 3, 1, '#542236')
            if (i > 4) p.rect(28 + i * dx + 2 * dy, 18 + i * dy - dx * 2, 4, 3, '#9c4a26')
          }
        }
      }
      p.oval(25, 15, 7, 7, '#733233')
      p.oval(26, 16, 4, 4, '#ffb734')
      break
    case 7: // Oak
      meadow(p)
      p.oval(13, 38, 30, 4, '#567827')
      p.rect(24, 17, 9, 23, '#5c3031')
      p.rect(24, 24, 3, 15, '#ae5531')
      for (const [x, y] of [[5, 13], [15, 6], [26, 5], [33, 13], [20, 12]] as const) {
        p.oval(x, y, 20, 15, '#16613e')
        p.oval(x, y - 1, 19, 12, '#409637')
        p.oval(x + 1, y - 1, 13, 7, '#99c527')
      }
      break
    case 8: // Cottage
      meadow(p)
      p.rect(14, 22, 28, 17, '#ec9954')
      p.rect(14, 24, 22, 15, '#ffe0a5')
      p.rect(17, 27, 7, 12, '#712933')
      p.rect(29, 28, 6, 6, '#2d485f')
      p.rect(31, 28, 1, 6, '#ffe0a5')
      p.rect(29, 30, 6, 1, '#ffe0a5')
      p.rect(22, 33, 1, 1, '#ffda46')
      p.rect(35, 8, 4, 11, '#632c35')
      for (let i = 0; i < 17; i++) p.rect(28 - i, 7 + i, 2 * i + 1, 1, i > 14 ? '#992934' : '#e93824')
      break
    case 9: // Cactus
      desert(p)
      for (const [x, top, bottom] of [[11, 12, 27], [24, 5, 41], [37, 17, 32]] as const) {
        p.oval(x, top, 8, bottom - top, '#147353')
        p.rect(x, top + 4, 8, bottom - top - 6, '#147353')
        p.rect(x + 1, top + 3, 3, bottom - top - 5, '#68aa38')
        if (x !== 24) p.rect(x < 24 ? x + 4 : x - 6, bottom - 6, 10, 6, '#147353')
      }
      p.oval(16, 10, 6, 5, '#ce1748')
      break
    case 10: // Pyramid
      desert(p)
      for (let i = 0; i < 30; i++) {
        const w = Math.round(i * .81)
        p.rect(28 - w, 10 + i, w * 2 + 1, 1, i < 5 ? white : '#823842')
        p.rect(28 - w, 10 + i, w * 1.3, 1, i % 5 ? '#ffcf45' : '#f6aa28')
      }
      break
    case 11: // Palm
      water(p)
      p.oval(4, 36, 49, 9, '#ffbc53')
      for (let i = 0; i < 24; i++) {
        p.rect(27 - Math.sin(i / 8) * 5, i + 16, 5, 1, i % 4 ? '#7f3f33' : '#572e32')
      }
      for (const dx of [-1, 1]) {
        for (let i = 0; i <= 18; i++) {
          p.rect(29 + dx * i, 17 - Math.sin(i / 5) * 5, 2, 6 - i % 3, '#087251')
          p.rect(29 + dx * i * .7, 17 - Math.sin(i / 8) * 12, 2, 6 - i % 3, '#429b38')
        }
      }
      break
    case 12: // Castle
      mountains(p)
      tower(p, 28, 12, 20)
      p.rect(11, 25, 34, 13, '#f9ba6c')
      tower(p, 14, 21, 18)
      tower(p, 42, 21, 18)
      p.oval(24, 28, 8, 12, '#753742')
      p.rect(24, 32, 8, 6, '#753742')
      p.rect(29, 0, 7, 3, '#f9373b')
      break
    case 13:
      peak(p, true)
      break
    case 14: { // Rainbow
      const colors = ['#ed2b41', '#fe8a17', '#ffed20', '#4fc139', '#27ddff', '#2688ef', '#9639b8']
      for (let x = 1; x <= 55; x++) {
        const h = Math.sqrt(27 * 27 - (x - 28) ** 2)
        colors.forEach((color, i) => p.rect(x, 31 - h + i * 3, 1, 3, color))
      }
      meadow(p)
      break
    }
  }
}

// The picture order is shared with the room clues, in groups of three.
export function drawLandscape(p: Pixels, id: number) {
  p.ctx.save()
  p.ctx.beginPath()
  p.ctx.rect(0, 0, 56, 46)
  p.ctx.clip()
  backdrop(p, [2, 12].includes(id) ? night : [0, 3, 9, 10, 13].includes(id) ? dawn : sky)
  subject(p, id)
  p.ctx.restore()
}
