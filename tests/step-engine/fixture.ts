import type { GeometryOperation } from '../../src/geometry'
import type { Ticket } from '../../src/step-engine'

type Output = GeometryOperation['output']
function out(id: string, view: Output['view'], role: Output['role'] = 'reference') {
  return { id, name: id, view, role }
}

// Синтетический фрагмент для тестов движка. Не модель билета № 27.
export function fixture() {
  const note = { goal: 'Проверить связь', action: 'Построить', reason: 'Для следующего шага', check: 'Сверить координаты' }
  const parameter = (value: number) => ({ value, basis: 'Тестовое значение' })
  return {
    id: 99, statement: 'Тест', source: { path: 'fixture', page: 1 },
    model: { units: 'условные', scale: 2, assumptions: ['Тестовые пропорции'],
      parameters: { zero: parameter(0), h: parameter(4), depth: parameter(7), r: parameter(2) } },
    initial: [
      { kind: 'point', inputs: { x: 'zero', y: 'h' }, output: out('A', 'front') },
      { kind: 'point', inputs: { x: 'depth', y: 'h' }, output: out('B', 'front') },
      { kind: 'segment', inputs: { start: 'A', end: 'B' }, output: out('level', 'front', 'hidden') },
      { kind: 'point', inputs: { x: 'h', y: 'depth' }, output: out('O', 'top') },
      { kind: 'circle', inputs: { center: 'O', radius: 'r' }, output: out('bore', 'top', 'visible') },
    ],
    steps: [
      { id: 'transfer', operations: [
        { kind: 'extreme', inputs: { source: 'bore', axis: 'y', direction: 1 }, output: out('T', 'top') },
        { kind: 'leftProfile', inputs: { front: 'A', top: 'T' }, output: out('P', 'left') },
        { kind: 'leftProfile', inputs: { front: 'A', top: 'O' }, output: out('Q', 'left') },
        { kind: 'segment', inputs: { start: 'P', end: 'Q' }, output: out('guide', 'left', 'auxiliary') },
      ] },
      { id: 'edges', operations: [
        { kind: 'point', inputs: { x: 'zero', y: 'zero' }, output: out('R', 'left') },
        { kind: 'segment', inputs: { start: 'Q', end: 'R' }, output: out('side', 'left', 'visible') },
        { kind: 'segment', inputs: { start: 'R', end: 'P' }, output: out('axis', 'left', 'axis') },
      ] },
      { id: 'cut', operations: [
        { kind: 'hide', target: 'guide' },
        { kind: 'section', inputs: { edges: ['guide', 'side', 'axis'] }, output: out('area', 'left', 'material') },
      ] },
    ],
    notes: {
      transfer: { ...note, title: 'Перенос' }, edges: { ...note, title: 'Границы' },
      cut: { ...note, title: 'Область' },
    },
  } satisfies Ticket
}
