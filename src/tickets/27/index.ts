import type { GeometryOperation } from '../../geometry'
import type { Ticket } from '../../step-engine'
import { initial, model } from './base'
import { notes } from './notes'
import { frontSteps } from './front'

type Operation = Ticket['steps'][number]['operations'][number]
type Output = GeometryOperation['output']
const steps: Ticket['steps'][number][] = []
let ops: Operation[] = []
function begin(id: string) {
  ops = []
  steps.push({ id, operations: ops })
}
function output(id: string, name: string, role: Output['role'], view: Output['view'] = 'left') {
  return { id, name, view, role }
}
function depth(source: string, direction: -1 | 1, id: string) {
  ops.push({ kind: 'extreme', inputs: { source, axis: 'y', direction },
    output: output(id, direction === 1 ? 'Задняя точка окружности' : 'Передняя точка окружности', 'reference', 'top') })
}
// Числа в ссылках обозначают имена опор исходной модели. Координаты
// получает только leftProfile по двум ранее построенным проекциям.
const projected = new Set<string>()
function transfer(d: number | string, z: number) {
  const top = typeof d === 'number' ? 't.d' + d : d
  const front = 'f.z' + z
  const id = 'p.' + top + '.' + front
  if (!projected.has(id)) {
    ops.push({ kind: 'leftProfile', inputs: { front, top },
      output: output(id, 'Пересечение линий связи', 'reference') })
    projected.add(id)
  }
  return id
}
function line(id: string, name: string, start: string, end: string, role: Output['role'] = 'visible') {
  ops.push({ kind: 'segment', inputs: { start, end }, output: output(id, name, role) })
  return id
}
function hide(...ids: string[]) {
  for (const target of ids) ops.push({ kind: 'hide', target })
}

begin('levels')
line('center', 'Ось симметрии', transfer(30, -2), transfer(30, 36), 'axis')
for (const z of [0, 12, 34]) {
  line('guide' + z, 'Уровень главного вида', transfer(0, z), transfer(60, z), 'auxiliary')
}

begin('plate')
hide('guide0', 'guide12')
line('bottom', 'Низ плиты', transfer(0, 0), transfer(60, 0))
line('deck', 'Верх плиты', transfer(0, 12), transfer(60, 12))
const sides = [
  { side: 'near', outer: 0, boss: 6, hole: 14, source: 't.hole.LF', tip: 10, rib: 't.hex20', bore: 20, sign: -1 },
  { side: 'far', outer: 60, boss: 54, hole: 46, source: 't.hole.LB', tip: 50, rib: 't.hex40', bore: 40, sign: 1 },
] as const
for (const s of sides) {
  line(s.side + '.end', 'Торец плиты', transfer(s.outer, 0), transfer(s.outer, 12))
}

begin('boss')
hide('guide34')
for (const s of sides) {
  line(s.side + '.wall', 'Стенка выступа', transfer(s.boss, 12), transfer(s.boss, 34))
}
line('cap', 'Верх выступа', transfer(6, 34), transfer(54, 34))

begin('holes')
const holeLines: string[] = []
for (const s of sides) {
  holeLines.push(line(s.side + '.axis', 'Ось пары отверстий', transfer(s.hole, -2), transfer(s.hole, 14), 'axis'))
  for (const sign of [-1, 1] as const) {
    const id = s.side + '.hole' + sign
    depth(s.source, sign, id + '.top')
    holeLines.push(line(id, 'Стенка угловых отверстий', transfer(id + '.top', 0), transfer(id + '.top', 12), 'hidden'))
  }
}

begin('hex')
line('guide7', 'Уровень уступа', transfer(0, 7), transfer(60, 7), 'auxiliary')
const concealed: string[] = []
for (const s of sides) {
  concealed.push(line(s.side + '.outerHidden', 'Край полости', transfer(s.tip, 34), transfer(s.tip, 7), 'hidden'))
  concealed.push(line(s.side + '.ribHidden', 'Проекция рёбер граней', transfer(s.rib, 34), transfer(s.rib, 7), 'hidden'))
}

begin('profile')
hide('guide7')
concealed.push(line('ledgeHidden', 'Уступ', transfer(10, 7), transfer(50, 7), 'hidden'))
for (const s of sides) {
  depth('t.bore', s.sign, 't.d' + s.bore)
  concealed.push(line(s.side + '.boreHidden', 'Стенка прохода', transfer(s.bore, 7), transfer(s.bore, 0), 'hidden'))
}

begin('cut')
hide(...holeLines, ...concealed, 'bottom', 'deck', 'cap')
const boundaries = sides.map(s => {
  const a = s.side + '.'
  return [
    line(a + 'base', 'Низ до прохода', transfer(s.bore, 0), transfer(s.outer, 0)),
    a + 'end',
    line(a + 'shoulder', 'Плечико плиты', transfer(s.outer, 12), transfer(s.boss, 12)),
    a + 'wall',
    line(a + 'rim', 'Верх стенки', transfer(s.boss, 34), transfer(s.tip, 34)),
    line(a + 'inner', 'Граница среза', transfer(s.tip, 34), transfer(s.tip, 7)),
    line(a + 'ledge', 'Площадка уступа', transfer(s.tip, 7), transfer(s.bore, 7)),
    line(a + 'bore', 'Стенка прохода', transfer(s.bore, 7), transfer(s.bore, 0)),
  ]
})

begin('behind')
for (const s of sides) {
  const rear = s.side === 'near' ? 't.R.near' : 't.R.far'
  line(s.side + '.rib', 'Ребро за плоскостью', transfer(rear, 34), transfer(rear, 7))
}
line('rearCap', 'Дальняя кромка входа', transfer(10, 34), transfer(50, 34))
line('rearLedge', 'Дальняя полуокружность прохода', transfer(20, 7), transfer(40, 7))
line('rearExit', 'Дальняя кромка выхода прохода', transfer(20, 0), transfer(40, 0))

begin('hatch')
for (const [i, edges] of boundaries.entries()) {
  ops.push({ kind: 'section', inputs: { edges },
    output: output('material' + i, 'Рассечённый материал', 'material') })
}

export const ticket27: Ticket = {
  id: 27, source: { path: 'source/pk2_inzha_bmstu.pdf', page: 27 },
  statement: 'Построить вид слева заданной фигуры и выполнить необходимые разрезы, при этом фигуру увеличить в два раза.',
  model, initial, steps: [...steps, ...frontSteps], notes,
}
