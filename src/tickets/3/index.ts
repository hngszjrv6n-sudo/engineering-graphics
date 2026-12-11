import { construction, type XY } from '../construction'

const c = construction()
const { line, chain, circle, arc, step, hide, region } = c
const F = 'front', T = 'top', L = 'left'

const plateRadius = 36, pitchRadius = 27, boltRadius = 4.2
const plateDepth = plateRadius * Math.sqrt(3) / 2
const boltDepth = pitchRadius * Math.sqrt(3) / 2
const plateHeight = 12.5, shoulderHeight = 28.5, capHeight = 50
const coneFoot = 21, coneCap = 15, roundBore = 12, halfSlot = 6
const chordDepth = Math.sqrt(roundBore ** 2 - halfSlot ** 2)
const signs = [-1, 1] as const
const hexagon = (r: number, d: number): XY[] => [
  [r, 0], [r / 2, d], [-r / 2, d], [-r, 0], [-r / 2, -d], [r / 2, -d],
]

const plate = hexagon(plateRadius, plateDepth)
chain(T, 'flange', [...plate, [plateRadius, 0]], 'Сторона шестиугольной плиты')
for (const [i, center] of hexagon(pitchRadius, boltDepth).entries()) {
  const [x, y] = center
  const ux = x / pitchRadius, uy = y / pitchRadius
  const arm = boltRadius + 1
  circle('bolt.' + i, center, boltRadius, 'Отверстие плиты')
  line(T, 'bolt.radial.' + i, [x - ux * arm, y - uy * arm], [x + ux * arm, y + uy * arm], 'Ось отверстия', 'axis')
  line(T, 'bolt.tangent.' + i, [x + uy * arm, y - ux * arm], [x - uy * arm, y + ux * arm], 'Ось отверстия', 'axis')
}
circle('cone.foot', [0, 0], coneFoot, 'Основание усечённого конуса')
circle('cone.cap', [0, 0], coneCap, 'Верхняя кромка конуса')

// Две дуги принадлежат и верхнему устью, и нижнему проходу.
const tr: XY = [halfSlot, chordDepth], tl: XY = [-halfSlot, chordDepth]
const bl: XY = [-halfSlot, -chordDepth], br: XY = [halfSlot, -chordDepth]
arc('opening.far', [0, 0], tr, tl, true, 'Дальняя дуга нижнего прохода')
arc('opening.left', [0, 0], tl, bl, true, 'Дуга круглого верхнего устья')
arc('opening.near', [0, 0], bl, br, true, 'Ближняя дуга нижнего прохода')
arc('opening.right', [0, 0], br, tr, true, 'Дуга круглого верхнего устья')
line(T, 'opening.chordL', tl, bl, 'Левая прямая стенка нижнего прохода')
line(T, 'opening.chordR', br, tr, 'Правая прямая стенка нижнего прохода')
for (const side of signs) c.point(T, [0, side * roundBore], 'Крайняя глубина круглого устья')
line(T, 'top.axisX', [-plateRadius - 2, 0], [plateRadius + 2, 0], 'Ось плиты', 'axis')
line(T, 'top.axisY', [0, -plateDepth - 2], [0, plateDepth + 2], 'Ось плиты', 'axis')

const original: string[] = [], profile: string[] = []
type LineRole = 'visible' | 'hidden' | 'axis' | 'auxiliary'
function front(id: string, a: XY, b: XY, name: string, role: LineRole = 'visible') {
  original.push(line(F, 'original.' + id, a, b, name, role))
}
function left(id: string, a: XY, b: XY, name: string, role: LineRole = 'visible') {
  profile.push(line(L, 'profile.' + id, a, b, name, role))
}
front('bottom', [-plateRadius, 0], [plateRadius, 0], 'Низ плиты')
front('deck', [-plateRadius, plateHeight], [plateRadius, plateHeight], 'Верх плиты')
front('cap', [-coneCap, capHeight], [coneCap, capHeight], 'Верх конуса')
front('axis', [0, -2], [0, capHeight + 2], 'Ось конуса и прохода', 'axis')
for (const side of signs) {
  front('plate.' + side, [side * plateRadius, 0], [side * plateRadius, plateHeight], 'Край плиты')
  front('arris.' + side, [side * plateRadius / 2, 0], [side * plateRadius / 2, plateHeight], 'Ребро ближней грани плиты')
  front('cone.' + side, [side * coneFoot, plateHeight], [side * coneCap, capHeight], 'Очерк усечённого конуса')
  front('upper.' + side, [side * roundBore, shoulderHeight], [side * roundBore, capHeight], 'Верхняя круглая часть прохода', 'hidden')
  front('shoulder.' + side, [side * halfSlot, shoulderHeight], [side * roundBore, shoulderHeight], 'Уступ между частями прохода', 'hidden')
  front('lower.' + side, [side * halfSlot, 0], [side * halfSlot, shoulderHeight], 'Прямая стенка нижнего прохода', 'hidden')
  for (const x of [side * pitchRadius, side * pitchRadius / 2]) {
    front('boltAxis.' + x, [x, -2], [x, plateHeight + 2], 'Ось отверстия в плите', 'axis')
    for (const d of signs) {
      front('bolt.' + x + '.' + d, [x + d * boltRadius, 0], [x + d * boltRadius, plateHeight], 'Стенка отверстия в плите', 'hidden')
    }
  }
}

step('plate', 'Перенос глубины плиты',
  'Построить прямоугольный очерк шестиугольной плиты на виде слева.',
  'Возьмите с плана расстояние между двумя горизонтальными гранями шестиугольника. Перенесите его на профиль. Толщину возьмите с главного вида. Проведите ребро от ближней для вида слева вершины шестиугольника.',
  'Левый угол шестиугольника находится на оси плана. Его ребро делит профиль плиты пополам.',
  'Верх и низ профиля совпадают по высоте с соответствующими линиями главного вида.')
left('bottom', [-plateDepth, 0], [plateDepth, 0], 'Низ плиты')
left('deck', [-plateDepth, plateHeight], [plateDepth, plateHeight], 'Верх плиты')
for (const side of signs) {
  left('edge.' + side, [side * plateDepth, 0], [side * plateDepth, plateHeight], 'Край плиты')
}
left('arris', [0, 0], [0, plateHeight], 'Ребро от левой вершины шестиугольника')
left('deckGuide', [-plateDepth - 2, plateHeight], [plateDepth + 2, plateHeight], 'Линия связи по верху плиты', 'auxiliary')

step('cone', 'Очерк конуса на виде слева',
  'Построить кромку верхнего основания и две образующие над плитой.',
  'С плана перенесите крайние глубины двух наружных концентрических окружностей. Отметьте нижнюю пару точек на верхе плиты, верхнюю пару на высоте верхнего основания конуса. Соедините точки попарно.',
  'Окружности ограничивают основания усечённого конуса. Наклон образующих одинаков на двух вертикальных проекциях.',
  'Верхняя кромка короче нижнего основания. Оба боковых ската симметричны.')
left('cap', [-coneCap, capHeight], [coneCap, capHeight], 'Верхняя кромка конуса')
for (const side of signs) {
  left('cone.' + side, [side * coneFoot, plateHeight], [side * coneCap, capHeight], 'Очерк конуса')
}
left('axis', [0, plateHeight], [0, capHeight + 2], 'Ось конуса', 'axis')

step('hidden', 'Канал и отверстия на виде слева',
  'Проверить глубины обеих частей сквозного прохода и отверстий плиты.',
  'Перенесите крайние глубины круглого устья и глубины концов хорд. По первым проведите штриховые стенки прохода, по вторым проведите рёбра нижней части и соедините их на высоте уступа. Перенесите границы трёх рядов крепёжных отверстий.',
  'У верхней окружности и дуг нижнего прохода общие крайние точки по глубине. Концы хорд дают рёбра между прямыми стенками и дугами.',
  'Крайние штрихи канала проходят через всю высоту. Внутренние штрихи заканчиваются на высоте уступа. Шесть отверстий дают три пары совпадающих проекций.')
for (const side of signs) {
  left('bore.' + side, [side * roundBore, 0], [side * roundBore, capHeight], 'Совпавшие границы прохода', 'hidden')
  left('corner.' + side, [side * chordDepth, 0], [side * chordDepth, shoulderHeight], 'Ребро нижнего прохода', 'hidden')
}
left('shoulder', [-chordDepth, shoulderHeight], [chordDepth, shoulderHeight], 'Уступ за нижним проходом', 'hidden')
for (const depth of [-boltDepth, 0, boltDepth]) {
  for (const d of signs) {
    const x = -(depth + d * boltRadius)
    left('bolt.' + depth + '.' + d, [x, 0], [x, plateHeight], 'Стенка отверстия плиты', 'hidden')
  }
}

const boltStart = pitchRadius - boltRadius
const boltEnd = pitchRadius + boltRadius
const frontInterior: XY[] = [
  [halfSlot, 0], [boltStart, 0], [boltStart, plateHeight], [coneFoot, plateHeight],
  [coneCap, capHeight], [roundBore, capHeight], [roundBore, shoulderHeight], [halfSlot, shoulderHeight],
]
const frontRim: XY[] = [
  [boltEnd, 0], [plateRadius, 0], [plateRadius, plateHeight], [boltEnd, plateHeight],
]

// Локальная граница слева дважды пересекает прямую стенку прохода.
type Cubic = readonly [XY, XY, XY, XY]
const patchTop: XY = [-halfSlot, 26], patchBottom: XY = [-halfSlot, 7]
const patchDeck: XY = [-7.55, plateHeight]
const bendAboveDeck: Cubic = [patchTop, [-9.5, 17], [-8.75, 16.3], patchDeck]
const bendBelowDeck: Cubic = [patchDeck, [-6.95, 10.6], [-6.3, 8.2], patchBottom]
function sampleBend([a, b, d, e]: Cubic): XY[] {
  // Движок штрихует многоугольники. Берём регулярные отсчёты того же сплайна.
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12, s = 1 - t
    const coordinate = (axis: 0 | 1) =>
      s ** 3 * a[axis] + 3 * s ** 2 * t * b[axis] + 3 * s * t ** 2 * d[axis] + t ** 3 * e[axis]
    return [coordinate(0), coordinate(1)]
  })
}

step('frontCut', 'Фронтальный разрез через ось',
  'Раскрыть ступень центрального прохода и правое отверстие плиты.',
  'Проведите секущую плоскость по горизонтальной оси плана. Справа перенесите уступ прохода и стенки крепёжного отверстия. Слева продлите разрез за ось волнистой линией и покажите открытый ею участок плоской стенки.',
  'Плоскость пересекает центральный проход и два крайних отверстия по их осям. Волнистая линия сохраняет часть наружного вида слева и пересекает стенку прохода дважды.',
  'Правая полость выше уступа шире, чем ниже. Слева виден узкий участок материала между волнистой линией и стенкой прохода.')
hide(...original)
function cutFront(id: string, a: XY, b: XY, name: string) {
  line(F, 'frontCut.' + id, a, b, name)
}
line(F, 'frontCut.axis', [0, -2], [0, capHeight + 2], 'Ось совмещённого изображения', 'axis')
line(F, 'frontCut.boltAxis', [pitchRadius, -2], [pitchRadius, plateHeight + 2], 'Ось правого отверстия', 'axis')
cutFront('bottom', [-plateRadius, 0], [plateRadius, 0], 'Нижняя кромка с задним краем отверстия')
cutFront('outerLeft', [-plateRadius, 0], [-plateRadius, plateHeight], 'Край плиты')
cutFront('outerRight', [plateRadius, 0], [plateRadius, plateHeight], 'Край плиты')
cutFront('deckLeft', [-plateRadius, plateHeight], patchDeck, 'Ближняя верхняя кромка плиты до местного разреза')
cutFront('deckRight', [coneFoot, plateHeight], [plateRadius, plateHeight], 'Верх плиты в разрезе')
cutFront('arris', [-plateRadius / 2, 0], [-plateRadius / 2, plateHeight], 'Ребро ближней грани')
cutFront('coneLeft', [-coneFoot, plateHeight], [-coneCap, capHeight], 'Наружный скат конуса')
cutFront('coneRight', [coneFoot, plateHeight], [coneCap, capHeight], 'Рассечённая образующая конуса')
cutFront('cap', [-coneCap, capHeight], [coneCap, capHeight], 'Верхняя кромка с задней дугой устья')
chain(F, 'frontCut.ledges', [[roundBore, capHeight], [roundBore, shoulderHeight], [halfSlot, shoulderHeight], [halfSlot, 0]], 'Стенки прохода и уступ')
cutFront('boltNear', [boltStart, 0], [boltStart, plateHeight], 'Левая стенка отверстия')
cutFront('boltFar', [boltEnd, 0], [boltEnd, plateHeight], 'Правая стенка отверстия')
cutFront('exposedWall', patchTop, patchBottom, 'Раскрытый участок левой стенки прохода')
c.wave('frontCut.breakTop', [-5, capHeight], [-4.6, 39], [-4.4, 33], patchTop, F)
c.wave('frontCut.breakAboveDeck', ...bendAboveDeck, F)
c.wave('frontCut.breakBelowDeck', ...bendBelowDeck, F)
line(F, 'frontCut.breakBottom', patchBottom, [-halfSlot, 0], 'Продолжение границы разреза', 'break')

step('profileCut', 'Местный разрез на виде слева',
  'Показать глубину канала и видимое ребро между дугой и прямой стенкой.',
  'Рассеките деталь профильной плоскостью через ось. На вскрытой части проведите общую крайнюю стенку прохода. По перенесённой глубине концов хорд добавьте заднее ребро нижнего прохода и линию уступа до границы местного разреза.',
  'В осевой профильной плоскости край канала сверху и снизу лежит на одной глубине. За ней видна прямая стенка нижнего прохода. Плоскость проходит между отверстиями плиты.',
  'Ребро за плоскостью и край канала идут рядом. Уступ упирается в заднее ребро. На профиле нет рассечённых отверстий плиты.')
hide(...profile)
function cutProfile(id: string, a: XY, b: XY, name: string) {
  line(L, 'profileCut.' + id, a, b, name)
}
line(L, 'profileCut.axis', [0, -2], [0, capHeight + 2], 'Ось прохода', 'axis')
cutProfile('bottom', [-plateDepth, 0], [plateDepth, 0], 'Нижняя кромка плиты и выхода канала')
cutProfile('outerLeft', [-plateDepth, 0], [-plateDepth, plateHeight], 'Наружный край плиты')
cutProfile('outerRight', [plateDepth, 0], [plateDepth, plateHeight], 'Рассечённый край плиты')
cutProfile('deckLeft', [-plateDepth, plateHeight], [-3.5, plateHeight], 'Верх плиты до местного разреза')
cutProfile('deckRight', [coneFoot, plateHeight], [plateDepth, plateHeight], 'Верх плиты в разрезе')
cutProfile('coneLeft', [-coneFoot, plateHeight], [-coneCap, capHeight], 'Наружный скат конуса')
cutProfile('coneRight', [coneFoot, plateHeight], [coneCap, capHeight], 'Рассечённая образующая конуса')
cutProfile('cap', [-coneCap, capHeight], [coneCap, capHeight], 'Верхняя кромка конуса и задняя дуга устья')
cutProfile('bore', [roundBore, 0], [roundBore, capHeight], 'Общая граница обеих частей канала')
cutProfile('rearEdge', [chordDepth, 0], [chordDepth, shoulderHeight], 'Заднее ребро нижнего прохода')
cutProfile('shoulder', [-7, shoulderHeight], [chordDepth, shoulderHeight], 'Видимый уступ за секущей плоскостью')
c.wave('profileCut.breakTop', [-5, capHeight], [-3, capHeight - 7], [-6, shoulderHeight + 6], [-7, shoulderHeight])
c.wave('profileCut.breakMiddle', [-7, shoulderHeight], [-8, shoulderHeight - 6], [-5, plateHeight + 6], [-3.5, plateHeight])
c.wave('profileCut.breakBottom', [-3.5, plateHeight], [-2, plateHeight - 5], [-5, 4], [0, 0])

step('hatch', 'Штриховка материала в двух разрезах',
  'Завершить чертёж по контурам фронтального и профильного разрезов.',
  'Заштрихуйте на главном виде две области справа и узкий участок слева от прохода. На виде слева заштрихуйте область справа от канала. Стенку за профильной плоскостью оставьте светлой.',
  'Штриховка отмечает материал непосредственно в секущих плоскостях. Отверстие в плите делит фронтальную область надвое.',
  'На главном виде справа от прохода видны два раздельных участка штриховки. На виде слева штриховка начинается за прямой стенкой рассечённого канала.')
region(F, 'frontMaterial', frontInterior, 'Материал между проходом и крепёжным отверстием')
region(F, 'flangeMaterial', frontRim, 'Материал плиты за крепёжным отверстием')
region(F, 'frontLocalMaterial', [
  ...sampleBend(bendAboveDeck), ...sampleBend(bendBelowDeck).slice(1),
], 'Материал между левой стенкой прохода и границей разреза')
region(L, 'profileMaterial', [
  [roundBore, 0], [plateDepth, 0], [plateDepth, plateHeight],
  [coneFoot, plateHeight], [coneCap, capHeight], [roundBore, capHeight],
], 'Материал за стенкой канала в профильной плоскости')

export const ticket3 = c.finish(3, [
  'Условные пропорции восстановлены по двум проекциям. Числовых размеров в задании нет.',
  'Плита принята правильным шестиугольником, выступ соосным усечённым конусом. Шесть одинаковых отверстий считаются сквозными, их центры равномерно распределены вокруг оси.',
  'Верхняя круглая выточка переходит в сквозной проход с двумя плоскими параллельными стенками и двумя дугами верхней окружности. Штриховой уступ на главном виде принят за границу этих частей.',
])
