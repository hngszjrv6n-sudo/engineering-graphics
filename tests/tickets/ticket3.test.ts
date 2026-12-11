import { describe, expect, it } from 'vitest'
import { renderSvg } from '../../src/drawing/svg'
import { createEngine, prepareDrawing } from '../../src/step-engine'
import { ticket3 } from '../../src/tickets/3'

const drawing = prepareDrawing(ticket3)
const chordDepth = Math.sqrt(12 ** 2 - 6 ** 2)

describe('Билет № 3', () => {
  it('показывает шесть отверстий и нижний проход с двумя хордами и двумя дугами', () => {
    const { visible, objects } = drawing.frame(0)
    const bolts = visible.filter(item => item.kind === 'circle' && /^bolt\.\d$/.test(item.id))
    expect(bolts).toHaveLength(6)
    for (const bolt of bolts) {
      if (bolt.kind !== 'circle') throw new Error('Ожидалось круглое отверстие')
      expect(Math.hypot(bolt.geometry.center.x, bolt.geometry.center.y)).toBeCloseTo(27)
      expect(bolt.geometry.radius).toBe(4.2)
    }
    expect(objects.get('opening.chordL')?.geometry).toEqual({
      start: { x: -6, y: chordDepth }, end: { x: -6, y: -chordDepth },
    })
    expect(objects.get('opening.chordR')?.geometry).toEqual({
      start: { x: 6, y: -chordDepth }, end: { x: 6, y: chordDepth },
    })
    expect(objects.get('opening.far')?.geometry).toMatchObject({
      start: { x: 6, y: chordDepth }, end: { x: -6, y: chordDepth }, radius: 12, ccw: true, large: false,
    })
    expect(objects.get('opening.near')?.geometry).toMatchObject({
      start: { x: -6, y: -chordDepth }, end: { x: 6, y: -chordDepth }, radius: 12, ccw: true, large: false,
    })
  })

  it('строит профиль из глубин плана и высот главного вида', () => {
    const first = ticket3.steps[0]!.operations
    const bottom = first.find(op => op.kind === 'segment' && op.output.id === 'profile.bottom')
    if (bottom?.kind !== 'segment') throw new Error('Ожидался низ плиты')
    for (const id of [bottom.inputs.start, bottom.inputs.end]) {
      expect(first.find(op => op.kind !== 'hide' && op.output.id === id)?.kind).toBe('leftProfile')
    }
    const profile = drawing.frame(3)
    expect(profile.visible.filter(item => item.id.startsWith('profile.bolt.'))).toHaveLength(6)
    expect(profile.objects.get('profile.corner.1')?.geometry).toEqual({
      start: { x: chordDepth, y: 0 }, end: { x: chordDepth, y: 28.5 },
    })
  })

  it('раскрывает уступ по ширине спереди и заднюю кромку по глубине слева', () => {
    const { visible, objects } = drawing.frame(drawing.last)
    expect(objects.get('frontCut.ledges.1')?.geometry).toEqual({
      start: { x: 12, y: 28.5 }, end: { x: 6, y: 28.5 },
    })
    expect(objects.get('profileCut.bore')?.geometry).toEqual({
      start: { x: 12, y: 0 }, end: { x: 12, y: 50 },
    })
    expect(objects.get('profileCut.shoulder')?.geometry).toEqual({
      start: { x: -7, y: 28.5 }, end: { x: chordDepth, y: 28.5 },
    })
    expect(objects.get('profileCut.rearEdge')?.geometry).toEqual({
      start: { x: chordDepth, y: 0 }, end: { x: chordDepth, y: 28.5 },
    })
    expect(visible.some(item => item.role === 'hidden')).toBe(false)
  })

  it('оставляет отверстие и заднюю стенку за профильной плоскостью вне штриховки', () => {
    const regions = drawing.frame(drawing.last).visible.filter(item => item.kind === 'section')
    expect(regions.map(item => item.view)).toEqual(['front', 'front', 'front', 'left'])
    const [main, rim, local, profile] = regions.map(item => item.geometry.outer.map(edge => edge.start.x))
    expect(Math.max(...main!)).toBe(27 - 4.2)
    expect(Math.min(...rim!)).toBe(27 + 4.2)
    expect(Math.max(...local!)).toBe(-6)
    expect(Math.min(...local!)).toBeLessThan(-7.55)
    expect(Math.min(...profile!)).toBe(12)
  })

  it('ограничивает узкую область местного фронтального разреза волнистой линией', () => {
    const { objects, visible } = drawing.frame(drawing.last)
    const above = objects.get('frontCut.breakAboveDeck')
    const below = objects.get('frontCut.breakBelowDeck')
    const wall = objects.get('frontCut.exposedWall')
    if (above?.kind !== 'breakLine' || below?.kind !== 'breakLine' || wall?.kind !== 'segment') {
      throw new Error('Граница местного разреза отсутствует')
    }
    expect(visible.filter(item => item.view === 'front' && item.kind === 'breakLine')).toHaveLength(3)
    expect(above.geometry.start).toEqual(wall.geometry.start)
    expect(above.geometry.end).toEqual(below.geometry.start)
    expect(below.geometry.end).toEqual(wall.geometry.end)
  })

  it('воспроизводит шаги в обоих направлениях и скрывает вспомогательную линию', () => {
    const engine = createEngine(ticket3)
    for (let n = 0; n <= drawing.last; n++, engine.dispatch('next')) {
      const frame = drawing.frame(n)
      expect(engine.frame()).toEqual(frame)
      if (n > 0) expect(frame.highlighted.length).toBeGreaterThan(0)
      const svg = renderSvg(frame, 2, { front: [153, 136], top: [153, 254], left: [376, 136] }, 'ticket3')
      expect(svg).not.toMatch(/NaN|undefined|<image/)
      expect(svg.match(/data-id=/g)?.length).toBe(frame.visible.length)
    }
    for (let n = drawing.last; n >= 0; n--, engine.dispatch('back')) {
      expect(engine.frame()).toEqual(drawing.frame(n))
    }
    engine.dispatch({ select: 1 })
    expect(engine.frame().visible.some(item => item.id === 'profile.deckGuide')).toBe(true)
    engine.dispatch('toggleAuxiliary')
    expect(engine.frame().visible.some(item => item.id === 'profile.deckGuide')).toBe(false)
  })
})
