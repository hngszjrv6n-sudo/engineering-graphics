import { construction, type XY } from '../construction'

const c = construction()
const { line, chain, arc, circle, step, hide, region } = c
const F = 'front', T = 'top', L = 'left'
// Пропорциональная реконструкция по двум проекциям; все величины условные.
const halfX = 40, halfY = 35, corner = 13, thick = 12
const hexR = 15, hexFlat = hexR * Math.sqrt(3) / 2
const coneR = 12, coneTip = 0, bossTop = 42
export const plateDepth = 2 * halfY
export const bossDepth = 2 * hexFlat
const ribX = 3
const singleHole: XY = [-25, 0]
const rightX = 25, rows = [-18, 18] as const, boreR = 4, cboreR = 6, cboreFloor = 9.5
const baseTop: string[] = []

function f(id: string, a: XY, b: XY, role: 'visible'|'hidden'|'axis'|'auxiliary' = 'visible') {
  baseTop.push(line(F, 'f.' + id, a, b, 'Кромка исходного вида', role))
}
function side(id: string, a: XY, b: XY, role: 'visible'|'hidden'|'axis'|'auxiliary' = 'visible') {
  line(L, 'l.' + id, a, b, 'Профильная проекция', role)
}
function topChain(id: string, pts: XY[], name: string, role: 'visible'|'hidden' = 'visible') {
  return chain(T, id, pts, name, role)
}

// План основания с четырьмя скруглёнными углами.
line(T,'plate.top',[-halfX+corner,halfY],[halfX-corner,halfY],'Задняя кромка плиты')
line(T,'plate.right',[halfX,-halfY+corner],[halfX,halfY-corner],'Правая кромка плиты')
line(T,'plate.bottom',[-halfX+corner,-halfY],[halfX-corner,-halfY],'Передняя кромка плиты')
line(T,'plate.left',[-halfX,-halfY+corner],[-halfX,halfY-corner],'Левая кромка плиты')
arc('plate.tr',[halfX-corner,halfY-corner],[halfX-corner,halfY],[halfX,halfY-corner],false,'Скругление плиты')
arc('plate.br',[halfX-corner,-halfY+corner],[halfX,-halfY+corner],[halfX-corner,-halfY],false,'Скругление плиты')
arc('plate.bl',[-halfX+corner,-halfY+corner],[-halfX+corner,-halfY],[-halfX,-halfY+corner],false,'Скругление плиты')
arc('plate.tl',[-halfX+corner,halfY-corner],[-halfX,halfY-corner],[-halfX+corner,halfY],false,'Скругление плиты')

const hexPts: XY[] = [[-hexR,0],[-hexR/2,-hexFlat],[hexR/2,-hexFlat],[hexR,0],[hexR/2,hexFlat],[-hexR/2,hexFlat],[-hexR,0]]
topChain('hex',hexPts,'Шестигранная стойка')
circle('cone.mouth',[0,0],coneR,'Верхнее устье конической полости')
circle('hole.left',singleHole,5,'Левое сквозное отверстие')
line(T,'axis.left',[singleHole[0]-7,0],[singleHole[0]+7,0],'Ось отверстия','axis')
line(T,'axis.center',[-2,0],[2,0],'Ось конической полости','axis')
for (const y of rows) {
  circle('hole.'+y,[rightX,y],boreR,'Сквозной канал правого отверстия')
  circle('counterbore.'+y,[rightX,y],cboreR,'Контур расточки')
  line(T,'axis.cb.'+y,[rightX-cboreR-2,y],[rightX+cboreR+2,y],'Ось расточки','axis')
  line(T,'axis.cbv.'+y,[rightX,y-cboreR-2],[rightX,y+cboreR+2],'Ось расточки','axis')
}
// Два продольных ребра соединяют торцы плиты с гранями стойки.
for (const s of [-1,1] as const) {
  const y0=s*halfY, y1=s*hexFlat
  line(T,'rib.'+s+'.a',[-ribX,y0],[-ribX,y1],'Продольное ребро')
  line(T,'rib.'+s+'.b',[ribX,y0],[ribX,y1],'Продольное ребро')
}
line(T,'axis.long',[-halfX-2,0],[halfX+2,0],'Продольная ось плиты','axis')

// Главный вид: плита, шестигранная стойка, конус до нижней вершины и рёбра.
f('base',[-halfX,0],[halfX,0]); f('deck',[-halfX,thick],[halfX,thick])
f('endL',[-halfX,0],[-halfX,thick]); f('endR',[halfX,0],[halfX,thick])
f('hexTop',[-hexR,bossTop],[hexR,bossTop])
for(const s of [-1,1] as const) {
  f('hexSide.'+s,[s*hexR,thick],[s*hexR,bossTop])
  f('cone.'+s,[s*coneR,bossTop],[coneTip,0],'hidden')
  f('rib.'+s+'.outer',[s*ribX,thick],[s*ribX,bossTop])
  f('hexEdge.'+s,[s*hexR/2,thick],[s*hexR/2,bossTop])
}
f('axis.cone',[0,-2],[0,bossTop+2],'axis')
f('hole.left', [singleHole[0]-5,0],[singleHole[0]-5,thick],'hidden')
f('hole.left.r',[singleHole[0]+5,0],[singleHole[0]+5,thick],'hidden')
for(const s of [-1,1]) {
  const narrow=rightX+s*boreR, wide=rightX+s*cboreR
  f('bore.'+s,[narrow,0],[narrow,cboreFloor],'hidden')
  f('floor.'+s,[narrow,cboreFloor],[wide,cboreFloor],'hidden')
  f('recess.'+s,[wide,cboreFloor],[wide,thick],'hidden')
}
f('axis.bore',[rightX,-2],[rightX,thick+2],'axis')
f('axis.left',[singleHole[0],-2],[singleHole[0],thick+2],'axis')

step('plate','Вид слева: основание','Перенести глубину и толщину основания в профильную проекцию.','Используйте глубину 70 с плана и толщину 12 с главного вида. Проведите две горизонтали и соедините их концы на глубинах крайних кромок.','Основание задаёт уровни z=0 и z=12, от которых далее откладываются стойка, рёбра и отверстия.','Ширина профиля равна расстоянию между передней и задней кромками плана, а толщина совпадает с главным видом.')
side('base',[-halfY,0],[halfY,0]); side('deck',[-halfY,thick],[halfY,thick])
side('edgeL',[-halfY,0],[-halfY,thick]); side('edgeR',[halfY,0],[halfY,thick])

step('boss','Шестигранная стойка и конус','Построить профиль стойки и внутренние конические стенки.','Отложите по глубине размер между противоположными гранями шестигранника: 2·15√3/2. Поднимите наружные грани до z=42. Конус проведите от радиуса верхнего устья 12 к вершине на нижней плоскости.','В профильной проекции симметричные плоские грани стойки совмещаются; их истинный межгранный размер берётся из шестигранника на плане.','Ось стойки совпадает с вершиной конуса, а стенки сходятся на z=0.')
side('top',[-hexFlat,bossTop],[hexFlat,bossTop])
side('axis',[0,-2],[0,thick],'axis')
side('centerEdge',[0,thick],[0,bossTop])
for(const s of [-1,1] as const) {
  side('wall.'+s,[s*hexFlat,thick],[s*hexFlat,bossTop])
  side('cone.'+s,[s*coneR,bossTop],[0,0],'hidden')
}

step('ribs','Продольные рёбра','Добавить в профиль наклонные рёбра, соединяющие торцы плиты со стойкой.','На глубинах y=±35 и уровне z=12 возьмите наружные концы. Соедините их с гранями стойки на y=±15√3/2 и высоте z=42. Ширину рёбер на главном виде задают линии x=±3.','Рёбра идут вдоль плиты и подходят к граням шестигранной стойки. Их наклон виден слева, где расстояние от торца плиты до стойки развёрнуто по горизонтали.','Наклонные отрезки заканчиваются точно на уровне верха основания и на боковых гранях стойки.')
for(const s of [-1,1] as const) side('rib.'+s,[s*halfY,thick],[s*hexFlat,bossTop])

step('local','Местный разрез на виде слева','Раскрыть правую стенку конуса.',
  'Проведите границу местного разреза от устья к основанию. Соедините правый край устья с вершиной на нижней плоскости. Оставьте видимую часть образующей до границы разреза.',
  'Осевая профильная плоскость проходит вдоль рёбер. По принятому на листе решения изображению продольно рассечённое ребро оставляют без штриховки.',
  'Штриховка лежит внутри стойки и плиты. Наклонное ребро и полость остаются светлыми.')
const deckRadius = coneR * thick / bossTop
// Волнистая граница ниже встречи с конусом. Точки той же кривой ограничивают штриховку.
const lowerBreak: XY[] = []
for (let i=0; i<=12; i++) {
  const t=i/12, u=1-t
  lowerBreak.push([u**3*deckRadius+3*u*u*t*(deckRadius+1)+3*u*t*t*(deckRadius-1)+t**3*deckRadius, thick*u])
}
hide('l.deck','l.cone.-1','l.cone.1')
line(L,'profile.deck.left',[-halfY,thick],[deckRadius,thick],'Верх плиты за границей разреза')
line(L,'profile.deck.right',[hexFlat,thick],[halfY,thick],'Граница продольного ребра')
line(L,'profile.cut.cone',[deckRadius,thick],[coneR,bossTop],'Видимая стенка конуса')
c.wave('profile.break.top',[2,bossTop],[1,32],[5,26],[deckRadius,thick])
c.wave('profile.break.base',[deckRadius,thick],[deckRadius+1,8],[deckRadius-1,4],[deckRadius,0])
region(L,'profile.material',[...lowerBreak,[halfY,0],[halfY,thick],[hexFlat,thick],[hexFlat,bossTop],[coneR,bossTop]],'Материал в местном разрезе')

step('aaTrace','След ступенчатого разреза А–А','Провести секущие плоскости через три разных элемента.',
  'Начните на оси левого отверстия и конуса. За стойкой сместите след вперёд до оси ближнего правого отверстия. Поставьте стрелки взгляда.',
  'Два участка параллельны. Один раскрывает левое отверстие и конус, второй — ступени выбранного правого отверстия.',
  'На плане второй участок проходит через центр ближней пары окружностей. Дальнее правое отверстие остаётся за плоскостью.')
c.trace(-halfX-2,0,'L')
c.trace(halfX+2,rows[0],'R')
const jog=(hexR+rightX-cboreR)/2
topChain('aa.jog.center',[[jog-3,0],[jog,0],[jog,-3]],'Поворот следа А–А')
topChain('aa.jog.row',[[jog,rows[0]+3],[jog,rows[0]],[jog+3,rows[0]]],'Поворот к отверстию')

step('aaSection','Фронтальный разрез А–А','Построить границы материала по обеим секущим плоскостям.',
  'Слева перенесите диаметр одиночного отверстия. В центре соедините устье конуса с вершиной. Справа постройте широкую верхнюю расточку и узкий сквозной канал.',
  'Уступ виден на главном виде задания и соответствует двум концентрическим окружностям на плане. На листе решения справа показан упрощённый канал.',
  'У расточки две полки на одной высоте. В месте перехода секущих плоскостей дополнительной кромки нет.')
hide(...baseTop)
const leftX=singleHole[0], leftR=5
const material: XY[][]=[
  [[-halfX,0],[leftX-leftR,0],[leftX-leftR,thick],[-halfX,thick]],
  [[leftX+leftR,0],[0,0],[-coneR,bossTop],[-hexR,bossTop],[-hexR,thick],[leftX+leftR,thick]],
  [[0,0],[rightX-boreR,0],[rightX-boreR,cboreFloor],[rightX-cboreR,cboreFloor],[rightX-cboreR,thick],[hexR,thick],[hexR,bossTop],[coneR,bossTop]],
  [[rightX+boreR,0],[halfX,0],[halfX,thick],[rightX+cboreR,thick],[rightX+cboreR,cboreFloor],[rightX+boreR,cboreFloor]],
]
material.forEach((v,i)=>chain(F,'aa.outline.'+i,[...v,v[0]!],'Контур рассечённого материала'))
line(F,'aa.mouth',[-coneR,bossTop],[coneR,bossTop],'Дальняя кромка устья')
for (const [x,r,upper] of [[leftX,leftR,leftR],[rightX,boreR,cboreR]] as const) {
  line(F,'aa.bottom.'+x,[x-r,0],[x+r,0],'Кромка выхода')
  line(F,'aa.top.'+x,[x-upper,thick],[x+upper,thick],'Кромка входа')
  line(F,'aa.axis.'+x,[x,-2],[x,thick+2],'Ось отверстия','axis')
}
line(F,'aa.floor',[rightX-cboreR,cboreFloor],[rightX+cboreR,cboreFloor],'Дальний край уступа')
line(F,'aa.axis.cone',[0,-2],[0,bossTop+2],'Ось конуса','axis')

step('hatch','Штриховка А–А','Отделить материал от трёх полостей.',
  'Заштрихуйте четыре области между внешним контуром и стенками отверстий. Сохраните наклон штриховки профильного разреза.',
  'Конус доходит до нижней поверхности в одной точке. Поэтому области по сторонам конуса соприкасаются только вершинами.',
  'Слева светлым остаётся сквозной канал, в центре — треугольник, справа — ступенчатая полость.')
material.forEach((v,i)=>region(F,'aa.material.'+i,v,'Материал в А–А'))
export const ticket7 = c.finish(7,[
  'Учебная реконструкция в условных единицах с увеличением ×2. На листе билета № 7 численные размеры не указаны; модель пропорционально восстановлена по двум исходным проекциям и листу решения 09. Она не является точным масштабным обмером перспективной фотографии.',
  'Основание принято прямоугольным, от −40 до 40 по ширине и от −35 до 35 по глубине, толщиной 12; угловое скругление радиуса 13. Центр координат — ось шестигранной стойки.',
  'Шестигранная стойка имеет радиус описанной окружности 15 и отметку верха 42. Внутренний конус принят с верхним радиусом 12 и вершиной на нижней плоскости z=0. Это допущение следует схематичному схождению штриховых линий на главном виде.',
  'Два продольных ребра заданы шириной между линиями x=−3 и x=3; их концы соединяют торцы плиты на z=12 с гранями стойки на глубине ±15√3/2 и высоте 42.',
  'Левое отверстие принято сквозным радиуса 5 с центром (−25,0). Два правых отверстия приняты сквозными радиуса 4 с расточками радиуса 6 и дном на z=9,5; их центры (25,±18). Размеры и глубина выборок являются допущениями реконструкции.',
  'Ступенчатая плоскость А–А проходит через ось конуса и центр ближнего правого отверстия. На профильном разрезе рёбра рассечены вдоль и оставлены без штриховки.'
])
