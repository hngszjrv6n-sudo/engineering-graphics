import { prepareDrawing, type Ticket } from './drawing'
export { prepareDrawing, type Ticket }

export type Action =
  | 'next' | 'back' | 'final' | 'play' | 'pause' | 'tick' | 'toggleAuxiliary'
  | { select: number }

export function createEngine(ticket: Ticket) {
  const { last, frame } = prepareDrawing(ticket)
  let step = 0
  let playing = false
  let auxiliary = true

  function state() {
    return { step, last, playing, auxiliary, canBack: step > 0, canNext: step < last }
  }

  function dispatch(action: Action) {
    if (action === 'toggleAuxiliary') auxiliary = !auxiliary
    else if (action === 'play') playing = step < last
    else if (action === 'pause') playing = false
    else if (action === 'tick') {
      if (playing) step++
      if (step === last) playing = false
    } else {
      if (typeof action === 'object') {
        if (!Number.isInteger(action.select) || action.select < 0 || action.select > last) {
          throw new RangeError('Недопустимый номер шага')
        }
        step = action.select
      } else if (action === 'final') step = last
      else if (action === 'next') step = Math.min(last, step + 1)
      else step = Math.max(0, step - 1)
      playing = false
    }
    return state()
  }
  return { state, dispatch, frame: () => frame(step, auxiliary) }
}
