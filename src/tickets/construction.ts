import type { GeometryOperation } from '../geometry'
import type { Ticket } from '../step-engine'

type Out = GeometryOperation['output']
export type XY = readonly [number, number]
export type View = Out['view']
type Role = Out['role']
type Op = Ticket['steps'][number]['operations'][number]

// Записывает операции движка. Одинаковые опорные точки в пределах вида используются повторно.
export function construction() {
  const initial: GeometryOperation[] = [], steps: Ticket['steps'][number][] = []
  const notes: Record<string, Ticket['notes'][string]> = {}
  const parameters: Record<string,{value:number;basis:string}> = {}
  const points = new Map<string,string>(), depth = new Map<number,string>(), height = new Map<number,string>()
  let target: Op[] = initial, serial = 0
  function parameter(value:number, basis:string) {
    const id = 'parameter.' + value
    parameters[id] ??= { value, basis }
    return id
  }
  function point(view:View, [x,y]:XY, name:string) {
    const key = [view,x,y].join('/')
    const existing = points.get(key)
    if (existing) return existing
    const id = 'point.' + ++serial
    const output:Out = {id,view,name,role:'reference'}
    const top = depth.get(-x), front = height.get(y)
    if (view === 'left' && top && front) {
      target.push({kind:'leftProfile', inputs:{top,front},output})
    } else {
      target.push({kind:'point',inputs:{x:parameter(x,name),y:parameter(y,name)},output})
    }
    points.set(key,id)
    if (view === 'top') depth.set(y,id)
    if (view === 'front') height.set(y,id)
    return id
  }
  function line(view:View,id:string,a:XY,b:XY,name:string,role:Role='visible') {
    target.push({kind:'segment',inputs:{start:point(view,a,name),end:point(view,b,name)},output:{id,name,view,role}})
    return id
  }
  function chain(view:View,id:string,path:readonly XY[],name:string,role:Role='visible') {
    return path.slice(1).map((b,i)=>line(view,id+'.'+i,path[i]!,b,name,role))
  }
  function region(view:View,id:string,vertices:XY[],name:string) {
    const edges = chain(view,id+'.edge',[...vertices,vertices[0]!],name,'reference')
    target.push({kind:'section',inputs:{edges},output:{id,name,view,role:'material'}})
  }
  function circle(id:string,c:XY,r:number,name:string,role:Role='visible') {
    target.push({kind:'circle',inputs:{center:point('top',c,name),radius:parameter(r,name)},output:{id,name,view:'top',role}})
    for (const sign of [-1,1] as const) {
      const eid = id+'.depth'+sign, y = c[1]+sign*r
      target.push({kind:'extreme',inputs:{source:id,axis:'y',direction:sign},output:{id:eid,view:'top',role:'reference',name:'Край окружности'}})
      depth.set(y,eid)
    }
  }
  function arc(id:string,c:XY,a:XY,b:XY,ccw:boolean,name:string) {
    const p=(v:XY)=>point('top',v,name)
    target.push({kind:'arc',inputs:{center:p(c),start:p(a),end:p(b),ccw},output:{id,name,role:'visible',view:'top'}})
  }
  function wave(id:string,a:XY,b:XY,c:XY,d:XY,view:View='left') {
    const name='Граница местного разреза', p=(v:XY)=>point(view,v,name)
    target.push({kind:'breakLine',inputs:{start:p(a),control1:p(b),control2:p(c),end:p(d)},output:{id,view,role:'break',name}})
  }
  function step(id:string,title:string,goal:string,action:string,reason:string,check:string) {
    target=[]; steps.push({id,operations:target}); notes[id]={title,goal,action,reason,check}
  }
  function hide(...ids:string[]) { for(const id of ids) target.push({kind:'hide',target:id}) }
  function trace(x:number, y:number, side:'L'|'R') {
    const sign = side==='L'?-1:1, stem = x+sign*3
    line('top','trace.'+side,[x,y],[x+sign*7,y],'Конечный штрих А–А')
    line('top','arrow.'+side,[stem,y-8],[stem,y],'Направление взгляда')
    for(const dir of [-1,1])line('top','tip.'+side+dir,[stem+dir*.85,y-3.5],[stem,y],'Стрелка')
  }
  function finish(id:number,assumptions:string[]): Ticket {
    return { id, source:{path:'source/pk2_inzha_bmstu.pdf',page:id},
      statement:'Построить вид слева заданной фигуры и выполнить необходимые разрезы, при этом фигуру увеличить в два раза.',
      model:{parameters,units:'условные единицы',scale:2,assumptions},initial,steps,notes }
  }
  return {line,chain,region,circle,arc,wave,step,hide,trace,finish,point}
}
