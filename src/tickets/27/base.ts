import type { GeometryOperation } from '../../geometry'
import type { Ticket } from '../../step-engine'

// Локальные координаты. На плане передняя кромка имеет глубину 0.
// Все числа — выбранные учебные пропорции, а не промеры фотографии.
const halfWidth = 60
const depth = 60
const mid = depth / 2
const thickness = 12
const height = 34
const shoulder = 7
const bossHalf = 24
const hexRadius = 20
const apothem = hexRadius * Math.sqrt(3) / 2
const boreRadius = 10
const holeRadius = 7
const column = 48
const row = 14
const extension = 2

const parameters: Record<string, { value: number; basis: string }> = {}
function param(id: string, value: number, basis: string) {
  parameters[id] = { value, basis }
  return id
}
const zero = param('zero', 0, 'Начало отсчёта по соответствующей оси')
const deck = param('thickness', thickness, 'Условная толщина основания')
const cap = param('height', height, 'Условная высота до плоской вершины выступа')
const ledge = param('shoulder', shoulder, 'Уступ расположен между нижней и верхней поверхностями плиты')
const rear = param('depth', depth, 'Условная глубина прямоугольной плиты')
const center = param('middle', mid, 'Середина глубины плиты')
const below = param('below', -extension, 'Выход оси за нижнюю или переднюю кромку')
const aboveDeck = param('aboveDeck', thickness + extension, 'Выход оси отверстия над плитой')
const aboveCap = param('aboveCap', height + extension, 'Выход оси над выступом')
const beyond = param('beyond', depth + extension, 'Выход оси за заднюю кромку')
const bore = param('boreRadius', boreRadius, 'Условный радиус круглого прохода внутри шестигранника')
const hole = param('holeRadius', holeRadius, 'Общий условный радиус четырёх угловых отверстий')
const jog = 34
for (const [side, sign] of [['L', -1], ['R', 1]] as const) {
  for (const [key, distance] of Object.entries({
    outer: halfWidth + 10, inner: halfWidth + 3, arrow: halfWidth + 8,
    jog, towardHole: jog + 4, towardCenter: jog - 4,
  })) param('mark.' + side + '.' + key, sign * distance, 'Положение штриха А–А на плане')
}
param('arrowStart', row - 9, 'Начало стрелки перед линией разреза')
param('jogLow', row + 4, 'Конец нижнего штриха перехода')
param('jogHigh', mid - 4, 'Начало верхнего штриха перехода')

export const model: Ticket['model'] = {
  units: 'условные единицы',
  scale: 2,
  assumptions: [
    'Учебная реконструкция в условных единицах. Пропорции приняты для построения. Увеличение вдвое относится к этой схеме.',
    'Плита 120 × 60 толщиной 12. Выступ по центру принят квадратным в плане, со стороной 48. Общая высота 34.',
    'Принято правильное шестигранное углубление с радиусом описанной окружности 20. На высоте 7 от низа оно переходит в сквозной круглый проход радиуса 10.',
    'Из-за выбранных радиусов боковые вершины шестигранника и крайние точки прохода имеют одинаковые глубины 20 и 40. Такое совпадение принято для схемы и не следует из размеров оригинала.',
    'Четыре отверстия считаем сквозными, радиус каждого 7. Центры отстоят от ближайших торцов на 12 и от передней или задней кромки на 14.',
    'Для А–А выбраны передний ряд отверстий и середина детали. Переходы на расстоянии 34 от оси проходят в сплошной части плиты. Образцы — № 1 и 25 из сборника «Решает». Отдельного листа № 27 в нём нет.',
  ],
  parameters,
}

type Role = GeometryOperation['output']['role']
const operations: GeometryOperation[] = []
function output(id: string, name: string, role: Role): GeometryOperation['output'] {
  return { id, name, role, view: id.startsWith('f.') ? 'front' : 'top' }
}
function pt(id: string, x: string, y: string, name: string) {
  operations.push({ kind: 'point', inputs: { x, y }, output: output(id, name, 'reference') })
  return id
}
function line(id: string, start: string, end: string, name: string, role: Role = 'visible') {
  operations.push({ kind: 'segment', inputs: { start, end }, output: output(id, name, role) })
}
function ring(id: string, at: string, radius: string, name: string) {
  operations.push({ kind: 'circle', inputs: { center: at, radius }, output: output(id, name, 'visible') })
}

// Две симметричные стороны детали используют одни и те же абсциссы на обоих видах.
for (const [side, sign] of [['L', -1], ['R', 1]] as const) {
  const left = sign === -1
  const edge = param('edge' + side, sign * halfWidth, 'Торец плиты относительно оси симметрии')
  const boss = param('boss' + side, sign * bossHalf, 'Боковая грань квадратного выступа')
  const flat = param('flat' + side, sign * apothem, 'Апофема правильного шестигранника с учётом стороны')
  const boreWall = param('bore' + side, sign * boreRadius, 'Край прохода по ширине')
  const x = param('column' + side, sign * column, 'Ось пары угловых отверстий по ширине')
  const f = 'f.' + side
  const t = 't.' + side
  line(f + '.end', pt(left ? 'f.z0' : f + '.base', edge, zero, 'Низ плиты'),
    pt(left ? 'f.z12' : f + '.deck', edge, deck, 'Верх плиты'), 'Торец плиты')
  line(f + '.boss', pt(f + '.foot', boss, deck, 'Основание выступа'),
    pt(left ? 'f.z34' : f + '.cap', boss, cap, 'Верх выступа'), 'Боковая грань выступа')
  line(f + '.hex', pt(f + '.hexTop', flat, cap, 'Верх шестигранного углубления'),
    pt(left ? 'f.z7' : f + '.ledge', flat, ledge, 'Уровень уступа'), 'Стенка углубления', 'hidden')
  line(f + '.bore', pt(f + '.neck', boreWall, ledge, 'Начало круглого прохода'),
    pt(f + '.exit', boreWall, zero, 'Выход прохода'), 'Стенка круглого прохода', 'hidden')
  line(f + '.axis', pt(f + '.low', x, below, 'Начало оси отверстий'),
    pt(left ? 'f.z14' : f + '.high', x, aboveDeck, 'Конец оси отверстий'), 'Ось пары отверстий', 'axis')
  for (const dir of [-1, 1]) {
    const wall = param('wall' + side + dir, sign * column + dir * holeRadius, 'Край углового отверстия по ширине')
    const id = f + '.wall' + dir
    line(id, pt(id + '.bottom', wall, zero, 'Низ отверстия'),
      pt(id + '.top', wall, deck, 'Верх отверстия'), 'Стенка пары совпавших отверстий', 'hidden')
  }

  line(t + '.end', pt(left ? 't.d0' : t + '.front', edge, zero, 'Передняя кромка плиты'),
    pt(left ? 't.d60' : t + '.back', edge, rear, 'Задняя кромка плиты'), 'Торец плиты')
  const near = param('bossFront', mid - bossHalf, 'Передняя грань выступа относительно середины плиты')
  const far = param('bossBack', mid + bossHalf, 'Задняя грань выступа относительно середины плиты')
  line(t + '.boss', pt(left ? 't.d6' : t + '.frontBoss', boss, near, 'Передняя грань выступа'),
    pt(left ? 't.d54' : t + '.backBoss', boss, far, 'Задняя грань выступа'), 'Боковая грань выступа')
  const hexNear = param('hexNear', mid - hexRadius / 2, 'Глубина передних боковых вершин шестигранника')
  const hexFar = param('hexFar', mid + hexRadius / 2, 'Глубина задних боковых вершин шестигранника')
  line(t + '.flat', pt(left ? 't.hex20' : t + '.near', flat, hexNear, 'Передняя боковая вершина'),
    pt(left ? 't.hex40' : t + '.far', flat, hexFar, 'Задняя боковая вершина'), 'Боковая сторона шестигранника')
  for (const [rowId, d] of [['F', row], ['B', depth - row]] as const) {
    const id = 't.hole.' + side + rowId
    const y = param('row' + rowId, d, 'Ось ряда отверстий относительно передней кромки')
    const at = pt(left ? 't.d' + d : id + '.center', x, y, 'Центр углового отверстия')
    ring(id, at, hole, 'Угловое отверстие')
    for (const axis of ['x', 'y'] as const) {
      const ends = (dir: number) => {
        const reach = dir * (holeRadius + extension)
        const key = id + '.' + axis + dir
        const value = param(key, (axis === 'x' ? sign * column : d) + reach, 'Выход оси за контур отверстия')
        return pt(key, axis === 'x' ? value : x, axis === 'y' ? value : y, 'Конец оси отверстия')
      }
      line(id + '.' + axis, ends(-1), ends(1), 'Ось углового отверстия', 'axis')
    }
  }
}
line('f.bottom', 'f.z0', 'f.R.base', 'Нижняя поверхность основания')
line('f.deck', 'f.z12', 'f.R.deck', 'Верхняя кромка плиты')
line('f.cap', 'f.z34', 'f.R.cap', 'Верхняя кромка выступа')
line('f.ledge', 'f.z7', 'f.R.ledge', 'Дно шестигранного углубления', 'hidden')
line('f.axis', pt('f.z-2', zero, below, 'Начало оси'), pt('f.z36', zero, aboveCap, 'Конец оси'),
  'Ось центрального отверстия', 'axis')

line('t.front', 't.d0', 't.R.front', 'Передняя кромка основания')
line('t.back', 't.d60', 't.R.back', 'Задняя кромка основания')
line('t.frontBoss', 't.d6', 't.R.frontBoss', 'Передняя грань выступа')
line('t.backBoss', 't.d54', 't.R.backBoss', 'Задняя грань выступа')
pt('t.d10', zero, param('hexFront', mid - hexRadius, 'Ближняя вершина на оси'), 'Передняя вершина шестигранника')
pt('t.d50', zero, param('hexBack', mid + hexRadius, 'Дальняя вершина на оси'), 'Задняя вершина шестигранника')
line('t.hexLF', 't.hex20', 't.d10', 'Сторона шестигранника')
line('t.hexRF', 't.R.near', 't.d10', 'Сторона шестигранника')
line('t.hexLB', 't.hex40', 't.d50', 'Сторона шестигранника')
line('t.hexRB', 't.R.far', 't.d50', 'Сторона шестигранника')
ring('t.bore', pt('t.d30', zero, center, 'Центр прохода'), bore, 'Круглый проход')
line('t.axisY', pt('t.d-2', zero, below, 'Начало оси'), pt('t.d62', zero, beyond, 'Конец оси'),
  'Продольная ось плана', 'axis')
line('t.axisX',
  pt('t.axisL', param('axisL', -halfWidth - extension, 'Выход оси за левый торец'), center, 'Левый конец оси'),
  pt('t.axisR', param('axisR', halfWidth + extension, 'Выход оси за правый торец'), center, 'Правый конец оси'),
  'Поперечная ось плана', 'axis')

export const initial: Ticket['initial'] = operations
