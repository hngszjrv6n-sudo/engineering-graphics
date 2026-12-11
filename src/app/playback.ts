import { createEngine, type Action, type Ticket } from '../step-engine'

// Один экземпляр на открытую страницу. Таймер остаётся за пределами движка.
export function createPlayback(ticket: Ticket, intervalMs: number, onChange: () => void) {
  if (!Number.isFinite(intervalMs) || intervalMs <= 0) throw new RangeError('Неверный интервал')
  let engine = createEngine(ticket)
  let timer: ReturnType<typeof setInterval> | undefined
  let disposed = false

  function stop() {
    if (timer !== undefined) clearInterval(timer)
    timer = undefined
  }

  function send(action: Action) {
    if (disposed) return
    const { playing } = engine.dispatch(action)
    if (!playing) stop()
    else if (timer === undefined) timer = setInterval(() => send('tick'), intervalMs)
    onChange()
  }

  function open(next: Ticket) {
    if (disposed) return
    const prepared = createEngine(next)
    stop()
    engine = prepared
    onChange()
  }

  function dispose() {
    stop()
    engine.dispatch('pause')
    disposed = true
  }

  return { send, open, dispose, state: () => engine.state(), frame: () => engine.frame() }
}
