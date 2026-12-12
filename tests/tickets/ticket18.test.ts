import { describe, expect, it } from 'vitest'
import { prepareDrawing } from '../../src/step-engine'
import { ticket18 } from '../../src/tickets/18'

const drawing = prepareDrawing(ticket18)

describe('Билет № 18', () => {
  it('сохраняет на плане четыре отверстия и два открытых паза', () => {
    const plan = drawing.frame(0).visible.filter(item => item.view === 'top')
    expect(plan.filter(item => item.kind === 'circle' && item.role === 'visible')).toHaveLength(4)
    expect(plan.filter(item => item.kind === 'arc').map(item => item.geometry.radius)).toEqual([40, 40, 6.5, 6.5])
  })

  it('строит профильный разрез без штриховки прохода и паза', () => {
    const step = drawing.frame(2)
    const area = step.visible.find(item => item.id === 'cut.profile.material')
    if (area?.kind !== 'section') throw new Error('Ожидалась область штриховки')
    const xs = area.geometry.outer.map(edge => edge.start.x)
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([10, 23.5])
    const deck = step.objects.get('cut.profile.deckFar')
    const towerSide = step.objects.get('cut.profile.side')
    if (deck?.kind !== 'segment' || towerSide?.kind !== 'segment') throw new Error('Ожидались кромки профиля')
    expect(deck.geometry.start).toEqual(towerSide.geometry.start)
    expect(step.visible.filter(item => item.kind === 'breakLine')).toHaveLength(2)
    expect(step.visible.some(item => item.id === 'trace.R')).toBe(false)
  })

  it('ведёт ступень через правое отверстие и оставляет продольное ребро светлым', () => {
    const step = drawing.frame(drawing.last)
    expect(step.objects.get('trace.R')?.geometry).toMatchObject({ start: { y: -21 } })
    expect(step.objects.get('trace.L')?.geometry).toMatchObject({ start: { y: 0 } })
    expect(step.objects.get('cut.ribSlope')?.geometry).toEqual({ start: { x: 12, y: 49 }, end: { x: 37, y: 16 } })
    const areas = step.visible.filter(item => item.view === 'front' && item.kind === 'section')
    expect(areas.map(item => {
      if (item.kind !== 'section') throw new Error('Ожидалась область штриховки')
      const xs = item.geometry.outer.map(edge => edge.start.x)
      return [Math.min(...xs), Math.max(...xs)]
    })).toEqual([[-40, -5 * Math.sqrt(3)], [5 * Math.sqrt(3), 16.5], [25.5, Math.sqrt(40 ** 2 - 21 ** 2)]])
    expect(step.visible.some(item => item.role === 'hidden')).toBe(false)
  })
})
