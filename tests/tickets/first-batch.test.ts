import { describe,expect,it } from 'vitest'
import { circularArc } from '../../src/geometry'
import { createEngine,prepareDrawing } from '../../src/step-engine'
import { lessons } from '../../src/tickets/lesson'
import { catalog } from '../../src/tickets/catalog'

const drawing=(id:number)=>prepareDrawing(lessons[id]!.ticket)
const final=(id:number)=>{const d=drawing(id);return d.frame(d.last)}
describe('Партия 1–2',()=>{
  it('открывает только реализованные билеты',()=>expect(catalog.filter(x=>x.ready).map(x=>x.id)).toEqual([1,27]))
  it.each([1])('все шаги № %i воспроизводятся при прямом выборе и возврате',id=>{
    const ticket=lessons[id]!.ticket,d=drawing(id),e=createEngine(ticket)
    expect(d.frame(0).visible.some(x=>x.view==='left')).toBe(false)
    for(let i=0;i<=d.last;i++){
      const expected=d.frame(i)
      expect(e.frame()).toEqual(expected)
      expect(d.frame(i,false).objects).toEqual(expected.objects)
      const svg=lessons[id]!.sheet(expected,'test',true)
      expect(svg).not.toMatch(/NaN|undefined|<image/)
      expect(svg.match(/data-id=/g)?.length).toBe(expected.visible.length)
      if(i)expect(expected.highlighted.length).toBeGreaterThan(0)
      e.dispatch('next')
    }
    for(let i=d.last;i>=0;i--){expect(e.frame()).toEqual(d.frame(i));e.dispatch('back')}
  })
  it.each([1])('области штриховки № %i разделены между двумя разрезами',id=>{
    const f=final(id)
    expect(f.visible.filter(x=>x.view==='front'&&x.kind==='section')).toHaveLength(3)
    expect(f.visible.filter(x=>x.view==='left'&&x.kind==='section')).toHaveLength(1)
    expect(f.visible.some(x=>x.view==='left'&&x.kind==='breakLine')).toBe(true)
    expect(f.visible.some(x=>x.role==='hidden')).toBe(false)
  })
  it('у № 1 нет материала между открытым торцом и дном паза',()=>{
    const f=final(1), regions=f.visible.filter(x=>x.view==='front'&&x.kind==='section')
    const ranges=regions.map(e=>{if(e.kind!=='section')throw Error();const xs=e.geometry.outer.map(s=>s.start.x);return [Math.min(...xs),Math.max(...xs)]})
    expect(ranges).toEqual([[-37,-9],[9,34],[48,54]])
    expect(f.visible.filter(e=>e.view==='front'&&e.id.startsWith('rib'))).toHaveLength(2)
    expect(drawing(1).frame(0).visible.filter(e=>e.kind==='arc')).toHaveLength(2)
  })
  it('отклоняет вырожденную дугу и концы на разных окружностях',()=>{
    const c={x:0,y:0},a={x:1,y:0}
    expect(()=>circularArc(c,a,a,true)).toThrow()
    expect(()=>circularArc(c,a,{x:0,y:2},false)).toThrow()
    expect(circularArc(c,a,{x:0,y:1},false).large).toBe(true)
  })
})
