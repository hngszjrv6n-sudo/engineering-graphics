import { describe, expect, it, vi } from 'vitest'
import { createPlayback } from '../../src/app/playback'
import { createEngine, prepareDrawing } from '../../src/step-engine'
import { ticket27 } from '../../src/tickets/27'
import { sheet27 } from '../../src/tickets/27/sheet'

const { frame, last } = prepareDrawing(ticket27)
const profile = (n: number) => frame(n).visible.filter(e => e.view === 'left')
function verticals(n: number, role: string, bottom: number, top: number) {
  return profile(n).flatMap(e => {
    if (e.kind !== 'segment' || e.role !== role) return []
    const { start: a, end: b } = e.geometry
    return a.x === b.x && Math.min(a.y, b.y) === bottom && Math.max(a.y, b.y) === top ? [0 - a.x] : []
  }).sort((a, b) => a - b)
}

describe('Учебная модель № 27', () => {
  it('начинается с двух проекций и пяти окружностей, все исходные элементы сохраняются', () => {
    const source = frame(0).visible
    expect(new Set(source.map(e => e.view))).toEqual(new Set(['front', 'top']))
    expect(source.filter(e => e.kind === 'circle').map(e => e.geometry.radius)).toEqual([7, 7, 7, 7, 10])
    for (let n = 1; n <= last; n++) {
      const original = source.filter(e => n < 11 || e.view === 'top')
      expect(frame(n).visible.filter(e => original.some(o => o.id === e.id))).toEqual(original)
    }
  })

  it('проецирует ось, плиту и выступ в порядке построения', () => {
    expect(verticals(1, 'axis', -2, 36)).toEqual([30])
    expect(verticals(2, 'visible', 0, 12)).toEqual([0, 60])
    expect(verticals(3, 'visible', 12, 34)).toEqual([6, 54])
  })

  it('накладывает угловые отверстия попарно', () => {
    expect(verticals(4, 'axis', -2, 14)).toEqual([14, 46])
    expect(verticals(4, 'hidden', 0, 12)).toEqual([7, 21, 39, 53])
  })

  it('различает крайние и промежуточные вершины, нижний проход и полную ширину уступа', () => {
    expect(verticals(5, 'hidden', 7, 34)).toEqual([10, 20, 40, 50])
    expect(verticals(6, 'hidden', 0, 7)).toEqual([20, 40])
    expect(frame(6).objects.get('ledgeHidden')?.geometry).toEqual({ start: { x: -10, y: 7 }, end: { x: -50, y: 7 } })
    expect(profile(6).some(e => e.role === 'auxiliary')).toBe(false)
  })

  it('оставляет проход открытым и удаляет из сечения невидимые элементы', () => {
    expect(profile(7).some(e => e.role === 'hidden')).toBe(false)
    expect(verticals(7, 'visible', 7, 34)).toEqual([10, 50])
    expect(verticals(7, 'visible', 0, 7)).toEqual([20, 40])
    expect(profile(7).filter(e => e.kind === 'segment' && e.geometry.start.y === 0 &&
      e.geometry.end.y === 0).map(e => e.geometry)).toEqual([
      { start: { x: -20, y: 0 }, end: { x: 0, y: 0 } },
      { start: { x: -40, y: 0 }, end: { x: -60, y: 0 } },
    ])
  })

  it('добавляет только видимые за плоскостью рёбра и кромки', () => {
    expect(verticals(8, 'visible', 7, 34)).toEqual([10, 20, 40, 50])
    expect(frame(8).highlighted).toEqual(['near.rib', 'far.rib', 'rearCap', 'rearLedge', 'rearExit'])
    expect(frame(8).objects.get('rearExit')?.geometry).toEqual({ start: { x: -20, y: 0 }, end: { x: -40, y: 0 } })
  })

  it('обе области имеют площадь материала без вычитания угловых отверстий', () => {
    const areas = profile(9).flatMap(e => {
      if (e.kind !== 'section') return []
      const { outer } = e.geometry
      expect(outer).toHaveLength(8)
      return [Math.abs(outer.reduce((sum, { start: a, end: b }) => sum + a.x*b.y - b.x*a.y, 0)) / 2]
    })
    const half = 30*12 + 24*22 - 20*(34-7) - 10*7
    expect(areas).toEqual([half, half])
  })
})

describe('Фронтальный ступенчатый разрез А–А', () => {
  it('показывает след по переднему ряду и оси центра до замены вида', () => {
    const f = frame(10)
    expect(f.visible.filter(e => e.view === 'front')).toEqual(frame(0).visible.filter(e => e.view === 'front'))
    for (const [side, sign] of [['L', -1], ['R', 1]] as const) {
      expect(f.objects.get('mark.' + side + '.lower')?.geometry).toMatchObject({ end: { x: sign*34, y: 14 } })
      expect(f.objects.get('mark.' + side + '.turn')?.geometry).toMatchObject({ start: { x: sign*34, y: 30 } })
      expect(f.objects.get('mark.' + side + '.direction')?.geometry).toMatchObject({ start: { y: 5 }, end: { y: 14 } })
    }
    expect(sheet27(f).match(/>А<\/text>/g)).toHaveLength(2)
  })
  it('сохраняет профиль и заменяет штриховые стенки на видимые без линий переходов', () => {
    expect(profile(12)).toEqual(profile(9))
    const front = frame(11).visible.filter(e => e.view === 'front')
    expect(front.some(e => e.role === 'hidden')).toBe(false)
    const x = front.flatMap(e => e.kind === 'segment' && e.role === 'visible' &&
      e.geometry.start.x === e.geometry.end.x ? [e.geometry.start.x] : []).sort((a,b) => a-b)
    const flat = 10*Math.sqrt(3)
    expect(x).toEqual([-60,-55,-41,-24,-flat,-10,0,10,flat,24,41,55,60])
    expect(frame(11).objects.get('aa.rib')?.geometry).toEqual({ start: { x: 0, y: 34 }, end: { x: 0, y: 7 } })
  })
  it('оставляет три выхода без штриховки и показывает их дальние кромки', () => {
    const f = frame(12)
    for (const [id, x1, x2] of [['aa.L.exit', -55, -41], ['aa.exit', -10, 10], ['aa.R.exit', 55, 41]] as const) {
      expect(f.objects.get(id)?.geometry).toEqual({ start: { x: x1, y: 0 }, end: { x: x2, y: 0 } })
    }
    const ranges = f.visible.flatMap(e => {
      if (e.view !== 'front' || e.kind !== 'section') return []
      const xs = e.geometry.outer.map(s => s.start.x)
      return [[Math.min(...xs), Math.max(...xs)]]
    })
    expect(ranges).toEqual([[-60,-55],[-41,-10],[55,60],[10,41]])
    expect(sheet27(f).match(/fill="url\(#ticket27-hatch-active\)"/g)).toHaveLength(4)
    expect(sheet27(f).match(/fill="url\(#ticket27-hatch\)"/g)).toHaveLength(2)
  })
})

describe('Воспроизведение № 27', () => {
  it('рисует каждый видимый элемент в SVG в порядке движка и возвращается на каждый шаг', () => {
    const engine = createEngine(ticket27)
    const sheets = []
    expect(last).toBe(12)
    for (let n = 0; n <= last; n++) {
      const expected = frame(n)
      const svg = sheet27(engine.frame())
      expect([...svg.matchAll(/data-id="([^"]+)"/g)].map(m => m[1])).toEqual(expected.visible.map(e => e.id))
      expect(svg).not.toMatch(/NaN|undefined|<image/)
      expect(svg.match(/<polygon/g)?.length ?? 0).toBe(n === last ? 6 : n >= 9 ? 2 : 0)
      sheets.push(svg)
      engine.dispatch('next')
    }
    for (let n = last; n >= 0; n--) {
      expect(sheet27(engine.frame())).toBe(sheets[n])
      engine.dispatch('back')
    }
  })
  it('фильтр оставляет оси и не влияет на конечное состояние', () => {
    expect(frame(1, false).highlighted).toEqual(['center'])
    expect(frame(5, false).objects).toEqual(frame(5).objects)
    expect(frame(last, false)).toEqual(frame(last))
  })
  it('автопоказ совпадает с прямым выбором, выдерживает паузу и завершается', () => {
    vi.useFakeTimers()
    const player = createPlayback(ticket27, 100, () => {})
    try {
      player.send('play')
      for (let n = 1; n <= last; n++) {
        vi.advanceTimersByTime(100)
        expect(player.frame()).toEqual(frame(n))
        if (n === 6) {
          player.send('pause')
          vi.advanceTimersByTime(500)
          expect(player.state().step).toBe(6)
          player.send('play')
        }
      }
      expect(player.state().playing).toBe(false)
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      player.dispose()
      vi.useRealTimers()
    }
  })
})
