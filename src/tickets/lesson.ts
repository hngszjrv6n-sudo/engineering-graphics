import { renderSvg } from '../drawing/svg'
import type { prepareDrawing, Ticket } from '../step-engine'
import { ticket1 } from './1'
import { ticket2 } from './2'
import { ticket27 } from './27'
import { sheet27 } from './27/sheet'
type Frame = ReturnType<ReturnType<typeof prepareDrawing>['frame']>
type Lesson = {ticket: Ticket; sheet:(f:Frame,prefix:string,compact:boolean)=>string; intro:readonly string[]; milestones:readonly number[]}

function sheet(ticket:Ticket, frame: Frame, prefix:string) {
  const scale=ticket.model.scale
  const placement={front:[153,136],top:[153,254],left:[376,136]} as const
  const aa=frame.objects.has(ticket.id===1?'behindSlot.0':'ribSlope')
  const labels=[['front',aa?'Фронтальный разрез А–А':'Главный вид',153,25],['left',frame.step===0?'':frame.objects.has('profileMaterial')?'Вид слева с разрезом':'Вид слева',376,25],['top','Вид сверху',153,159]]
  const names=labels.map(([,text,x,y])=>`<text x="${x}" y="${y}">${text}</text>`).join('')
  const marks=['L','R'].map(s=>{
    const item=frame.objects.get('arrow.'+s)
    if(item?.kind!=='segment')return ''
    const {x,y}=item.geometry.start
    return `<text x="${153+scale*x}" y="${254-scale*y+10}">А</text>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 350" role="img"><title>Билет № ${ticket.id} · Шаг ${frame.step}</title><g font-family="Arial,sans-serif" text-anchor="middle" fill="#344c62" font-size="7">${names}${marks}</g>${renderSvg(frame,scale,placement,prefix)}</svg>`
}
export const lessons:Record<number,Lesson> = {
  1:{ ticket:ticket1,sheet:(f,p)=>sheet(ticket1,f,p),intro:['Слева на плите два открытых паза, справа два круглых отверстия. Найдите на плане квадрат выступа и шестигранник, обращённый вершинами к торцам.','На главном виде широкое углубление переходит в круглый проход внутри плиты.'],milestones:[2,3,6]},
  2:{ ticket:ticket2,sheet:(f,p)=>sheet(ticket2,f,p),intro:['На круглом основании четыре отверстия и два паза. В плане узкая полоса подходит слева к вершине треугольной стойки.','Сопоставьте эту полосу с наклонным ребром на главном виде. Внутри стойки расположен сквозной шестигранный канал.'],milestones:[3,4,7]},
  27:{ ticket:ticket27,sheet:sheet27,intro:['На главном виде видны плита и выступ. Штриховые линии показывают, как внутри плиты широкая полость переходит в узкий проход.','На виде сверху найдите шестигранник, центральную окружность и четыре угловых отверстия.'],milestones:[6,9,12]},
}
