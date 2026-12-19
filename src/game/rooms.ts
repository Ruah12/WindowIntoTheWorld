export interface Room {
  name: string
  pictures: readonly string[]
  /** Distance above the floor, left to right. Zero means no platform. */
  heights: readonly number[]
  order: readonly number[]
  clues: readonly string[]
  /** Vertical lift amplitude for each platform. */
  lift: readonly number[]
  tint: string
  light: string
}

export const ROOMS: readonly Room[] = [
  {
    name: 'Первая галерея',
    pictures: ['Солнце', 'Ёлка', 'Луна'],
    heights: [0, 88, 0],
    order: [0, 1, 2],
    clues: [
      'Подойди к солнцу и нажми E',
      'Прыгни к ёлке и нажми E',
      'Спустись к луне справа и нажми E',
    ],
    lift: [0, 0, 0],
    tint: '#75301722',
    light: '#ffbd61',
  },
  {
    name: 'Морской зал',
    pictures: ['Маяк', 'Гора', 'Парус'],
    heights: [0, 96, 168],
    order: [1, 0, 2],
    clues: [
      'Первый след на горной вершине',
      'Что светит кораблям в ночи?',
      'Теперь найди крыло корабля',
    ],
    lift: [0, 0, 0],
    tint: '#182c6480',
    light: '#70dcff',
  },
  {
    name: 'Лесная тишь',
    pictures: ['Мельница', 'Дуб', 'Дом'],
    heights: [176, 92, 0],
    order: [2, 1, 0],
    clues: [
      'Путь начинается у лесного дома',
      'Что вырастает из жёлудя?',
      'Найди крылья, что мелют зерно',
    ],
    lift: [0, 0, 0],
    tint: '#10362977',
    light: '#a2ff8a',
  },
  {
    name: 'Золотые пески',
    pictures: ['Кактус', 'Пирамида', 'Пальма'],
    heights: [85, 167, 85],
    order: [0, 2, 1],
    clues: [
      'Звезда среди колючек в пустыне',
      'Укройся в тени перистых листьев',
      'Последний след у гробницы фараона',
    ],
    lift: [18, 0, 18],
    tint: '#b1451055',
    light: '#ff9f47',
  },
  {
    name: 'За облаками',
    pictures: ['Замок', 'Вулкан', 'Радуга'],
    heights: [177, 92, 177],
    order: [2, 0, 1],
    clues: [
      'Ищи мост из семи цветов',
      'Где живут короли и рыцари?',
      'Разбуди гору, извергающую огонь',
      'Подойди к окну справа и нажми E',
    ],
    lift: [0, 18, 0],
    tint: '#37196288',
    light: '#ea91ff',
  },
]

export type Target = number | 'door'

export function clue(room: Room, stars: number): string {
  return room.clues[stars] ?? 'Подойди к двери справа и нажми E'
}

export function interact(room: Room, stars: number, target: Target) {
  if (target === 'door') return stars === room.order.length ? 'open' : 'error'
  const step = room.order.indexOf(target)
  if (step < 0 || step > stars) return 'error'
  return step === stars ? 'star' : 'read'
}
