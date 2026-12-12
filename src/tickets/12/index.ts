import { construction, type XY, type View } from '../construction'

const c=construction()
const {line,chain,circle,arc,region,step,hide}=c
const F='front', T='top', L='left'
const halfWidth=40, halfDepth=20, plate=8, height=38, radius=13
const wing=20, wingHalf=4, round=6.5, flat=4, shoulder=16
const boltX=31, boltY=11, boltR=4.5
const tangent=Math.sqrt(radius**2-wingHalf**2)
const chord=Math.sqrt(round**2-flat**2)
const signs=[-1,1] as const
const front:string[]=[], profile:string[]=[]
const draw=(view:View,id:string,a:XY,b:XY,name:string,role:'visible'|'hidden'|'axis'|'auxiliary'='visible') =>
  (view===F?front:profile).push(line(view,id,a,b,name,role))
const rect=(w:number,z:number):XY[]=>[[-w,0],[w,0],[w,z],[-w,z],[-w,0]]
chain(T,'plate',[[-halfWidth,-halfDepth],[halfWidth,-halfDepth],[halfWidth,halfDepth],[-halfWidth,halfDepth],[-halfWidth,-halfDepth]],'Границы плиты')
arc('boss.far',[0,0],[tangent,wingHalf],[-tangent,wingHalf],true,'Дальняя дуга выступа')
arc('boss.near',[0,0],[-tangent,-wingHalf],[tangent,-wingHalf],true,'Передняя дуга выступа')
for (const s of signs) {
  chain(T,'wing.'+s,[[s*tangent,-wingHalf],[s*wing,-wingHalf],[s*wing,wingHalf],[s*tangent,wingHalf]],'Боковая часть выступа')
  for (const t of signs) {
    const x=s*boltX,y=t*boltY,a=boltR+1,id='bolt.'+s+'.'+t
    circle(id,[x,y],boltR,'Крепёжное отверстие')
    line(T,id+'.x',[x-a,y],[x+a,y],'Ось отверстия','axis')
    line(T,id+'.y',[x,y-a],[x,y+a],'Ось отверстия','axis')
  }
}
c.point(T,[0,-radius],'Передняя точка дуги')
c.point(T,[0,radius],'Задняя точка дуги')
circle('bore',[0,0],round,'Круглое верхнее устье')
for(const s of signs) line(T,'chord.'+s,[-chord,s*flat],[chord,s*flat],'Кромка плоской стенки нижнего прохода')
line(T,'axis.x',[-42,0],[42,0],'Ось выступа','axis')
line(T,'axis.y',[0,-22],[0,22],'Ось прохода','axis')
front.push(...chain(F,'f.plate',rect(halfWidth,plate),'Контур основания'))
front.push(...chain(F,'f.boss',[[-wing,plate],[-wing,height],[wing,height],[wing,plate]],'Контур выступа'))
for(const s of signs) {
  draw(F,'f.joint.'+s,[s*tangent,plate],[s*tangent,height],'Кромка сопряжения')
  draw(F,'f.bore.'+s,[s*round,0],[s*round,height],'Скрытый контур круглой поверхности','hidden')
  draw(F,'f.chord.'+s,[s*chord,0],[s*chord,shoulder],'Проекция кромки плоской стенки','hidden')
  for(const t of signs) draw(F,'f.bolt.'+s+'.'+t,[s*boltX+t*boltR,0],[s*boltX+t*boltR,plate],'Стенка отверстия','hidden')
}
draw(F,'f.shoulder',[-chord,shoulder],[chord,shoulder],'Уровень уступа','hidden')
draw(F,'f.axis',[0,-2],[0,height+2],'Ось прохода','axis')

step('plate','Плита на виде слева','Перенести глубину и толщину плиты.',
 'Возьмите глубину 40 на плане и толщину 8 на главном виде. Проведите контур плиты между этими отметками.',
 'Глубина на плане становится горизонтальным размером вида слева.',
 'Парные скобы показывают одну длину 40 условных единиц.')
profile.push(...chain(L,'p.plate',rect(halfDepth,plate),'Контур плиты'))

step('boss','Выступ и скрытые стенки','Получить профиль выступа и обе ширины прохода.',
 'Перенесите крайние глубины дуг, кромок боковых частей, окружности и хорд. По высоте возьмите верх 38 и уступ 16 с главного вида.',
 'Дуги задают полный габарит выступа 26. Боковые части занимают только средние 8 по глубине и закрывают цилиндр между своими кромками.',
 'Устье имеет ширину 13. Нижний проход между плоскими стенками имеет ширину 8.')
profile.push(...chain(L,'p.boss',[[-radius,plate],[-radius,height],[radius,height],[radius,plate]],'Профиль выступа'))
for(const s of signs) {
  draw(L,'p.wing.'+s,[s*wingHalf,plate],[s*wingHalf,height],'Кромка ближней боковой части')
  draw(L,'p.round.'+s,[s*round,shoulder],[s*round,height],'Скрытая стенка устья','hidden')
  draw(L,'p.flat.'+s,[s*flat,0],[s*flat,shoulder],'Скрытая плоская стенка','hidden')
  draw(L,'p.ledge.'+s,[s*flat,shoulder],[s*round,shoulder],'Скрытый уступ','hidden')
  for(const t of signs) draw(L,'p.bolt.'+s+'.'+t,[s*boltY+t*boltR,0],[s*boltY+t*boltR,plate],'Стенка крепёжного отверстия','hidden')
}
draw(L,'p.axis',[0,-2],[0,height+2],'Ось прохода','axis')

step('profileCut','Профильный разрез','Показать круглый верх и узкий низ канала.',
 'Проведите секущую плоскость через ось выступа поперёк боковых частей. На высоте уступа перейдите от стенок устья к стенкам нижнего прохода.',
 'На плане плоскость пересекает две хорды. Крепёжные отверстия лежат вне этой плоскости.',
 'Стенки на профиле симметричны. Обе полки уступа начинаются на высоте 16.')
hide(...profile)
line(T,'profile.trace',[0,-halfDepth-4],[0,-halfDepth-1],'След профильной плоскости')
line(T,'profile.trace.end',[0,halfDepth+1],[0,halfDepth+4],'След профильной плоскости')
for(const s of signs) {
  const shape:XY[]=[[s*flat,0],[s*halfDepth,0],[s*halfDepth,plate],[s*radius,plate],[s*radius,height],[s*round,height],[s*round,shoulder],[s*flat,shoulder]]
  chain(L,'pp.'+s,[...shape,shape[0]!],'Граница материала')
  region(L,'pp.hatch.'+s,shape,'Материал профильного разреза')
}
line(L,'pp.axis',[0,-2],[0,height+2],'Ось прохода','axis')

step('trace','След ступенчатого разреза А–А','Выбрать плоскости через проход и крепёжные отверстия.',
 'По центру возьмите плоскость через ось прохода. По краям сместите её к переднему ряду отверстий. Расположите переходы между выступом и отверстиями.',
 'В одном разрезе можно показать сквозной центральный проход и форму двух одинаковых крепёжных отверстий.',
 'Переходы не пересекают контуры отверстий, стрелки направлены к задней части плиты.')
c.trace(-halfWidth-2,-boltY,'L')
c.trace(halfWidth+2,-boltY,'R')
const jog=(wing+boltX-boltR)/2
for(const s of signs) {
  chain(T,'jog.middle.'+s,[[s*(jog-2),0],[s*jog,0],[s*jog,-3]],'Поворот следа А–А')
  line(T,'jog.link.'+s,[s*jog,-3],[s*jog,-boltY+3],'Вертикальный переход следа А–А')
  chain(T,'jog.end.'+s,[[s*jog,-boltY+3],[s*jog,-boltY],[s*(jog+2),-boltY]],'Переход к ряду отверстий')
}

step('frontCut','Фронтальный разрез А–А','Завершить чертёж и показать участки за плоскостью.',
 'Соедините контуры центральной и крайних плоскостей. В центре оставьте светлым полный проход. Покажите уступ и дальние кромки внутри канала.',
 'В центральной плоскости круглое устье и нижний проход имеют одинаковый крайний размер по ширине. Уступ виден за плоскостью.',
 'Штриховка лежит по обе стороны от центрального прохода и вокруг крепёжных отверстий.')
hide(...front)
for(const s of signs) {
  const inner:XY[]=[[s*round,0],[s*(boltX-boltR),0],[s*(boltX-boltR),plate],[s*wing,plate],[s*wing,height],[s*round,height]]
  const rim:XY[]=[[s*(boltX+boltR),0],[s*halfWidth,0],[s*halfWidth,plate],[s*(boltX+boltR),plate]]
  for(const [i,shape] of [inner,rim].entries()) {
    chain(F,'aa.edge.'+s+'.'+i,[...shape,shape[0]!],'Граница материала')
    region(F,'aa.hatch.'+s+'.'+i,shape,'Материал во фронтальном разрезе')
  }
  for(const z of [0,plate]) line(F,'aa.hole.'+s+'.'+z,[s*(boltX-boltR),z],[s*(boltX+boltR),z],'Дальняя кромка отверстия')
  line(F,'aa.chord.'+s,[s*chord,0],[s*chord,shoulder],'Дальнее ребро нижнего прохода')
  line(F,'aa.shoulder.'+s,[s*chord,shoulder],[s*round,shoulder],'Видимый край уступа')
}
line(F,'aa.axis',[0,-2],[0,height+2],'Ось прохода','axis')

export const ticket12=c.finish(12,[
 'Учебная реконструкция по стр. 12 PDF заданий с увеличением ×2. В PDF решений 22 страницы, листа № 12 нет. Числа задают условные пропорции.',
 'Выступ прочитан как цилиндр с двумя боковыми прямоугольными частями одинаковой высоты. Четыре крепёжных отверстия приняты сквозными.',
 'Круг на плане принят за верхний канал. Две хорды трактуются как кромки плоских стенок нижнего прохода. П-образная линия на главном виде задаёт предполагаемый уровень уступа.',
 'Профильный разрез выполнен через ось. Для фронтального разреза выбраны три параллельных участка через канал и передний ряд крепёжных отверстий.',
])
