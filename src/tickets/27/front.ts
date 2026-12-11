import type { Ticket } from '../../step-engine'

type Operation = Ticket['steps'][number]['operations'][number]
const marks: Operation[] = []
const cut: Operation[] = []
const hatch: Operation[] = []

function mark(id: string, x: string, y: string, u: string, v: string) {
  const start = id + '.start', end = id + '.end'
  for (const [key, a, b] of [[start, x, y], [end, u, v]] as const) {
    marks.push({ kind: 'point', inputs: { x: a, y: b },
      output: { id: key, name: 'Точка обозначения А–А', role: 'reference', view: 'top' } })
  }
  marks.push({ kind: 'segment', inputs: { start, end },
    output: { id, name: 'Обозначение А–А', role: 'visible', view: 'top' } })
}

function edge(id: string, start: string, end: string, name: string) {
  cut.push({ kind: 'segment', inputs: { start, end }, output: { id, name, role: 'visible', view: 'front' } })
  return id
}
function area(id: string, edges: string[]) {
  hatch.push({ kind: 'section', inputs: { edges },
    output: { id, name: 'Материал в разрезе А–А', role: 'material', view: 'front' } })
}
function hide(...ids: string[]) {
  for (const target of ids) cut.push({ kind: 'hide', target })
}

hide('f.bottom', 'f.deck', 'f.ledge', 'f.axis')
for (const side of ['L', 'R'] as const) {
  const m = 'mark.' + side + '.'
  mark(m + 'limit', m + 'outer', 'rowF', m + 'inner', 'rowF')
  mark(m + 'direction', m + 'arrow', 'arrowStart', m + 'arrow', 'rowF')
  mark(m + 'lower', m + 'towardHole', 'rowF', m + 'jog', 'rowF')
  mark(m + 'rise', m + 'jog', 'rowF', m + 'jog', 'jogLow')
  mark(m + 'upper', m + 'jog', 'jogHigh', m + 'jog', 'middle')
  mark(m + 'turn', m + 'jog', 'middle', m + 'towardCenter', 'middle')

  const left = side === 'L'
  const f = 'f.' + side
  const a = 'aa.' + side
  const outer = f + '.wall' + (left ? -1 : 1)
  const inner = f + '.wall' + (left ? 1 : -1)
  const deck = left ? 'f.z12' : f + '.deck'
  const ledge = left ? 'f.z7' : f + '.ledge'
  hide(outer, inner, f + '.hex', f + '.bore')
  // Между отверстиями и наружными торцами остаются две узкие полосы.
  area(a + '.strip', [
    f + '.end',
    edge(a + '.endTop', deck, outer + '.top', 'Торцевая площадка'),
    edge(a + '.outer', outer + '.top', outer + '.bottom', 'Наружная стенка отверстия'),
    edge(a + '.endBottom', outer + '.bottom', left ? 'f.z0' : f + '.base', 'Низ у торца'),
  ])
  area(a + '.body', [
    edge(a + '.inner', inner + '.bottom', inner + '.top', 'Внутренняя стенка отверстия'),
    edge(a + '.deck', inner + '.top', f + '.foot', 'Плечико плиты'),
    f + '.boss',
    edge(a + '.rim', left ? 'f.z34' : f + '.cap', f + '.hexTop', 'Верх стенки'),
    edge(a + '.hex', f + '.hexTop', ledge, 'Сечение боковой грани шестигранника'),
    edge(a + '.ledge', ledge, f + '.neck', 'Уступ'),
    edge(a + '.bore', f + '.neck', f + '.exit', 'Стенка прохода'),
    edge(a + '.bottom', f + '.exit', inner + '.bottom', 'Низ между отверстиями'),
  ])
  edge(a + '.rear', outer + '.top', inner + '.top', 'Дальняя кромка отверстия')
  edge(a + '.exit', outer + '.bottom', inner + '.bottom', 'Дальняя кромка выхода отверстия')
}
hide('f.cap')
edge('aa.cap', 'f.L.hexTop', 'f.R.hexTop', 'Дальняя кромка углубления')
edge('aa.rear', 'f.L.neck', 'f.R.neck', 'Дальняя кромка прохода')
edge('aa.exit', 'f.L.exit', 'f.R.exit', 'Дальняя кромка выхода прохода')
for (const [id, y] of [['top', 'height'], ['step', 'shoulder']] as const) {
  cut.push({ kind: 'point', inputs: { x: 'zero', y },
    output: { id: 'aa.' + id, name: 'Конец заднего ребра', role: 'reference', view: 'front' } })
}
edge('aa.rib', 'aa.top', 'aa.step', 'Заднее ребро шестигранника')
cut.push({ kind: 'segment', inputs: { start: 'f.z-2', end: 'aa.step' },
  output: { id: 'aa.axis', name: 'Ось прохода', role: 'axis', view: 'front' } })

export const frontSteps: Ticket['steps'] = [
  { id: 'trace', operations: marks },
  { id: 'frontCut', operations: cut },
  { id: 'frontHatch', operations: hatch },
]
