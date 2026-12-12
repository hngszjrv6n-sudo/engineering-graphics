import { construction, type View, type XY } from '../construction'

const c = construction()
const { line, chain, region, step, hide } = c
const radius = 40, plate = 16, height = 49
const apex = -23, wall = 12, halfDepth = 20, rib = 37
const slot = 6.5, slotCenter = 30, row = 21, drill = 4.5
const halfHex = 5 * Math.sqrt(3), hexDepth = 10
const mouth = Math.sqrt(radius ** 2 - slot ** 2)
const root = slotCenter - slot
const band = halfDepth * -apex / (wall - apex)
const chord = Math.sqrt(radius ** 2 - row ** 2)
const nearHole = row - drill, farHole = row + drill
const frontOriginal: string[] = [], leftOriginal: string[] = []
function tracked(ids: string[], view: View, id: string, a: XY, b: XY, name: string, role: Parameters<typeof line>[5] = 'visible') {
  ids.push(line(view, id, a, b, name, role))
}

c.arc('disc.left', [0, 0], [-slot, mouth], [-slot, -mouth], true, 'Левая дуга диска')
c.arc('disc.right', [0, 0], [slot, -mouth], [slot, mouth], true, 'Правая дуга диска')
for (const sign of [-1, 1]) {
  const y = sign * slotCenter
  c.arc('slot.end.' + sign, [0, y], [-slot, y], [slot, y], sign === 1, 'Полукруглое дно паза')
  c.point('top', [0, sign * root], 'Край дна паза в осевой плоскости')
  for (const x of [-slot, slot]) {
    line('top', 'slot.side.' + x + '.' + sign, [x, y], [x, sign * mouth], 'Прямая стенка паза')
  }
}
c.circle('pitch', [0, 0], Math.SQRT2 * row, 'Окружность центров отверстий', 'axis')
for (const x of [-row, row]) {
  for (const y of [-row, row]) {
    const id = 'hole.' + x + '.' + y
    c.circle(id, [x, y], drill, 'Крепёжное отверстие')
    const slope = Math.sign(x * y)
    for (const direction of [-1, 1]) {
      const dy = 6 * slope * direction
      line('top', id + '.axis.' + direction, [x - 6, y - dy], [x + 6, y + dy], 'Ось отверстия', 'axis')
    }
  }
}
chain('top', 'tower', [[apex, 0], [wall, -halfDepth], [wall, halfDepth], [apex, 0]], 'Треугольная стойка')
chain('top', 'hex', [[0, hexDepth], [halfHex, 5], [halfHex, -5], [0, -hexDepth], [-halfHex, -5], [-halfHex, 5], [0, hexDepth]], 'Шестигранный проход')
chain('top', 'rib', [[wall, -3.5], [rib, -3.5], [rib, 3.5], [wall, 3.5]], 'Ребро жёсткости')
line('top', 'axis.depth', [0, -43], [0, 43], 'Ось пазов', 'axis')
line('top', 'axis.width', [-43, 0], [43, 0], 'Ось ребра', 'axis')

frontOriginal.push(...chain('front', 'front.outline', [
  [-radius, 0], [radius, 0], [radius, plate], [rib, plate], [wall, height],
  [apex, height], [apex, plate], [-radius, plate], [-radius, 0],
], 'Наружный контур'))
tracked(frontOriginal, 'front', 'front.deck', [-radius, plate], [radius, plate], 'Верх основания')
tracked(frontOriginal, 'front', 'front.joint', [wall, plate], [wall, height], 'Грань примыкания ребра')
tracked(frontOriginal, 'front', 'front.axis', [0, -3], [0, height + 3], 'Ось прохода', 'axis')
for (const sign of [-1, 1]) {
  tracked(frontOriginal, 'front', 'front.slot.' + sign, [sign * slot, 0], [sign * slot, plate], 'Кромка устья паза')
  tracked(frontOriginal, 'front', 'front.hex.' + sign, [sign * halfHex, 0], [sign * halfHex, height], 'Скрытая стенка прохода', 'hidden')
  tracked(frontOriginal, 'front', 'front.holeAxis.' + sign, [sign * row, -2], [sign * row, plate + 2], 'Ось отверстий', 'axis')
  for (const side of [-1, 1]) {
    const x = sign * row + side * drill
    tracked(frontOriginal, 'front', 'front.drill.' + x, [x, 0], [x, plate], 'Скрытая стенка сверления', 'hidden')
  }
}

step('profile', 'Построение вида слева', 'Перенести высоты и глубины на профильную проекцию.',
  'С главного вида перенесите высоты плиты и стойки. С плана возьмите глубину основания по краям дуг у пазов и глубину стойки по крайним вершинам треугольника.',
  'При взгляде слева переднее вертикальное ребро стойки проецируется посередине. Наклонное ребро находится за стойкой.',
  'У всех трёх изображений совпадают соответствующие высоты и глубины.')
leftOriginal.push(...chain('left', 'profile.base', [[-mouth, plate], [-mouth, 0], [mouth, 0], [mouth, plate], [-mouth, plate]], 'Основание'))
leftOriginal.push(...chain('left', 'profile.tower', [[-halfDepth, plate], [-halfDepth, height], [halfDepth, height], [halfDepth, plate]], 'Стойка'))
tracked(leftOriginal, 'left', 'profile.arris', [0, plate], [0, height], 'Ближнее ребро стойки')
for (const x of [-mouth, -halfDepth, halfDepth, mouth]) {
  tracked(leftOriginal, 'left', 'profile.guide.' + x, [x, -3], [x, height + 3], 'Перенос глубины с плана', 'auxiliary')
}

step('profileCut', 'Местный разрез на виде слева', 'Открыть стенки прохода и дно паза.',
  'Рассеките деталь через ось прохода и середины пазов. Проведите волнистую границу чуть правее ближнего ребра. За ней покажите стенку прохода, дальнее ребро шестигранника и кромку дна паза.',
  'Плоскость пересекает треугольную стойку до её наружной проекции и проходит между рядами крепёжных отверстий.',
  'Проход остаётся светлым. Штриховка стойки заканчивается на пересечении с её боковой гранью, а основание за дном паза остаётся светлым.')
hide(...leftOriginal)
chain('left', 'cut.profile.base', [[-mouth, plate], [-mouth, 0], [mouth, 0], [mouth, plate]], 'Наружный контур основания')
chain('left', 'cut.profile.tower', [[-halfDepth, plate], [-halfDepth, height], [halfDepth, height], [halfDepth, plate]], 'Наружный контур стойки')
line('left', 'cut.profile.arris', [0, plate], [0, height], 'Ближнее ребро стойки')
line('left', 'cut.profile.deckNear', [-mouth, plate], [2.7, plate], 'Верх основания на виде')
line('left', 'cut.profile.deckFar', [hexDepth, plate], [mouth, plate], 'Кромки верха основания')
line('left', 'cut.profile.bore', [hexDepth, 0], [hexDepth, height], 'Стенка прохода')
line('left', 'cut.profile.corner', [5, 0], [5, height], 'Дальнее ребро шестигранника')
line('left', 'cut.profile.side', [band, plate], [band, height], 'Сечение боковой грани стойки')
line('left', 'cut.profile.slot', [root, 0], [root, plate], 'Дно открытого паза')
c.wave('cut.profile.wave', [3, height], [1.5, 43], [4.5, 36], [3, 28])
c.wave('cut.profile.waveBottom', [3, 28], [1, 21], [4.5, 11], [3, 0])
region('left', 'cut.profile.material', [[hexDepth, 0], [root, 0], [root, plate], [band, plate], [band, height], [hexDepth, height]], 'Рассечённый материал')

step('frontCut', 'Ступенчатый фронтальный разрез А–А', 'Показать шестигранный проход и правое отверстие.',
  'Первый участок следа проведите по оси плана, правый — через центр ближайшего правого отверстия. Перенесите стенки шестигранника и сверления. На правом торце отметьте конец хорды и видимую за ним часть диска.',
  'Осевой участок пересекает проход. Смещённый участок проходит через ряд крепёжных отверстий, но действует только справа от ступени.',
  'Наклонное ребро читается целиком. В правой части основания видны две стенки сверления и отдельная кромка в конце хорды.')
hide(...frontOriginal)
c.trace(-43, 0, 'L')
c.trace(39, -row, 'R')
chain('top', 'jog.center', [[12, 0], [15, 0], [15, -3]], 'Поворот секущей плоскости')
chain('top', 'jog.hole', [[15, -18], [15, -row], [16, -row]], 'Выход следа к отверстию')

const areas: XY[][] = [
  [[-radius, 0], [-halfHex, 0], [-halfHex, height], [apex, height], [apex, plate], [-radius, plate]],
  [[halfHex, 0], [nearHole, 0], [nearHole, plate], [wall, plate], [wall, height], [halfHex, height]],
  [[farHole, 0], [chord, 0], [chord, plate], [farHole, plate]],
]
for (const [i, vertices] of areas.entries()) {
  chain('front', 'cut.contour.' + i, [...vertices, vertices[0]!], 'Контур рассечённого материала')
}
line('front', 'cut.voidTop', [-halfHex, height], [halfHex, height], 'Дальний край устья')
line('front', 'cut.voidBottom', [-halfHex, 0], [halfHex, 0], 'Дальний край выхода')
line('front', 'cut.hexRear', [0, 0], [0, height], 'Дальнее ребро шестигранника')
line('front', 'cut.axisLow', [0, -3], [0, 0], 'Ось канала', 'axis')
line('front', 'cut.axisHigh', [0, height], [0, height + 3], 'Ось канала', 'axis')
line('front', 'cut.drillAxis', [row, -2], [row, plate + 2], 'Ось отверстия', 'axis')
line('front', 'cut.drillTop', [nearHole, plate], [farHole, plate], 'Дальний край отверстия')
line('front', 'cut.drillBottom', [nearHole, 0], [farHole, 0], 'Дальний край выхода отверстия')
chain('front', 'cut.discRear', [[chord, plate], [radius, plate], [radius, 0], [chord, 0]], 'Видимая часть диска за концом хорды')
line('front', 'cut.ribSlope', [wall, height], [rib, plate], 'Наклонное ребро')

step('hatch', 'Штриховка и итоговый чертёж', 'Отличить рассечённый материал от видимых поверхностей и пустот.',
  'Заштрихуйте три области материала в А–А под тем же углом, что в профильном разрезе.',
  'Вдоль тонкого ребра штриховку не наносят. Правая часть ребра и край диска видны за смещённым участком плоскости.',
  'В А–А светлыми остаются проход, сверление, ребро и полоса за концом хорды.')
for (const [i, vertices] of areas.entries()) region('front', 'cut.material.' + i, vertices, 'Материал в разрезе А–А')

export const ticket18 = c.finish(18, [
  'Учебная реконструкция по стр. 18 исходного PDF. Лист № 18 отсутствует в сборнике решений. Пропорции приняты в условных единицах, увеличение ×2.',
  'Радиус основания 40, толщина 16, общая высота 49. Центры сквозных отверстий расположены в точках (±21; ±21), их радиус 4,5. Пазы радиуса 6,5 открыты с обеих сторон по глубине.',
  'Стойка реконструирована как треугольная призма. Центральный проход принят сквозным, правильный шестигранник радиуса 10 обращён вершинами к пазам. Ребро шириной 7 примыкает справа к стороне стойки.',
])
