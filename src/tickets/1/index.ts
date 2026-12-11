import { construction, type XY } from '../construction'

const c=construction(), {line,chain,step,hide,region}=c
const F='front', T='top', L='left'
const H=48, h=13, seat=8, hex=20, flat=hex*Math.sqrt(3)/2, bore=9, boss=24
const left=-60, right=54, end=-44, hole=41, r=7, row=17, depth=30
const original:string[]=[], profile:string[]=[]
function f(id:string,a:XY,b:XY,role:'visible'|'hidden'='visible') {
  original.push(line(F,id,a,b,'Кромка исходного вида',role))
}
function side(id:string,a:XY,b:XY,role:'visible'|'hidden'|'axis'|'auxiliary'='visible'){
  profile.push(line(L,id,a,b,'Профильная проекция',role))
}
function top(id:string,points:XY[],name:string){chain(T,id,points,name)}
// Замкнутый внешний контур включает два открытых слева паза.
top('plate',[[left,-depth],[right,-depth],[right,depth],[left,depth],[left,row+r]],'Контур основания')
top('between',[[left,row-r],[left,-row+r]],'Торец между пазами')
top('bottomEnd',[[left,-row-r],[left,-depth]],'Передний участок торца')
for(const y of [-row,row]){
  top('slotA'+y,[[left,y-r],[end,y-r]],'Сторона паза')
  c.arc('slotEnd'+y,[end,y],[end,y-r],[end,y+r],true,'Полукруглое дно открытого паза')
  top('slotB'+y,[[end,y+r],[left,y+r]],'Сторона паза')
  c.circle('hole'+y,[hole,y],r,'Сквозное отверстие')
  line(T,'axisHole'+y,[hole,y-r-2],[hole,y+r+2],'Ось отверстия','axis')
  line(T,'axisRow'+y,[left-2,y],[end+r+2,y],'Ось паза','axis')
  line(T,'axisCross'+y,[hole-r-2,y],[hole+r+2,y],'Ось отверстия','axis')
}
top('boss',[[-boss,-boss],[boss,-boss],[boss,boss],[-boss,boss],[-boss,-boss]],'Квадратный выступ')
top('hex',[[-hex,0],[-hex/2,-flat],[hex/2,-flat],[hex,0],[hex/2,flat],[-hex/2,flat],[-hex,0]],'Шестигранное углубление')
c.circle('bore',[0,0],bore,'Проход ниже уступа')
line(T,'axisDepth',[0,-32],[0,32],'Ось детали','axis')
line(T,'axisX',[left-2,0],[right+2,0],'Ось полости','axis')
f('base',[left,0],[right,0]); f('deck',[left,h],[right,h]); f('endL',[left,0],[left,h]); f('endR',[right,0],[right,h])
f('cap',[-boss,H],[boss,H])
for(const sign of [-1,1]){
  f('wall'+sign,[sign*boss,h],[sign*boss,H])
  for(const x of [sign*hex,sign*hex/2]) f('hexWall'+x,[x,seat],[x,H],'hidden')
  f('boreWall'+sign,[sign*bore,0],[sign*bore,seat],'hidden')
  f('holeWall'+sign,[hole+sign*r,0],[hole+sign*r,h],'hidden')
}
f('slotWall',[end+r,0],[end+r,h],'hidden');f('seat',[-hex,seat],[hex,seat],'hidden')
for(const x of [end,0,hole])original.push(line(F,'axis'+x,[x,-2],[x,x===0?H+2:h+2],'Ось','axis'))

step('plate','Профиль основания и пазы','Построить плиту при взгляде слева.',
  'Перенесите глубины обоих краёв плиты и четырёх прямых сторон пазов. Соедините точки на уровнях низа и верха плиты.',
  'Пазы открыты к наблюдателю. Видны вертикальные границы входов, а за ними полукруглые стенки.',
  'У двух пазов четыре видимые вертикали. Полная глубина основания равна ширине нового прямоугольника.')
side('guide',[0,-2],[0,H+2],'auxiliary')
for(const [a,b] of [[[ -depth,0],[depth,0]],[[depth,0],[depth,h]],[[depth,h],[-depth,h]],[[-depth,h],[-depth,0]]] as [XY,XY][])side('p'+profile.length,a,b)
for(const y of [-row-r,-row+r,row-r,row+r])side('slot'+y,[-y,0],[-y,h])
step('profile','Вид слева и внутренний уступ','Восстановить выступ и скрытые кромки.',
  'Перенесите стороны квадрата, глубины вершин шестигранника и крайние точки круга. Проведите скрытые стенки до уступа и ниже него.',
  'На профиле крайние плоскости шестигранника разделены расстоянием между гранями. Проекции правых круглых отверстий совпадают со сторонами пазов.',
  'Внутри выступа три глубины рёбер: две крайние и средняя. Сквозной проход уже верхней полости.')
side('capP',[-boss,H],[boss,H])
for(const s of [-1,1]){
  side('wallP'+s,[s*boss,h],[s*boss,H])
  side('hexP'+s,[s*flat,seat],[s*flat,H],'hidden')
  side('boreP'+s,[s*bore,0],[s*bore,seat],'hidden')
}
side('ribP',[0,seat],[0,H],'hidden');side('seatP',[-flat,seat],[flat,seat],'hidden')
step('profileCut','Совмещение вида с профильным разрезом','Раскрыть правую часть профиля.',
  'Проведите профильную плоскость через ось выступа. Слева сохраните наружный вид с кромками паза. Разграничьте изображения тонкой волнистой линией слева от оси.',
  'Заднее ребро полости проецируется на ось. Смещённая граница позволяет показать его целиком.',
  'Справа останется одна область материала. Ни один торцевой паз или правое отверстие не попадает в центральную плоскость.')
hide(...profile)
const edgeP=(id:string,a:XY,b:XY)=>line(L,'cut.'+id,a,b,'Кромка совмещённого изображения')
edgeP('base',[-depth,0],[depth,0]);edgeP('left',[-depth,0],[-depth,h]);edgeP('right',[depth,0],[depth,h])
edgeP('deck',[-depth,h],[-7,h]);edgeP('shoulder',[boss,h],[depth,h])
for(const x of [-boss,boss])edgeP('boss'+x,[x,h],[x,H])
edgeP('cap',[-boss,H],[boss,H])
for(const x of [-row-r,-row+r])edgeP('slot'+x,[x,0],[x,h])
edgeP('hex',[flat,seat],[flat,H]);edgeP('rib',[0,seat],[0,H]);edgeP('bore',[bore,0],[bore,seat]);edgeP('seat',[-6,seat],[flat,seat])
c.wave('break.upper',[-9,H],[-5,35],[-13,23],[-7,h]);c.wave('break.middle',[-7,h],[-7,11],[-6.5,9],[-6,seat]);c.wave('break.lower',[-6,seat],[-5,6],[-4,3],[-4,0])
for(const [id,x,low,high] of [['slot',-row,-2,h+2],['bore',0,-2,seat],['upper',0,H,H+2]] as const) {
  line(L,'axis.cut.'+id,[x,low],[x,high],'Ось на совмещённом профиле','axis')
}
region(L,'profileMaterial',[[bore,0],[depth,0],[depth,h],[boss,h],[boss,H],[flat,H],[flat,seat],[bore,seat]],'Стенка выступа и плита')
step('trace','Ступенчатая плоскость А–А','Одновременно рассечь передний паз, выступ и отверстие.',
  'На плане проведите крайние участки через передний ряд. Между пазом и выступом перейдите на ось полости, затем вернитесь к переднему ряду перед круглым отверстием.',
  'Одна прямая фронтальная плоскость не пересекает все три элемента.',
  'Оба перехода лежат в сплошных участках основания. Стрелки направлены к задней кромке.')
c.trace(left-2,-row,'L');c.trace(right+2,-row,'R')
for(const x of [-31,29]){
  const dir=Math.sign(x)
  chain(T,'jogLow'+x,[[x+dir*3,-row],[x,-row],[x,-row+4]],'Переход А–А')
  chain(T,'jogHigh'+x,[[x,-4],[x,0],[x-dir*3,0]],'Переход А–А')
}
step('frontCut','Фронтальный разрез А–А','Показать пересечённые стенки и кромки за плоскостью.',
  'Совместите три участка сечения. Отложите концы углубления по двум острым вершинам на плане. Добавьте за плоскостью два ребра от верха до уступа.',
  'Паз открыт слева, поэтому пересечённый материал начинается за его круглым дном. Круглое отверстие справа оставляет у торца отдельную полоску.',
  'Видны дно паза, две стенки отверстия, уступ и проход. Места перехода плоскостей на разрезе не обводят.')
hide(...original)
const boundaries:XY[][]=[
 [[end+r,0],[-bore,0],[-bore,seat],[-hex,seat],[-hex,H],[-boss,H],[-boss,h],[end+r,h]],
 [[bore,0],[hole-r,0],[hole-r,h],[boss,h],[boss,H],[hex,H],[hex,seat],[bore,seat]],
 [[hole+r,0],[right,0],[right,h],[hole+r,h]],
]
boundaries.forEach((v,i)=>chain(F,'outline'+i,[...v,v[0]!],'Граница материала А–А'))
chain(F,'behindSlot',[[end+r,0],[left,0],[left,h],[end+r,h]],'Видимые кромки за открытым пазом')
for (const z of [0,h])line(F,'holeEdge'+z,[hole-r,z],[hole+r,z],'Дальняя кромка отверстия')
for(const [z,w] of [[0,bore],[seat,bore],[H,hex]] as const)line(F,'rear'+z,[-w,z],[w,z],'Кромка за секущей плоскостью')
for(const s of [-1,1])line(F,'rib'+s,[s*hex/2,seat],[s*hex/2,H],'Ребро задней грани')
for(const x of [end,hole,0])line(F,'axisFinal'+x,[x,-2],[x,x===0?H+2:h+2],'Ось','axis')
step('hatch','Штриховка трёх областей','Проверить окончательный чертёж по листу решения.',
  'Нанесите одинаковую штриховку от дна открытого паза до полости, справа от полости до отверстия и на оставшейся торцевой полоске.',
  'Пустота шестигранного углубления, проход и отверстие оставляются светлыми.',
  'На главном изображении три области материала, на совмещённом профильном одна. Уступ расположен ниже верха основания.')
boundaries.forEach((v,i)=>region(F,'material'+i,v,'Материал в А–А'))
export const ticket1=c.finish(1,['Учебная реконструкция в условных единицах. Увеличение схемы ×2.',
  'Начало координат в плане — ось выступа. Основание от −60 до 54 по ширине, глубина 60, толщина 13. Выступ квадратный со стороной 48, общая высота 48.',
  'Шестигранник принят правильным, радиус 20, вершины направлены к торцам. На высоте 8 полость переходит в сквозной проход радиуса 9.',
  'Пазы и отверстия приняты сквозными с радиусом 7. Центры переднего и заднего рядов расположены на глубинах −17 и 17.',
  'Ступенчатый А–А и граница совмещения слева от оси на правом изображении сверены со страницей 3 сборника решений.'])
