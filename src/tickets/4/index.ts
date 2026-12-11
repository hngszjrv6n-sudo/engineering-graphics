import { construction, type XY } from '../construction'

const c = construction()
const { line, chain, arc, circle, step, hide, region } = c
const front = 'front', top = 'top', left = 'left'

const leftEnd = -35, arcCenter = 25, halfDepth = 25, rightEnd = arcCenter + halfDepth
const plateHeight = 10, totalHeight = 40, bossHalf = 15
const slotCenter = -32.5, slotRow = 10, slotRadius = 7.5, slotEnd = slotCenter + slotRadius
const holeCenter = 37, holeRadius = 6.5
const openingRadius = 10, throatRadius = 6, cavityRoof = 5, hexRadius = 18.5
const hexFlat = hexRadius * Math.sqrt(3) / 2
const signs = [-1, 1] as const
const initialFront: string[] = [], uncutLeft: string[] = []

function frontEdge(id: string, a: XY, b: XY, role: 'visible' | 'hidden' | 'axis' = 'visible') {
  initialFront.push(line(front, 'f.' + id, a, b, 'Линия исходного главного вида', role))
}

function leftEdge(id: string, a: XY, b: XY, role: 'visible' | 'hidden' | 'axis' = 'visible') {
  uncutLeft.push(line(left, 'p.' + id, a, b, 'Линия вида слева', role))
}

const planSlotDepths = [-slotRow - slotRadius, -slotRow + slotRadius, slotRow - slotRadius, slotRow + slotRadius] as const
const [forwardOuter, forwardInner, rearInner, rearOuter] = planSlotDepths

line(top, 'plate.near', [leftEnd, -halfDepth], [arcCenter, -halfDepth], 'Передний край основания')
line(top, 'plate.far', [leftEnd, halfDepth], [arcCenter, halfDepth], 'Задний край основания')
arc('plate.round', [arcCenter, 0], [arcCenter, -halfDepth], [arcCenter, halfDepth], true, 'Полукруглый правый торец')
for (const [low, high] of [[-halfDepth, forwardOuter], [forwardInner, rearInner], [rearOuter, halfDepth]] as const) {
  line(top, 'plate.left.' + low, [leftEnd, low], [leftEnd, high], 'Прямой участок левого торца')
}
for (const sign of signs) {
  const y = sign * slotRow
  const low = y - slotRadius, high = y + slotRadius
  line(top, 'slot.low.' + sign, [leftEnd, low], [slotCenter, low], 'Стенка открытого паза')
  arc('slot.round.' + sign, [slotCenter, y], [slotCenter, low], [slotCenter, high], true, 'Полукруглое дно паза')
  line(top, 'slot.high.' + sign, [slotCenter, high], [leftEnd, high], 'Стенка открытого паза')
  line(top, 'axis.slot.' + sign, [leftEnd - 2, y], [slotEnd + 2, y], 'Ось паза', 'axis')
  line(top, 'boss.' + sign, [sign * bossHalf, -halfDepth], [sign * bossHalf, halfDepth], 'Кромка выступа')
}
const planCavity = chain(top, 'hex', [
  [-hexRadius, 0], [-hexRadius / 2, -hexFlat], [hexRadius / 2, -hexFlat], [hexRadius, 0],
  [hexRadius / 2, hexFlat], [-hexRadius / 2, hexFlat], [-hexRadius, 0],
], 'Шестигранная полость под конусом', 'hidden')
circle('opening', [0, 0], openingRadius, 'Верхнее устье конического канала')
circle('throat', [0, 0], throatRadius, 'Выход конического канала в шестигранную полость')
circle('hole', [holeCenter, 0], holeRadius, 'Сквозное отверстие справа')
line(top, 'axis.cone', [0, -halfDepth - 2], [0, halfDepth + 2], 'Ось конуса', 'axis')
line(top, 'axis.plan', [leftEnd - 2, 0], [rightEnd + 2, 0], 'Продольная ось основания', 'axis')
line(top, 'axis.hole', [holeCenter, -holeRadius - 2], [holeCenter, holeRadius + 2], 'Ось отверстия', 'axis')

frontEdge('base', [leftEnd, 0], [rightEnd, 0])
frontEdge('cap', [-bossHalf, totalHeight], [bossHalf, totalHeight])
frontEdge('deckL', [leftEnd, plateHeight], [-bossHalf, plateHeight])
frontEdge('deckR', [bossHalf, plateHeight], [rightEnd, plateHeight])
frontEdge('endL', [leftEnd, 0], [leftEnd, plateHeight])
frontEdge('endR', [rightEnd, 0], [rightEnd, plateHeight])
for (const sign of signs) {
  frontEdge('boss.' + sign, [sign * bossHalf, plateHeight], [sign * bossHalf, totalHeight])
  frontEdge('cone.' + sign, [sign * throatRadius, cavityRoof], [sign * openingRadius, totalHeight], 'hidden')
  frontEdge('cavity.' + sign, [sign * hexRadius, 0], [sign * hexRadius, cavityRoof], 'hidden')
  const holeWall = holeCenter + sign * holeRadius
  frontEdge('hole.' + sign, [holeWall, 0], [holeWall, plateHeight], 'hidden')
}
frontEdge('cavityRoof', [-hexRadius, cavityRoof], [hexRadius, cavityRoof], 'hidden')
frontEdge('slots', [slotEnd, 0], [slotEnd, plateHeight], 'hidden')
for (const [id, x, height] of [['slot', slotCenter, plateHeight], ['cone', 0, totalHeight], ['hole', holeCenter, plateHeight]] as const) {
  frontEdge('axis.' + id, [x, -2], [x, height + 2], 'axis')
}

step('plate', 'Профиль основания и пазы', 'Построить проекцию плиты при взгляде слева.',
  'Возьмите глубины прямых кромок основания с вида сверху, а уровни верха и низа с главного вида. На полученном прямоугольнике проведите четыре вертикали по сторонам двух входов в пазы.',
  'Пазы открыты к наблюдателю. Правая дуга в плане лежит между теми же крайними глубинами, что и прямые стороны плиты.',
  'На виде слева ширина плиты равна её полной глубине в плане. Входы симметричны относительно продольной оси.')
leftEdge('base', [-halfDepth, 0], [halfDepth, 0])
leftEdge('deck', [-halfDepth, plateHeight], [halfDepth, plateHeight])
for (const sign of signs) leftEdge('plate.' + sign, [sign * halfDepth, 0], [sign * halfDepth, plateHeight])
for (const y of planSlotDepths) leftEdge('slot.' + y, [-y, 0], [-y, plateHeight])
line(left, 'guide.center', [0, -2], [0, totalHeight + 2], 'Осевая линия для переноса глубин', 'auxiliary')

step('profile', 'Стойка, конус и нижняя полость', 'Восстановить наружный профиль выступа и положение внутренних стенок.',
  'Перенесите высоту выступа с главного вида и совместите его боковые границы с краями плиты. Возьмите крайние точки двух соосных окружностей и соедините соответствующие точки на уровнях верха и уступа. Ниже уступа перенесите боковые границы шестигранника, а в плите отметьте ширину правого отверстия.',
  'Выступ занимает всю глубину основания. Наклонные штриховые линии соответствуют коническому каналу. Шестигранная полость выходит на нижнюю плоскость.',
  'Конус сужается книзу. Полость шире его нижнего устья. Правое отверстие даёт две штриховые вертикали в пределах плиты.')
hide('guide.center')
leftEdge('axis', [0, -2], [0, totalHeight + 2], 'axis')
leftEdge('cap', [-halfDepth, totalHeight], [halfDepth, totalHeight])
for (const sign of signs) {
  leftEdge('boss.' + sign, [sign * halfDepth, plateHeight], [sign * halfDepth, totalHeight])
  leftEdge('cone.' + sign, [sign * throatRadius, cavityRoof], [sign * openingRadius, totalHeight], 'hidden')
  leftEdge('cavity.' + sign, [sign * hexFlat, 0], [sign * hexFlat, cavityRoof], 'hidden')
  leftEdge('hole.' + sign, [sign * holeRadius, 0], [sign * holeRadius, plateHeight], 'hidden')
}
leftEdge('cavityRoof', [-hexFlat, cavityRoof], [hexFlat, cavityRoof], 'hidden')

step('profileCut', 'Местный разрез на виде слева', 'Открыть стенки конуса и нижнюю полость, сохранив часть наружного вида.',
  'Проведите профильную секущую плоскость через ось конуса. Справа покажите пересечённый материал до наклонной стенки и грани нижней полости. Отделите участок тонкой волнистой линией. В нижней полости проведите заднее ребро шестигранника на оси.',
  'Через центральную профильную плоскость проходят конус и шестигранная полость. Оба открытых паза и правое отверстие расположены в стороне от неё.',
  'На разрезе одна штрихованная область. Слева от волнистой линии сохраняется одна видимая стенка паза.')
hide(...uncutLeft)
const profileDeckBreak = -4.25
const profileRoofBreak = -4.65
function profileEdge(id: string, a: XY, b: XY) {
  line(left, 'cut.' + id, a, b, 'Кромка совмещённого изображения')
}
profileEdge('base', [-halfDepth, 0], [halfDepth, 0])
profileEdge('cap', [-halfDepth, totalHeight], [halfDepth, totalHeight])
profileEdge('deck', [-halfDepth, plateHeight], [profileDeckBreak, plateHeight])
for (const sign of signs) profileEdge('side.' + sign, [sign * halfDepth, 0], [sign * halfDepth, totalHeight])
profileEdge('slot', [-slotRow - slotRadius, 0], [-slotRow - slotRadius, plateHeight])
profileEdge('cone', [openingRadius, totalHeight], [throatRadius, cavityRoof])
profileEdge('cavityRoof', [profileRoofBreak, cavityRoof], [hexFlat, cavityRoof])
profileEdge('cavityWall', [hexFlat, 0], [hexFlat, cavityRoof])
profileEdge('cavityEdge', [0, 0], [0, cavityRoof])
c.wave('break.upper', [-5.5, totalHeight], [-13, 26], [-2.5, 23], [profileDeckBreak, plateHeight])
c.wave('break.middle', [profileDeckBreak, plateHeight], [-4.5, 8], [profileRoofBreak, 7], [profileRoofBreak, cavityRoof])
c.wave('break.lower', [profileRoofBreak, cavityRoof], [profileRoofBreak, 3], [profileRoofBreak, 2], [profileRoofBreak, 0])
line(left, 'cut.axis.cone', [0, cavityRoof], [0, totalHeight + 2], 'Ось конического канала', 'axis')
line(left, 'cut.axis.slot', [-slotRow, -2], [-slotRow, plateHeight + 2], 'Ось видимого паза', 'axis')
region(left, 'profileMaterial', [
  [hexFlat, 0], [halfDepth, 0], [halfDepth, totalHeight],
  [openingRadius, totalHeight], [throatRadius, cavityRoof], [hexFlat, cavityRoof],
], 'Материал в местном профильном разрезе')

step('trace', 'Ступенчатая плоскость А–А', 'Получить сечения паза, конуса и правого отверстия на одном изображении.',
  'Наметьте левый участок через ось переднего паза. Между дном паза и шестигранной полостью переведите след на продольную ось детали. Продолжите этот участок через конус и центр правого отверстия. Поставьте стрелки взгляда спереди.',
  'Паз смещён от продольной оси. Две параллельные плоскости проходят через центры всех выбранных элементов.',
  'Переход расположен в сплошной перемычке. Стрелки у обоих концов следа направлены к задней кромке плиты.')
c.trace(leftEnd - 2, -slotRow, 'L')
c.trace(rightEnd + 2, 0, 'R')
const jog = (slotEnd - hexRadius) / 2
chain(top, 'jog.slot', [[jog - 3, -slotRow], [jog, -slotRow], [jog, -slotRow + 3]], 'Переход А–А у паза')
chain(top, 'jog.axis', [[jog, -3], [jog, 0], [jog + 3, 0]], 'Переход А–А к оси детали')

step('frontCut', 'Фронтальный разрез А–А', 'Построить контуры трёх областей материала и показать кромки за секущей плоскостью.',
  'Совместите оба участка А–А. Слева ограничьте материал дном паза. В центре соедините устья конуса и отложите ширину нижней полости по вершинам шестигранника. Проведите две стенки правого отверстия и кромки, которые видны за плоскостью.',
  'Ступень меняет глубину сечения. На фронтальной проекции её участки совмещаются, поэтому в месте перехода отдельной кромки нет.',
  'Две наклонные стенки сходятся к уступу. Ниже уступа видны два дальних ребра шестигранника. Паз и круглое отверстие остаются светлыми.')
hide(...initialFront, ...planCavity)
const material: XY[][] = [
  [[slotEnd, 0], [-hexRadius, 0], [-hexRadius, cavityRoof], [-throatRadius, cavityRoof],
    [-openingRadius, totalHeight], [-bossHalf, totalHeight], [-bossHalf, plateHeight], [slotEnd, plateHeight]],
  [[hexRadius, 0], [holeCenter - holeRadius, 0], [holeCenter - holeRadius, plateHeight],
    [bossHalf, plateHeight], [bossHalf, totalHeight], [openingRadius, totalHeight],
    [throatRadius, cavityRoof], [hexRadius, cavityRoof]],
  [[holeCenter + holeRadius, 0], [rightEnd, 0], [rightEnd, plateHeight], [holeCenter + holeRadius, plateHeight]],
]
material.forEach((v, i) => chain(front, 'outline' + i, [...v, v[0]!], 'Граница материала в А–А'))
chain(front, 'behindSlot', [[slotEnd, 0], [leftEnd, 0], [leftEnd, plateHeight], [slotEnd, plateHeight]], 'Кромки за вырезом паза')
line(front, 'behindCone.cap', [-openingRadius, totalHeight], [openingRadius, totalHeight], 'Дальняя кромка верхнего устья')
line(front, 'behindCone.throat', [-throatRadius, cavityRoof], [throatRadius, cavityRoof], 'Дальняя кромка выхода конуса')
line(front, 'behindCavity.base', [-hexRadius, 0], [hexRadius, 0], 'Дальняя кромка шестигранной полости')
for (const sign of signs) {
  line(front, 'behindCavity.edge.' + sign, [sign * hexRadius / 2, 0], [sign * hexRadius / 2, cavityRoof], 'Дальнее ребро шестигранника')
}
for (const z of [0, plateHeight]) {
  line(front, 'behindHole.' + z, [holeCenter - holeRadius, z], [holeCenter + holeRadius, z], 'Дальняя кромка отверстия')
}
line(front, 'aa.axis.cone', [0, cavityRoof], [0, totalHeight + 2], 'Ось конического канала', 'axis')
for (const [id, x] of [['slot', slotCenter], ['hole', holeCenter]] as const) {
  line(front, 'aa.axis.' + id, [x, -2], [x, plateHeight + 2], 'Ось', 'axis')
}

step('hatch', 'Штриховка разрезов', 'Показать материал, пересечённый плоскостями А–А.',
  'Заштрихуйте области между дном паза и конусом, между конусом и правым отверстием и у круглого торца. Возьмите тот же наклон, что в местном разрезе.',
  'Конус с нижней полостью и сквозное отверстие разделяют пересечённый материал на три части.',
  'Штриховка ограничена сплошными контурами. В проекции паза видны только кромки за разрезом.')
material.forEach((v, i) => region(front, 'material' + i, v, 'Материал в А–А'))

export const ticket4 = c.finish(4, [
  'Учебная реконструкция в условных единицах с увеличением ×2. Численные размеры на исходном листе № 4 отсутствуют. Пропорции приняты по двум исходным проекциям и сверены со стр. 6 сборника решений.',
  'Начало координат в плане находится на оси конуса. Основание занимает от −35 до 50 по ширине, глубина 50, толщина 10, общая высота 40. Справа принят полукруг радиуса 25 с центром (25, 0). Выступ занимает полную глубину и имеет ширину 30.',
  'Пазы приняты сквозными с радиусом 7,5 и центрами закруглений (−32,5; ±10). Правое отверстие принято сквозным, его радиус 6,5 и центр (37, 0).',
  'Соосные окружности радиусов 10 и 6 приняты за устья конуса. На высоте 5 от низа конус выходит в правильную шестигранную полость радиуса 18,5, открытую снизу. Вершины ориентированы к торцам плиты.',
  'Шестигранник закрыт материалом при взгляде сверху и показан штриховыми линиями в исходном плане. После построения А–А эти линии убраны, как на стр. 6 сборника решений. Граница местного разреза расположена левее оси, чтобы показать заднее ребро нижней полости.',
])
