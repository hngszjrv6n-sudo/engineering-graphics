import { describe, expect, it } from 'vitest'
import { createEngine, prepareDrawing } from '../../src/step-engine'
import { ticket4 } from '../../src/tickets/4'

const drawing = prepareDrawing(ticket4)

describe('Билет № 4', () => {
  it('сохраняет две исходные проекции, пазы и скрытую полость на плане', () => {
    const frame = drawing.frame(0)
    expect(ticket4.source.page).toBe(4)
    expect(frame.visible.some(item => item.view === 'left')).toBe(false)
    expect(frame.visible.filter(item => item.kind === 'arc').map(item => item.geometry.radius))
      .toEqual([25, 7.5, 7.5])
    expect(frame.visible.filter(item => item.kind === 'circle').map(item => item.geometry.radius))
      .toEqual([10, 6, 6.5])
    expect(frame.visible.filter(item => item.view === 'top' && item.role === 'hidden'))
      .toHaveLength(6)
  })

  it('переносит крайние точки устьев конуса с плана на профиль', () => {
    for (const sign of [-1, 1]) {
      const step = ticket4.steps.find(item => item.id === 'profile')!
      const edge = step.operations.find(item => item.kind === 'segment' && item.output.id === 'p.cone.' + sign)
      if (edge?.kind !== 'segment') throw new Error('Стенка конуса отсутствует')
      for (const [point, circle] of [[edge.inputs.start, 'throat'], [edge.inputs.end, 'opening']]) {
        expect(step.operations.find(item => item.kind === 'leftProfile' && item.output.id === point))
          .toMatchObject({ inputs: { top: circle + '.depth' + -sign } })
      }
      expect(drawing.frame(2).objects.get('p.cone.' + sign)?.geometry).toEqual({
        start: { x: 6 * sign, y: 5 }, end: { x: 10 * sign, y: 40 },
      })
    }
  })

  it('ставит левый след А–А через паз и переводит его на ось в перемычке', () => {
    const frame = drawing.frame(4)
    expect(frame.objects.get('trace.L')?.geometry).toMatchObject({ start: { y: -10 } })
    expect(frame.objects.get('trace.R')?.geometry).toMatchObject({ start: { y: 0 } })
    const jog = frame.objects.get('jog.slot.1')
    const slot = frame.objects.get('f.slots')
    const cavity = frame.objects.get('f.cavity.-1')
    if (jog?.kind !== 'segment' || slot?.kind !== 'segment' || cavity?.kind !== 'segment') {
      throw new Error('Для проверки нужны след А–А, дно паза и граница полости')
    }
    expect(jog.geometry.start.y).toBe(-10)
    expect(jog.geometry.start.x).toBeGreaterThan(slot.geometry.start.x)
    expect(jog.geometry.start.x).toBeLessThan(cavity.geometry.start.x)
  })

  it('оставляет проходы светлыми и показывает дальние кромки шестигранника', () => {
    const frame = drawing.frame(drawing.last)
    const material = frame.visible.filter(item => item.view === 'front' && item.kind === 'section')
    expect(material.map(item => {
      if (item.kind !== 'section') throw new Error('Нужен контур материала')
      const xs = item.geometry.outer.map(edge => edge.start.x)
      return [Math.min(...xs), Math.max(...xs)]
    })).toEqual([[-25, -6], [6, 30.5], [43.5, 50]])
    expect(frame.visible.filter(item => item.view === 'left' && item.kind === 'section')).toHaveLength(1)
    expect(frame.visible.filter(item => item.role === 'hidden')).toHaveLength(0)
    expect(frame.objects.get('cut.cavityEdge')?.geometry).toEqual({
      start: { x: 0, y: 0 }, end: { x: 0, y: 5 },
    })
    for (const sign of [-1, 1]) {
      expect(frame.objects.get('behindCavity.edge.' + sign)?.geometry).toEqual({
        start: { x: sign * 9.25, y: 0 }, end: { x: sign * 9.25, y: 5 },
      })
    }
  })

  it('воспроизводит состояния при прямом выборе шага и возврате', () => {
    const engine = createEngine(ticket4)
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
