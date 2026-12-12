import { renderSvg } from '../drawing/svg'
import type { prepareDrawing, Ticket } from '../step-engine'
import { ticket1 } from './1'
import { ticket2 } from './2'
import { ticket3 } from './3'
import { ticket4 } from './4'
import { ticket7, plateDepth, bossDepth } from './7'
import { depthTransfer } from './7/transfer'
import { ticket9, profileDepth } from './9'
import { ticket12 } from './12'
import { ticket18 } from './18'
import { ticket27 } from './27'
import { sheet27 } from './27/sheet'
type Frame = ReturnType<ReturnType<typeof prepareDrawing>['frame']>
type Lesson = {ticket: Ticket; sheet:(f:Frame,prefix:string,compact:boolean)=>string; intro:readonly string[]; milestones:readonly number[]}

function sheet(ticket:Ticket, frame: Frame, prefix:string, frontStep:number, profileStep:number, frontTitle="Фронтальный разрез А–А", profileTitle="Вид слева с разрезом", annotation='') {
  const scale=ticket.model.scale
  const placement={front:[153,136],top:[153,254],left:[376,136]} as const
  const labels=[['front',frame.step>=frontStep?frontTitle:'Главный вид',153,25],['left',frame.step===0?'':frame.step>=profileStep?profileTitle:'Вид слева',376,25],['top','Вид сверху',153,159]]
  const names=labels.map(([,text,x,y])=>`<text x="${x}" y="${y}">${text}</text>`).join('')
  const marks=['L','R'].map(s=>{
    const item=frame.objects.get('arrow.'+s)
    if(item?.kind!=='segment')return ''
    const {x,y}=item.geometry.start
    return `<text x="${153+scale*x}" y="${254-scale*y+10}">А</text>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 350" role="img"><title>Билет № ${ticket.id} · Шаг ${frame.step}</title><g font-family="Arial,sans-serif" text-anchor="middle" fill="#344c62" font-size="7">${names}${marks}</g>${renderSvg(frame,scale,placement,prefix)}${annotation}</svg>`
}
function sheet7(frame: Frame, prefix: string) {
  const scale = ticket7.model.scale
  const annotation = frame.step === 1 ? depthTransfer(plateDepth, 240, 140, scale)
    : frame.step === 2 ? depthTransfer(bossDepth, 188, 35, scale) : ''
  return sheet(ticket7, frame, prefix, 6, 4, 'Фронтальный разрез А–А', 'Вид слева с местным разрезом', annotation)
}
function sheet9(frame: Frame, prefix: string) {
  const depth = frame.step === 1 ? depthTransfer(profileDepth, 240, 140, 2)
    : frame.step > 1 ? depthTransfer(30, 197, 35, 2) : ''
  const height = frame.step === 0 ? '' : `<g fill="#005e8a" font-family="Arial,sans-serif" font-size="7">
    <path d="M458 116h3v20h-3${frame.step > 1 ? 'M458 56h3v60h-3' : ''}" fill="none" stroke="#005e8a"/>
    <text transform="translate(468 132) rotate(-90)">10</text>
    ${frame.step > 1 ? '<text transform="translate(468 106) rotate(-90)">30 усл. ед.</text>' : ''}
  </g>`
  return sheet(ticket9,frame,prefix,3,4,'Главный вид с разрезом','Вид слева с разрезом',depth+height)
}
export const lessons:Record<number,Lesson> = {
  12:{
    ticket:ticket12,
    sheet:(f,p)=>sheet(ticket12,f,p,5,3,'Фронтальный разрез А–А','Профильный разрез',
      f.step===0 ? '' : depthTransfer(f.step===1 ? 40 : 26,244,f.step===1 ? 140 : 29,2)
        + (f.step>=3 ? '<g fill="#005e8a" stroke="#005e8a" font-family="Arial,sans-serif" font-size="7" text-anchor="middle"><path d="M363 58v-4h26v4 M368 139v4h16v-4" fill="none"/><text x="376" y="51" stroke="none">13</text><text x="376" y="154" stroke="none">8 усл. ед.</text></g>' : '')),
    intro:['Найдите на плане выступ с боковыми частями и две хорды внутри круглого устья. Для переноса используйте глубины плана и высоты главного вида.'],
    milestones:[1,3,5],
  },
  9:{
    ticket:ticket9,
    sheet:sheet9,
    intro:['Сопоставьте два паза и четыре отверстия на плане. Шесть лучей в центре показывают рёбра пирамидальной полости.'],
    milestones:[1,3,4],
  },
  7:{ticket:ticket7,sheet:sheet7,intro:['На плане найдите шестигранную стойку, круглое устье конуса и два ребра. На главном виде проследите стенки полости до нижней поверхности плиты.'],milestones:[1,4,6]},
  1:{ ticket:ticket1,sheet:(f,p)=>sheet(ticket1,f,p,5,3),intro:['Слева на плите два открытых паза, справа два круглых отверстия. Найдите на плане квадрат выступа и шестигранник, обращённый вершинами к торцам.','На главном виде широкое углубление переходит в круглый проход внутри плиты.'],milestones:[2,3,6]},
  2:{ ticket:ticket2,sheet:(f,p)=>sheet(ticket2,f,p,6,4),intro:['На круглом основании четыре отверстия и два паза. В плане узкая полоса подходит слева к вершине треугольной стойки.','Сопоставьте эту полосу с наклонным ребром на главном виде. Внутри стойки расположен сквозной шестигранный канал.'],milestones:[3,4,7]},
  3:{ ticket:ticket3,sheet:(f,p)=>sheet(ticket3,f,p,4,5,'Главный вид с разрезом','Вид слева с местным разрезом'),intro:['На виде сверху найдите шесть отверстий в шестигранной плите и две окружности усечённого конуса.','В центре видны круглая расточка и две параллельные хорды нижнего прохода. По главному виду определите высоту перехода между ними.'],milestones:[3,4,5]},
  4:{ ticket:ticket4,sheet:(f,p)=>sheet(ticket4,f,p,5,3,'Фронтальный разрез А–А','Вид слева с местным разрезом'),intro:['На плане слева видны два открытых паза, справа расположено круглое отверстие.','Найдите две окружности соосного конического канала и скрытый шестигранный контур полости под ним.'],milestones:[2,3,5]},
  18:{ ticket:ticket18,sheet:(f,p)=>sheet(ticket18,f,p,3,2,'Фронтальный разрез А–А','Вид слева с местным разрезом'),intro:['Найдите на плане два открытых паза и четыре крепёжных отверстия.','Сопоставьте узкую полосу справа от треугольной стойки с наклонным ребром на главном виде.'],milestones:[1,2,3]},
  27:{ ticket:ticket27,sheet:sheet27,intro:['На главном виде видны плита и выступ. Штриховые линии показывают, как внутри плиты широкая полость переходит в узкий проход.','На виде сверху найдите шестигранник, центральную окружность и четыре угловых отверстия.'],milestones:[6,9,12]},
}
