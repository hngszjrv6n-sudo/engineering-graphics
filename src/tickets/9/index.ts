import { construction, type XY, type View } from '../construction'

const c = construction()
const { line, chain, arc, circle, step, hide, region, wave } = c
const F = 'front', T = 'top', L = 'left'
const disk = 40, slot = 7, slotCenter = 33, holeOffset = 24, hole = 4.5
const boss = 20, mouth = 15, base = 10, top = 40
const flat = mouth * Math.sqrt(3) / 2
const diskEnd = Math.sqrt(disk ** 2 - slot ** 2)
const slotEnd = slotCenter - slot
const frontIds: string[] = [], leftIds: string[] = []
const sign = [-1, 1] as const
const hex: XY[] = [[0,mouth],[flat,mouth/2],[flat,-mouth/2],[0,-mouth],[-flat,-mouth/2],[-flat,mouth/2]]
for (const s of sign) {
  arc('disk.'+s,[0,0],[s*slot,-diskEnd],[s*slot,diskEnd],s===1,'Боковая дуга диска')
  const near: XY = [-slot,s*slotCenter], far: XY = [slot,s*slotCenter]
  arc('slot.'+s,[0,s*slotCenter],near,far,s===1,'Дно открытого паза')
  for (const x of sign) {
    line(T,'slot.wall.'+s+'.'+x,[x*slot,s*diskEnd],[x*slot,s*slotCenter],'Стенка паза')
    const cx=x*holeOffset, cy=s*holeOffset, arm=hole+1
    const id='hole.'+s+'.'+x
    circle(id,[cx,cy],hole,'Сквозное отверстие')
    line(T,id+'.axisX',[cx-arm,cy],[cx+arm,cy],'Ось отверстия','axis')
    line(T,id+'.axisY',[cx,cy-arm],[cx,cy+arm],'Ось отверстия','axis')
  }
}
circle('boss',[0,0],boss,'Цилиндрическая стойка')
chain(T,'mouth',[...hex,hex[0]!],'Шестигранное устье')
hex.forEach((v,i)=>line(T,'cavity.edge.'+i,v,[0,0],'Ребро пирамидальной полости'))
line(T,'axis.x',[-disk-2,0],[disk+2,0],'Ось диска','axis')
line(T,'axis.y',[0,-diskEnd-2],[0,diskEnd+2],'Ось пазов','axis')
for (const y of [-diskEnd,diskEnd,-slotEnd,slotEnd]) c.point(T,[0,y],'Характерная глубина паза')
function datum(view: View, radius: number, inner: number, ids: string[]) {
  const edge=(name:string,a:XY,b:XY,role:'visible'|'hidden'|'axis'='visible') =>
    ids.push(line(view,view+'.'+name,a,b,'Кромка проекции',role))
  edge('bottom',[-radius,0],[radius,0])
  edge('axis',[0,-2],[0,top+2],'axis')
  edge('deck',[-radius,base],[radius,base])
  edge('rimL',[-radius,0],[-radius,base])
  edge('rimR',[radius,0],[radius,base])
  for(const s of sign) {
    edge('slot.'+s,[s*inner,0],[s*inner,base])
    for(const delta of sign) {
      const x=s*holeOffset+delta*hole
      edge('bore.'+s+'.'+delta,[x,0],[x,base],'hidden')
    }
  }
}
datum(F,disk,slot,frontIds)
function upright(view: View, aperture: number, ids: string[]) {
  ids.push(...chain(view,view+'.boss',[[-boss,base],[-boss,top],[boss,top],[boss,base]],'Контур стойки'))
  for (const s of sign) ids.push(line(view,view+'.cavity.'+s,[s*aperture,top],[0,0],'Скрытая граница полости','hidden'))
}
upright(F,flat,frontIds)

step('plate','Основание на виде слева','Перенести глубину диска с пазами.',
  'Возьмите глубину между крайними точками дуг рядом с пазами. Отложите толщину 10 с главного вида. Отметьте глубину дна каждого паза.',
  'Пазы убирают крайние точки полного круга. Ширину профиля определяет хорда на краю паза.',
  'Скобы на плане и профиле показывают одну длину, около 78,8 условной единицы.')
datum(L,diskEnd,slotEnd,leftIds)

step('boss','Стойка и полость','Перенести диаметр цилиндра и вершины устья.',
  'Отложите по плану диаметр стойки 40 и глубину между вершинами шестигранника 30. Высоту верха 40 перенесите с главного вида.',
  'На виде слева крайними точками устья становятся вершины. На главном виде край ограничен боковыми гранями.',
  'Штриховые линии сходятся на оси у нижней плоскости.')
upright(L,mouth,leftIds)

function localSection(view: View, rim: number, aperture: number, farEdge: number, original: string[]) {
  hide(...original)
  const cut = holeOffset-hole
  const outline: XY[] = [[0,0],[cut,0],[cut,base],[boss,base],[boss,top],[aperture,top]]
  chain(view,view+'.cut',[...outline,outline[0]!],'Сечение стойки и основания')
  region(view,view+'.hatch',outline,'Рассечённый материал')
  chain(view,view+'.uncut',[[-boss,base],[-boss,top],[aperture,top]],'Видимая часть стойки')
  chain(view,view+'.plate',[[-rim,base],[-rim,0],[0,0]],'Край основания вне разреза')
  line(view,view+'.deck.keep',[-rim,base],[0,base],'Верх основания вне разреза')
  line(view,view+'.axis.keep',[0,-2],[0,top+2],'Ось','axis')
  if (view===F) line(view,'front.slot.keep',[-slot,0],[-slot,base],'Стенка переднего паза')
  if (view===L) line(view,'left.edge.back',[farEdge,top],[0,0],'Дальнее ребро пирамиды')
  wave(view+'.break',[-4,top],[-10,27],[-3,13],[0,0],view)
  const right=holeOffset+hole
  chain(view,view+'.rim.cut',[[cut,0],[rim,0],[rim,base],[cut,base]],'Кромки за секущей плоскостью')
  line(view,view+'.hole.wall',[right,0],[right,base],'Правая стенка отверстия')
  if (view===F) region(view,'front.rim.hatch',[[right,0],[rim,0],[rim,base],[right,base]],'Материал у края')
}

step('frontCut','Совмещение главного вида с разрезом','Раскрыть пирамидальную полость и отверстие.',
  'Проведите границу местного разреза. Соедините правый край устья с вершиной. Оставьте светлым правое отверстие.',
  'Сечение полости через ось треугольное. Правое отверстие показано в принятом учебном совмещении по листу решения.',
  'Штриховка лежит по обе стороны от отверстия и не заходит в полость.')
localSection(F,disk,flat,0,frontIds)

step('leftCut','Совмещение вида слева с разрезом','Показать стенку и дальнее ребро полости.',
  'Перенесите глубину крайней вершины и соседней вершины устья. Соедините обе точки с нижней вершиной. Покажите отверстие и оставьте край за местным разрезом светлым.',
  'Соседняя вершина в проекции лежит ближе к оси. Она даёт видимое ребро дальней грани внутри полости.',
  'Ширина устья на профиле 30, положение дальнего ребра 7,5 от оси.')
localSection(L,diskEnd,mouth,mouth/2,leftIds)

export const profileDepth = 2*diskEnd
export const ticket9 = c.finish(9,[
  'Условные пропорции с увеличением ×2. Задание на стр. 9, решение на стр. 11. В заголовке сборника указан № 9, в штампе чертежа напечатан № 10. Совпадение проверено по двум пазам и шестигранной полости.',
  'Диск принят радиусом 40 и толщиной 10. Два противоположных паза шириной 14 и четыре отверстия радиуса 4,5 приняты сквозными. Размеры условны.',
  'Стойка принята цилиндрической диаметром 40, её верх на высоте 40 от низа. Шесть лучей в плане приняты за рёбра полости в виде шестигранной пирамиды с вершиной у нижней поверхности.',
  'Разрезы следуют учебному совмещению на стр. 11: через ось полости, с показом одного крепёжного отверстия на правой стороне. Точное положение секущих плоскостей на листе не обозначено.',
])
