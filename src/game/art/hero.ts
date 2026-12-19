import type { Pixels } from './pixels'

const palette = {
  '#': '#1c1221', v: '#30243c', p: '#484368', u: '#757397', l: '#cbc1bf',
  b: '#421e26', m: '#783826', c: '#b36432', y: '#ffba50', w: '#fff6b8',
  a: '#df805b', f: '#ffbc83', g: '#ffdda0', e: '#13172e',
  d: '#770c2a', r: '#ba122b', R: '#ef3032', t: '#ff6540',
}

function head(p: Pixels, x: number, y: number, blink: boolean) {
  p.stamp(x, y, palette, [
    '......##..#c...c.',
    '...#.bb#bbmc#cc..',
    '..#bbbbmmcmmm#cy.',
    'c#bmmmbbbmmmbbmyy',
    '.#mbbb#bmbbbmbmc.',
    '##b#bb#bb#bbmbbcy',
    '.##bb#bb#bb#ab#c.',
    '..#b#bb##baaaffg.',
    '.##b#baabfffgffg.',
    '..###afafgfffffg.',
    '...##baaffffafggw',
    '...##b#aaaaffffy.',
    '.....#dbaaffffy..',
    '.......########..',
  ])
  p.stamp(x + 12, y + 8, palette, blink ? ['...', '...', 'ee.'] : ['ee.', 'ew.', 'ee.'])
}

function boot(p: Pixels, x: number, y: number) {
  p.stamp(x - 2, y - 4, palette, [
    '#mcc#..',
    '#bym#..',
    '#bbbcc#',
    '#bmmmb#',
    '######.',
  ])
}

function limb(p: Pixels, x: number, y: number, x2: number, y2: number) {
  for (let i = -2; i <= 2; i++) p.line(x + i, y, x2 + i, y2, i === 2 || i === -2 ? palette['#'] : palette.v)
  p.line(x + 1, y, x2 + 1, y2, palette.p)
}

// The two scarf ends trail the neck on distinct waves.
function scarf(p: Pixels, x: number, y: number, phase: number) {
  for (let i = 0; i < x; i++) {
    const u = i / x
    const offset = (1 - u) * Math.sin(phase + i * 0.48)
    const top = y + Math.round(offset * 2 - (1 - u) * 3)
    p.rect(i, top, 1, i < 2 ? 1 : 3, palette.d)
    p.rect(i, top, 1, 1, palette.R)
    if (i < 1) continue
    const base = y + Math.round(offset * 2 + (1 - u) * 4)
    p.rect(i, base, 1, i < 3 ? i : 4, palette.d)
    p.rect(i, base, 1, i < 3 ? 1 : 2, palette.R)
    if (offset > 0) p.rect(i, base, 1, 1, palette.t)
  }
}

export function drawHero(p: Pixels, pose: 'idle' | 'run' | 'jump' | 'fall', frame = 0) {
  const run = pose === 'run'
  const jump = pose === 'jump'
  const fall = pose === 'fall'
  const phase = frame * Math.PI / (run ? 3 : 2)
  const swing = run ? Math.round(Math.cos(phase) * 5) : jump ? -5 : fall ? 3 : 0
  const bob = run ? (frame % 3 ? 1 : 0) : frame === 2 ? 1 : 0
  const x = run ? 20 : 18

  for (const facing of [1, -1]) {
    const foot = 18 + facing * (3 + swing)
    const lift = run ? Math.max(0, Math.round(facing * 4 * Math.sin(phase))) : jump ? (facing === 1 ? 4 : 2) : 0
    limb(p, 18 + facing * 2, 23 + bob, foot, 28 - lift)
    boot(p, foot, 31 - lift)
  }
  const armHeight = jump ? -6 : fall ? -3 : 0
  limb(p, x + 3, 17 + bob, x + 5 + swing, 21 + bob + armHeight)
  p.oval(x + 4 + swing, 20 + bob + armHeight, 4, 4, palette.a)
  p.rect(x + 5 + swing, 20 + bob + armHeight, 2, 2, palette.g)
  p.stamp(x - 8, 15 + bob, palette, [
    '....#uuupppp#.',
    '...#ccppppupuy',
    '..#cymvpplpuuy',
    '.#cmmbvpppppuy',
    '#mmbbvppppppuy',
    '#bb#vvpvvvvpcy',
    '.##vvbbmmmyym#',
    '.#vppvvbbmbbp#',
    '#vvpppppppppuy',
    '#vvpppvpppppy#',
    '.#####y#####..',
  ])
  p.stamp(x - 11, 16 + bob, palette, [
    '...#cc#..',
    '..#bmm#..',
    '.#cccyyc#',
    '#mcmmbbc#',
    '#mbbbbbm#',
    '#bybbbyb#',
    '#bcbmmcm#',
    '#bbmmmbm#',
    '.#bbbbb#.',
    '..#####..',
  ])
  limb(p, x, 18 + bob, x - 1 - swing, 21 + bob + armHeight)
  p.rect(x - 3 - swing, 20 + bob + armHeight, 4, 2, palette.l)
  p.oval(x - 3 - swing, 22 + bob + armHeight, 4, 3, palette.a)
  p.rect(x - 2 - swing, 22 + bob + armHeight, 2, 2, palette.f)
  head(p, x - 8, 1 + bob, frame === 4 && !run)
  scarf(p, x - 5, 14 + bob, phase)
  p.stamp(x - 7, 13 + bob, palette, [
    '..#rrRRRtttR#.',
    '.#rrrrrrrRRRt#',
    '#RrrrRRRtRRrd#',
    '#dRRRRrrrdd#..',
    '.#rdddd##.....',
    '..####........',
  ])
}
