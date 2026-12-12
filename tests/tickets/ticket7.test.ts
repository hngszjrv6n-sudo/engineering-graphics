import { describe, expect, it } from 'vitest'
import { createEngine, prepareDrawing } from '../../src/step-engine'
import { ticket7, plateDepth, bossDepth } from '../../src/tickets/7'
import { lessons } from '../../src/tickets/lesson'

const drawing = prepareDrawing(ticket7)

describe('Билет № 7', () => {
  it('помечает восстановленные пропорции как условную модель без размеров в условии', () => {
    expect(ticket7.source.page).toBe(7)
    expect(ticket7.model.scale).toBe(2)
    expect(ticket7.model.assumptions.join(' ')).toMatch(/условн/i)
    expect(ticket7.model.assumptions.join(' ')).toMatch(/не указаны/i)
  })

  it('показывает перенос размеров глубины основания и стойки в профиль', () => {
    const plate = lessons[7]!.sheet(drawing.frame(1), 'ticket7-plate', false)
    const boss = lessons[7]!.sheet(drawing.frame(2), 'ticket7-boss', false)
    expect(plate).toContain(`Глубина на плане равна ширине на виде слева: ${plateDepth} усл. ед.`)
    expect(plate.match(/70 усл\. ед\./g)).toHaveLength(3)
    expect(boss).toContain('Глубина на плане равна ширине на виде слева: ≈ 26 усл. ед.')
    expect(boss.match(/26 усл\. ед\./g)).toHaveLength(3)
    expect(bossDepth).toBeCloseTo(26, 0)
    expect(lessons[7]!.sheet(drawing.frame(3), 'ticket7-ribs', false)).not.toContain('усл. ед.')
  })

  it('строит и сохраняет три проекции, конус, рёбра и отверстия', () => {
    const initial = drawing.frame(0)
    expect(initial.visible.some(item => item.view === 'left')).toBe(false)
    expect(initial.visible.filter(item => item.view === 'top' && item.kind === 'circle' && item.role === 'visible'))
      .toHaveLength(6)
    expect(initial.objects.has('hex.0')).toBe(true)
    const profile = drawing.frame(3)
    expect(profile.visible.some(item => item.view === 'left')).toBe(true)
    expect(profile.objects.get('l.rib.-1')?.geometry).toMatchObject({
      start: { x: -35, y: 12 }, end: { x: -15 * Math.sqrt(3) / 2, y: 42 },
    })
    const elevation = drawing.frame(2)
    expect(elevation.objects.get('f.cone.-1')?.geometry).toMatchObject({
      start: { x: -12, y: 42 }, end: { x: 0, y: 0 },
    })
  })

  it('штрихует только материал на ступенчатом разрезе и очищает скрытые линии', () => {
    const frame = drawing.frame(drawing.last)
    expect(frame.visible.filter(item => item.view === 'front' && item.kind === 'section').length).toBeGreaterThan(0)
    expect(frame.visible.some(item => item.view === 'left' && item.kind === 'breakLine')).toBe(true)
    expect(frame.visible.some(item => item.role === 'hidden')).toBe(false)
  })

  it('воспроизводит каждый кадр при выборе шага и возврате назад', () => {
    const engine = createEngine(ticket7)
    for (let index = 0; index <= drawing.last; index++) {
      expect(engine.frame()).toEqual(drawing.frame(index))
      engine.dispatch('next')
    }
    for (let index = drawing.last; index >= 0; index--) {
      expect(engine.frame()).toEqual(drawing.frame(index))
      engine.dispatch('back')
    }
  })
})
