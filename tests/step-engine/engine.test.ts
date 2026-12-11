import { describe, expect, it } from 'vitest'
import { createEngine, prepareDrawing, type Ticket } from '../../src/step-engine'
import { fixture } from './fixture'

describe('Кадры и переходы', () => {
  it('начинает с двух исходных видов без подсветки и пояснения', () => {
    const engine = createEngine(fixture())
    expect(engine.state()).toEqual({ step: 0, last: 3, playing: false, auxiliary: true, canBack: false, canNext: true })
    const frame = engine.frame()
    expect(frame.visible.map(e => e.id)).toEqual(['level', 'bore'])
    expect(frame.highlighted).toEqual([])
    expect(frame.note).toBeNull()
    expect(engine.dispatch('back').step).toBe(0)
  })

  it('разрешает ссылки внутри шага и подсвечивает только новые видимые элементы', () => {
    const frame = prepareDrawing(fixture()).frame(1)
    expect(frame.objects.get('P')?.geometry).toEqual({ x: -9, y: 4 })
    expect(frame.changes).toEqual({ inputs: ['bore', 'A', 'O'], added: ['T', 'P', 'Q', 'guide'], removed: [] })
    expect(frame.highlighted).toEqual(['guide'])
    expect(frame.note?.title).toBe('Перенос')
    expect(frame.objects.has('area')).toBe(false)
  })

  it('воспроизводит каждый кадр при прямом выборе, проходе вперёд и возврате', () => {
    const engine = createEngine(fixture())
    const frames = [engine.frame()]
    for (let i = 1; i <= 3; i++) {
      engine.dispatch('next')
      frames.push(engine.frame())
    }
    for (let i = 2; i >= 0; i--) {
      engine.dispatch('back')
      expect(engine.frame()).toStrictEqual(frames[i])
    }
    for (const select of [3, 0, 2, 1]) {
      engine.dispatch({ select })
      expect(engine.frame()).toStrictEqual(frames[select])
    }
    engine.dispatch('final')
    expect(engine.frame()).toStrictEqual(frames[3])
    expect(engine.dispatch('next')).toMatchObject({ step: 3, canNext: false })
  })

  it('фильтрует только вспомогательные линии, сохраняя зависимости и настройку', () => {
    const engine = createEngine(fixture())
    engine.dispatch('next')
    const original = engine.frame()
    engine.dispatch('toggleAuxiliary')
    expect(engine.frame().highlighted).toEqual([])
    expect(engine.frame().objects).toEqual(original.objects)
    engine.dispatch('next')
    expect(engine.frame().visible.map(e => e.id)).toEqual(['level', 'bore', 'side', 'axis'])
    engine.dispatch('back')
    engine.dispatch('toggleAuxiliary')
    expect(engine.frame()).toStrictEqual(original)
  })

  it('снятый с показа отрезок доступен для контура и восстанавливается при возврате', () => {
    const engine = createEngine(fixture())
    engine.dispatch('final')
    const f = engine.frame()
    expect(f.changes.removed).toEqual(['guide'])
    expect(f.visible.map(e => e.id)).toEqual(['level', 'bore', 'side', 'axis', 'area'])
    expect(f.highlighted).toEqual(['area'])
    expect(f.objects.get('area')?.geometry).toMatchObject({ outer: [f.objects.get('guide')?.geometry,
      f.objects.get('side')?.geometry, f.objects.get('axis')?.geometry] })
    engine.dispatch('back')
    expect(engine.frame().hidden.size).toBe(0)
    expect(engine.frame().visible.some(e => e.id === 'guide')).toBe(true)
  })

  it('изменение входных данных и выданного кадра не портит следующий расчёт', () => {
    const source = fixture()
    const drawing = prepareDrawing(source)
    source.model.parameters.h.value = 100
    drawing.frame(0).objects.clear()
    expect(drawing.frame(1).objects.get('P')?.geometry).toEqual({ x: -9, y: 4 })
  })

  it.each([-1, 4, NaN, 1.5])('отклоняет шаг %s без изменения состояния', select => {
    const engine = createEngine(fixture())
    engine.dispatch('next')
    expect(() => engine.dispatch({ select })).toThrow(RangeError)
    expect(engine.state().step).toBe(1)
  })
})

describe('Проверка всего билета до первого кадра', () => {
  const source = fixture()
  function invalid(operations: Ticket['steps'][number]['operations']) {
    return () => createEngine({ ...source, steps: [...source.steps.slice(0, 2), { id: 'cut', operations }] })
  }
  const output = { id: 'test', name: 'Проверка', view: 'left', role: 'visible' } as const
  const edge = { kind: 'segment', inputs: { start: 'P', end: 'Q' }, output } as const

  it('указывает билет, шаг и номер операции при ссылке в будущее', () => {
    expect(invalid([{ ...edge, inputs: { start: 'future', end: 'Q' } },
      { ...edge, output: { ...output, id: 'future' } }]))
      .toThrow(/Билет № 99, шаг 3, операция 1 .*ещё не построен: future/)
  })
  it('проверяет тип входа', () => {
    expect(invalid([{ ...edge, inputs: { start: 'guide', end: 'P' } }])).toThrow(/ожидался point/)
  })
  it('не смешивает виды', () => {
    expect(invalid([{ ...edge, inputs: { start: 'A', end: 'P' } }])).toThrow(/виде left/)
  })
  it('отклоняет дублирование объекта', () => expect(invalid([edge, edge])).toThrow(/повторный/))
  it('передаёт причину ошибки ядра', () => {
    expect(invalid([{ ...edge, inputs: { start: 'P', end: 'P' } }])).toThrow(/Концы отрезка/)
  })
  it('не подставляет ноль вместо параметра', () => {
    expect(invalid([{ kind: 'point', inputs: { x: 'missing', y: 'h' }, output }])).toThrow(/missing/)
  })
  it('требует построение при снятии с показа', () => {
    expect(invalid([{ kind: 'hide', target: 'guide' }])).toThrow(/нет построений/)
  })
  it('отклоняет снятие отсутствующего объекта', () => {
    expect(invalid([{ kind: 'hide', target: 'missing' }, edge])).toThrow(/снять с показа/)
  })
  it('требует полное пояснение', () => {
    const ticket = fixture()
    ticket.notes.cut.check = ' '
    expect(() => createEngine(ticket)).toThrow(/шаг 3: неполное пояснение/)
  })
  it('отклоняет повторный идентификатор шага', () => {
    const ticket = fixture()
    ticket.steps[2]!.id = 'edges'
    expect(() => createEngine(ticket)).toThrow(/id шага/)
  })
})
