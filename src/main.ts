import './ui.css'
import type { GameHandle, InputKey } from './contract'
import { Soundtrack } from './sound'

const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const buttons = (selector: string) => document.querySelectorAll<HTMLButtonElement>(selector)
const home = el('#home')
const ending = el('#ending')
const landscape = el('#landscape')
const game = el('#game')
const start = el<HTMLButtonElement>('#start')
const rules = el<HTMLDialogElement>('#rules')
const paused = el<HTMLDialogElement>('#paused')
const confirmRestart = el<HTMLDialogElement>('#confirm')
const sound = new Soundtrack()

// A private browsing session may reject either read or write. Keep playing in memory.
function read(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}
function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch { /* The current session still works. */ }
}

let checkpoint = read('witw-room')
if (!checkpoint || !/^[0-4]$/.test(checkpoint)) checkpoint = null
let audible = read('witw-sound') !== 'off'
let interacted = false
let engine: GameHandle | undefined
let loading = false
const held = new Map<number | string, InputKey>()

function updateSound() {
  sound.setEnabled(audible && interacted && !document.hidden)
  for (const button of buttons('.sound')) {
    button.title = audible ? 'Выключить звук' : 'Включить звук'
    button.setAttribute('aria-label', button.title)
    button.querySelector('.volume')!.setAttribute('href', audible ? '#waves' : '#mute')
  }
}
document.addEventListener('click', () => {
  interacted = true
  updateSound()
}, { once: true, capture: true })
for (const button of buttons('.sound')) {
  button.onclick = () => {
    audible = !audible
    save('witw-sound', audible ? 'on' : 'off')
    updateSound()
  }
}
function updateScreen() {
  const full = !!document.fullscreenElement
  for (const button of buttons('.fullscreen')) {
    button.hidden = !document.fullscreenEnabled
    button.title = full ? 'Выйти из полноэкранного режима' : 'На весь экран'
    button.setAttribute('aria-label', button.title)
    button.querySelector('use')!.setAttribute('href', full ? '#shrink' : '#expand')
    button.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch { button.hidden = true }
    }
  }
}
document.addEventListener('fullscreenchange', updateScreen)
updateSound()
updateScreen()

function clearInput() {
  for (const key of held.values()) engine?.input(key, false)
  held.clear()
  buttons('#touch button').forEach(b => b.classList.remove('down'))
}
function showMenu(won = false) {
  clearInput()
  engine?.destroy()
  engine = undefined
  paused.close()
  game.hidden = true
  landscape.hidden = false
  ending.hidden = !won
  home.hidden = won
  el('#start span').textContent = checkpoint === null ? 'Начать игру' : 'Продолжить'
  el('#new-game').hidden = checkpoint === null
}
function pause(on: boolean) {
  if (!engine || paused.open === on) return
  clearInput()
  engine.pause(on)
  if (on) paused.showModal()
  else paused.close()
}

async function enter(room: number) {
  if (engine || loading) return
  loading = true
  el('#error').hidden = true
  el('#start span').textContent = 'Загрузка…'
  try {
    const { mountGame } = await import('./game')
    landscape.hidden = true
    game.hidden = false
    el('#hint').hidden = true
    el('#room-name').textContent = 'Загрузка…'
    engine = mountGame(el('#world'), room, {
      room(index, name) {
        clearInput()
        checkpoint = String(index)
        save('witw-room', checkpoint)
        el('#room-index').textContent = `Зал ${index + 1} / 5`
        el('#room-name').textContent = name
      },
      stars(count) {
        const stars = el('#stars')
        stars.dataset.count = String(count)
        stars.setAttribute('aria-label', `${count} из 3 звёзд`)
      },
      hint(text) {
        el('#hint').hidden = !text
        el('#hint').textContent = text
      },
      sound: cue => sound.play(cue),
      win() {
        checkpoint = null
        save('witw-room', null)
        sound.play('win')
        showMenu(true)
      },
    })
  } catch (error) {
    console.error(error)
    showMenu()
    el('#error').hidden = false
  } finally {
    loading = false
  }
}

start.onclick = () => enter(Number(checkpoint))
el('#replay').onclick = () => enter(0)
el('#new-game').onclick = () => confirmRestart.showModal()
el('#restart').onclick = () => {
  confirmRestart.close()
  void enter(0)
}
el('#cancel').onclick = () => confirmRestart.close()
el('#pause').onclick = () => pause(true)
el('#resume').onclick = () => pause(false)
paused.oncancel = event => {
  event.preventDefault()
  pause(false)
}
buttons('.back').forEach(b => b.onclick = () => showMenu())
buttons('#help, #read-help').forEach(b => b.onclick = () => rules.showModal())
buttons('.close, #understood').forEach(b => b.onclick = () => rules.close())
showMenu()

const bindings: Record<string, InputKey> = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyE: 'action', Enter: 'action',
}
function press(id: number | string, key: InputKey) {
  if (!engine || paused.open || held.has(id)) return
  held.set(id, key)
  engine.input(key, true)
}
function release(id: number | string) {
  const key = held.get(id)
  held.delete(id)
  if (key && ![...held.values()].includes(key)) engine?.input(key, false)
}
window.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]')) return
  if (!engine) {
    if (!e.repeat && e.code === 'Enter' && e.target === document.body) {
      if (ending.hidden) start.click()
      else el('#replay').click()
    }
    return
  }
  if (e.code === 'Escape') {
    e.preventDefault()
    if (!e.repeat) pause(true)
  } else if (bindings[e.code]) {
    e.preventDefault()
    if (!e.repeat) press(e.code, bindings[e.code])
  }
})
window.addEventListener('keyup', e => release(e.code))
for (const button of buttons('#touch button')) {
  button.oncontextmenu = e => e.preventDefault()
  button.onpointerdown = e => {
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    button.classList.add('down')
    press(e.pointerId, button.dataset.key as InputKey)
  }
  button.onlostpointercapture = button.onpointerup = button.onpointercancel = e => {
    release(e.pointerId)
    button.classList.remove('down')
  }
}
window.addEventListener('blur', clearInput)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true)
  updateSound()
})

const motes = el('.motes')
for (let i = 0; i < 40; i++) {
  const mote = document.createElement('i')
  mote.style.left = (i * 23.42 % 100) + '%'
  mote.style.top = (i * 63.15 % 106) + '%'
  mote.style.animationDelay = (-i * .67) + 's'
  mote.style.animationDuration = (6 + i % 6) + 's'
  motes.append(mote)
}
