import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPlayback } from '../../src/app/playback'
import { fixture } from './fixture'

describe('Автопоказ', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers() })
  const start = () => createPlayback(fixture(), 100, vi.fn())

  it('повторный запуск оставляет один таймер и один переход за интервал', () => {
    const p = start()
    p.send('play')
    vi.advanceTimersByTime(50)
    p.send('play')
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(50)
    expect(p.frame().step).toBe(1)
    expect(p.frame().highlighted).toEqual(['guide'])
    p.send('toggleAuxiliary')
    vi.advanceTimersByTime(100)
    expect(p.state()).toMatchObject({ step: 2, playing: true, auxiliary: false })
  })

  it('пауза останавливает таймер, продолжение начинается с текущего шага', () => {
    const p = start()
    p.send('play')
    vi.advanceTimersByTime(120)
    p.send('pause')
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(500)
    expect(p.state().step).toBe(1)
    p.send('play')
    vi.advanceTimersByTime(100)
    expect(p.state().step).toBe(2)
  })

  it('останавливается в конце и не запускается снова до возврата', () => {
    const p = start()
    p.send('play')
    vi.advanceTimersByTime(300)
    expect(p.state()).toMatchObject({ step: 3, playing: false })
    expect(vi.getTimerCount()).toBe(0)
    p.send('play')
    expect(vi.getTimerCount()).toBe(0)
    p.send('back')
    p.send('play')
    expect(vi.getTimerCount()).toBe(1)
  })

  it.each([
    ['back', 0], ['next', 2], ['final', 3], [{ select: 1 }, 1],
  ] as const)('ручной переход %j отменяет автопоказ', (action, expected) => {
    const p = start()
    p.send('play')
    vi.advanceTimersByTime(100)
    p.send(action)
    vi.advanceTimersByTime(500)
    expect(p.state()).toMatchObject({ playing: false, step: expected })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('при смене билета сбрасывает шаг, таймер и фильтр', () => {
    const p = start()
    p.send('toggleAuxiliary')
    p.send('play')
    vi.advanceTimersByTime(150)
    const next = fixture()
    next.model.parameters.h.value = 11
    p.open({ ...next, id: 100 })
    vi.advanceTimersByTime(500)
    expect(vi.getTimerCount()).toBe(0)
    expect(p.state()).toMatchObject({ step: 0, playing: false, auxiliary: true })
    expect(p.frame().objects.get('A')?.geometry).toEqual({ x: 0, y: 11 })
  })

  it('после закрытия страницы не посылает обновлений', () => {
    const update = vi.fn()
    const p = createPlayback(fixture(), 100, update)
    p.send('play')
    p.dispose()
    update.mockClear()
    p.send('play')
    vi.advanceTimersByTime(500)
    expect(update).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})
