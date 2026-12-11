import { construction, type XY } from '../construction'

const c=construction(), {line,chain,step,hide,region}=c
const F='front',T='top',L='left'
const R=40,h=11,H=44,slot=6,slotCenter=31,hole=5,row=22,hex=10,flat=hex*Math.sqrt(3)/2
const corner=Math.sqrt(R*R-slot*slot), rightEdge=Math.sqrt(R*R-row*row)
const triX=-24,back=12,half=21,web=2, atCut=half*(-triX)/(back-triX)
const webFoot=-37,webHead=35,webJoint=triX+web*(back-triX)/half
// Плоскость верха ребра растёт от начала у плиты к месту входа в треугольник.
const ridgeAtTip=h+(webHead-h)*(triX-webFoot)/(webJoint-webFoot)
const front:string[]=[],left:string[]=[]
function f(id:string,a:XY,b:XY,role:'visible'|'hidden'|'axis'='visible'){
  front.push(line(F,'f.'+id,a,b,'Исходный главный вид',role))
}
function p(id:string,a:XY,b:XY,role:'visible'|'hidden'|'auxiliary'|'axis'='visible'){
  left.push(line(L,'p.'+id,a,b,'Вид слева',role))
}
// У окружности основания вырезаны два участка, занятые устьями пазов.
c.arc('discLeft',[0,0],[-slot,corner],[-slot,-corner],true,'Левая дуга диска')
c.arc('discRight',[0,0],[slot,-corner],[slot,corner],true,'Правая дуга диска')
for(const sign of [-1,1]){
  const y=sign*slotCenter
  for(const x of [-slot,slot])line(T,'slotSide'+x+sign,[x,sign*corner],[x,y],'Прямая стенка паза')
  c.arc('slotEnd'+sign,[0,y],[-slot,y],[slot,y],sign===1,'Полукруглое дно паза')
}
c.circle('pitch',[0,0],Math.SQRT2*row,'Окружность центров','axis')
for(const x of [-row,row])for(const y of [-row,row]){
  c.circle('hole'+x+','+y,[x,y],hole,'Периферийное отверстие')
  const s=Math.sign(x*y)
  line(T,'radial'+x+','+y,[x-4,y-s*4],[x+4,y+s*4],'Ось отверстия','axis')
  line(T,'cross'+x+','+y,[x-4,y+s*4],[x+4,y-s*4],'Ось отверстия','axis')
}
chain(T,'prism',[[triX,0],[back,-half],[back,half],[triX,0]],'Треугольная стойка')
chain(T,'hex',[[0,hex],[flat,hex/2],[flat,-hex/2],[0,-hex],[-flat,-hex/2],[-flat,hex/2],[0,hex]],'Шестигранный сквозной канал')
chain(T,'web',[[webJoint,web],[webFoot,web],[webFoot,-web],[webJoint,-web]],'Тонкое ребро')
line(T,'depthAxis',[0,-R-2],[0,R+2],'Ось пазов','axis');line(T,'widthAxis',[-R-2,0],[R+2,0],'Ось ребра','axis')
f('base',[-R,0],[R,0]);f('deck',[-R,h],[R,h])
for(const sign of [-1,1]){
  f('end'+sign,[sign*R,0],[sign*R,h])
  f('mouth'+sign,[sign*slot,0],[sign*slot,h])
  f('hex'+sign,[sign*flat,0],[sign*flat,H],'hidden')
  for(const d of [-hole,hole])f('hole'+sign+d,[sign*row+d,0],[sign*row+d,h],'hidden')
}
f('cap',[triX,H],[back,H]);f('right',[back,h],[back,H]);f('upperTip',[triX,ridgeAtTip],[triX,H])
f('slope',[webFoot,h],[webJoint,webHead]);f('joint',[webJoint,h],[webJoint,webHead])
f('axis',[0,-2],[0,H+2],'axis')
for(const x of [-row,row])f('axis'+x,[x,-2],[x,h+2],'axis')

step('disc','Глубина диска и пазы','Построить прямоугольную проекцию круглого основания.',
  'Сначала перенесите толщину с главного вида. Возьмите глубины крайних точек двух оставшихся наружных дуг у устьев пазов. Проведите боковые границы и соедините их.',
  'Оба паза вырезаны с противоположных сторон диска. Край материала в профильной проекции расположен у их устьев.',
  'Полуширина профиля равна глубине устья и чуть меньше радиуса диска.')
p('guide',[-corner,h],[corner,h],'auxiliary')
p('base',[-corner,0],[corner,0]);p('rear',[-corner,0],[-corner,h]);p('front',[corner,0],[corner,h])
step('prism','Стойка и ребро жёсткости','Восстановить наружные линии на виде слева.',
  'Замкните верх основания. Перенесите глубины двух дальних вершин треугольника, затем границы полосы ребра. Ребро примыкает к двум наклонным в плане граням. Его верх пересекает их на разной высоте по ширине ребра.',
  'При взгляде слева видны две боковые грани стойки и узкая проекция ребра перед ними.',
  'Середина линии примыкания ниже её концов. Вертикаль вершины стойки начинается над серединой ребра.')
hide('p.guide');left.splice(left.indexOf('p.guide'),1)
p('deck',[-corner,h],[corner,h]);p('cap',[-half,H],[half,H])
for(const s of [-1,1]){
  p('side'+s,[s*half,h],[s*half,H]);p('web'+s,[s*web,h],[s*web,webHead])
  p('webTop'+s,[s*web,webHead],[0,ridgeAtTip])
}
p('rib',[0,ridgeAtTip],[0,H])
step('hidden','Проверка сквозного канала','Завершить вид слева перед совмещением.',
  'Перенесите глубины вершин шестигранника. Проведите четыре штриховые вертикали через стойку и плиту. Добавьте скрытые стенки отверстий и крайние точки закруглений пазов.',
  'В условии вершины шестигранника обращены к пазам. Внутреннего уступа на главном виде нет.',
  'Стенки канала доходят до низа. Пары отверстий с одинаковой глубиной совпадают на профиле.')
for(const s of [-1,1]){
  for(const v of [hex,hex/2])p('hex'+s*v,[s*v,0],[s*v,H],'hidden')
  for(const d of [-hole,hole])p('hole'+s+d,[s*row+d,0],[s*row+d,h],'hidden')
  p('slot'+s,[s*(slotCenter-slot),0],[s*(slotCenter-slot),h],'hidden')
}
step('profileCut','Часть профильного разреза','Открыть канал справа и сохранить наружное ребро слева.',
  'Проведите плоскость через ось диска поперёк продольного ребра. На плане найдите пересечения плоскости с боковыми сторонами треугольника и дном переднего паза. Ограничьте ими штриховку. Отделите разрез тонкой волнистой линией рядом с ребром.',
  'За плоскостью остаётся широкая часть треугольника. Вырез паза уменьшает рассечённую часть диска. Слева от границы совмещения остаётся наружный вид ребра.',
  'Участок у торца плиты за дном паза чистый. Видимая дальняя грань выступает за штриховку.')
hide(...left)
const l=(id:string,a:XY,b:XY)=>line(L,'cut.'+id,a,b,'Кромка совмещённого изображения')
l('base',[-corner,0],[corner,0]);l('deckL',[-corner,h],[3,h]);l('deckR',[atCut,h],[corner,h])
for(const s of [-1,1]){l('end'+s,[s*corner,0],[s*corner,h]);l('side'+s,[s*half,h],[s*half,H])
 l('web'+s,[s*web,h],[s*web,webHead]);l('joint'+s,[s*web,webHead],[0,ridgeAtTip])}
l('tip',[0,ridgeAtTip],[0,H]);l('cap',[-half,H],[half,H])
l('cutSide',[atCut,h],[atCut,H]);l('hex',[hex,0],[hex,H]);l('rearRib',[hex/2,0],[hex/2,H])
l('slotEnd',[slotCenter-slot,0],[slotCenter-slot,h])
c.wave('break.upper',[3,H],[2.5,35],[4.5,24],[3,h]);c.wave('break.lower',[3,h],[2.6,8],[4,2],[3,0])
line(L,'cut.axisBase',[0,-2],[0,h],'Ось в основании','axis')
line(L,'cut.axisCap',[0,H],[0,H+2],'Продолжение оси стойки','axis')
region(L,'profileMaterial',[[hex,0],[slotCenter-slot,0],[slotCenter-slot,h],[atCut,h],[atCut,H],[hex,H]],'Поперечное сечение диска и стойки')
step('trace','Выбор плоскостей А–А','Совместить продольный разрез ребра с разрезом правого отверстия.',
  'Начните на горизонтальной оси плана, вдоль ребра и через центр канала. Между правой гранью стойки и отверстием сделайте ступень к переднему ряду. Укажите взгляд спереди.',
  'На листе решения справа раскрыто отверстие, хотя показанный след идёт через центр. Ступень явно задаёт плоскость этого отверстия.',
  'Левый участок пересекает ребро по длине, правый проходит через центр переднего правого отверстия.')
c.trace(-R-2,0,'L');c.trace(R+2,-row,'R')
const jog=14.5
chain(T,'jog1',[[jog-3,0],[jog,0],[jog,-4]],'Переход секущей плоскости')
chain(T,'jog2',[[jog,-row+4],[jog,-row],[jog+3,-row]],'Переход к отверстию')
step('frontCut','Фронтальный разрез и продольное ребро','Показать грани сквозного канала и стенки отверстия.',
  'Совместите участки А–А. Слева оставьте наклонную кромку ребра и покажите его границу со стойкой. Посередине обведите канал и заднее ребро. Справа отметьте границы отверстия и конец хорды диска на глубине ряда.',
  'В продольном разрезе тонкое ребро оставляют без штриховки. Задняя часть диска видна за концом хорды.',
  'В канале одно видимое вертикальное ребро. Уступа нет. Переход секущих плоскостей не даёт вертикальной кромки.')
hide(...front)
const loop:XY[][]=[
 [[-R,0],[-flat,0],[-flat,H],[triX,H],[triX,h],[-R,h]],
 [[flat,0],[row-hole,0],[row-hole,h],[back,h],[back,H],[flat,H]],
 [[row+hole,0],[rightEdge,0],[rightEdge,h],[row+hole,h]]
]
loop.forEach((v,i)=>chain(F,'outline'+i,[...v,v[0]!],'Материал фронтального разреза'))
line(F,'ribSlope',[webFoot,h],[triX,ridgeAtTip],'Наклон ребра в осевой плоскости')
for(const [id,x1,x2,z] of [['cap',-flat,flat,H],['exit',-flat,flat,0],['holeTop',row-hole,row+hole,h],['holeBottom',row-hole,row+hole,0],['rearTop',rightEdge,R,h],['rearBottom',rightEdge,R,0]] as const)line(F,id,[x1,z],[x2,z],'Кромка за секущей плоскостью')
line(F,'outerRear',[R,0],[R,h],'Наружный контур диска');line(F,'hexRib',[0,0],[0,H],'Заднее ребро шестигранника')
line(F,'cut.axisLow',[0,-2],[0,0],'Продолжение оси канала','axis')
line(F,'cut.axisHigh',[0,H],[0,H+2],'Продолжение оси канала','axis')
line(F,'axisHole',[row,-2],[row,h+2],'Ось отверстия','axis')
step('hatch','Штриховка разреза А–А','Разделить продольное ребро, проходы и рассечённый материал.',
  'Заштрихуйте левую область до канала, правую до отверстия и полосу от отверстия до конца хорды. Сохраните тот же наклон, что на профильном разрезе.',
  'Ребро жёсткости рассечено вдоль, а за концом хорды видна поверхность диска. Эти участки остаются светлыми по разным причинам.',
  'Оба разреза показывают шестигранный сквозной канал. На плане читаются два открытых паза и четыре круглых отверстия.')
loop.forEach((v,i)=>region(F,'material'+i,v,'Материал основания и стойки'))
export const ticket2=c.finish(2,['Учебная реконструкция в условных единицах, увеличение ×2. Радиус диска 40, толщина 11, общая высота от нижней плоскости диска 44, выступание стойки над плитой 33.',
 'Пазы радиуса 6 с центрами закруглений на глубинах ±31. Центры отверстий радиуса 5 имеют координаты (±22, ±22). Полуширина ребра 2.',
 'Треугольник в плане задан точками (−24, 0), (12, −21), (12, 21). Сквозной шестигранник радиуса 10 ориентирован вершинами к пазам, как на стр. 2 исходника.',
 'На стр. 4 сборника решений шестигранник повёрнут на 30°, а след А–А пропускает показанное в разрезе правое отверстие. В реконструкции сохранён исходный шестигранник и обозначена ступень к отверстию. В штампе образца стоит № 3, заголовок и фотография относятся к № 2.'])
