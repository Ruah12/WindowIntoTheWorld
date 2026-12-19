export type InputKey = 'left' | 'right' | 'jump' | 'action'
export type Cue = 'jump' | 'read' | 'star' | 'error' | 'open'

export interface GameEvents {
  room: (index: number, name: string) => void
  stars: (count: number) => void
  hint: (text: string | null) => void
  sound: (cue: Cue) => void
  win: () => void
}

export interface GameHandle {
  pause: (paused: boolean) => void
  input: (key: InputKey, down: boolean) => void
  destroy: () => void
}
