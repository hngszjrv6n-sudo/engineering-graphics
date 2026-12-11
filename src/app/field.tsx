import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Icon } from './icon'

type Position = { x: number; y: number }
const home = { x: 0, y: 0, k: 1 }
function adjust(current: typeof home, factor: number, anchor: Position, move: Position = { x: 0, y: 0 }) {
  const k = Math.min(8, Math.max(0.5, current.k * factor))
  const next = (axis: keyof Position) => {
    const value = anchor[axis] + move[axis] + (current[axis] - anchor[axis]) * k / current.k
    const limit = k / 2 + 0.25
    return Math.max(-limit, Math.min(limit, value))
  }
  return { k, x: next('x'), y: next('y') }
}

export function Field({ svg, auxiliary, toggle }: { svg: string; auxiliary: boolean; toggle: () => void }) {
  const [view,setView] = useState(home)
  const box = useRef<HTMLDivElement>(null)
  const touches = useRef(new Map<number, Position>())
  useEffect(() => {
    const node = box.current!
    function wheel(event: WheelEvent) {
      event.preventDefault()
      const rect = node.getBoundingClientRect()
      const anchor = { x: (event.clientX - rect.left)/rect.width - .5, y: (event.clientY - rect.top)/rect.height - .5 }
      setView(v => adjust(v, Math.exp(-event.deltaY * .002), anchor))
    }
    node.addEventListener('wheel',wheel,{passive:false})
    return () => node.removeEventListener('wheel',wheel)
  },[])
  function gesture() {
    const [a,b=a] = [...touches.current.values()]
    if (!a || !b) throw new Error('Нет активного указателя')
    return { x: (a.x+b.x)/2, y: (a.y+b.y)/2, span: Math.hypot(a.x-b.x,a.y-b.y) }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!touches.current.has(e.pointerId)) return
    const prev = gesture()
    touches.current.set(e.pointerId, { x:e.clientX, y:e.clientY })
    const curr = gesture(), r = e.currentTarget.getBoundingClientRect()
    const anchor = {x:(prev.x-r.left)/r.width-.5, y:(prev.y-r.top)/r.height-.5}
    const delta = {x:(curr.x-prev.x)/r.width, y:(curr.y-prev.y)/r.height}
    setView(v => adjust(v, prev.span ? curr.span/prev.span : 1, anchor, delta))
  }
  function zoom(factor: number) { setView(v => adjust(v,factor,{x:0,y:0})) }
  return <>
    <div className="row tools">
      <button className="toggle" aria-pressed={auxiliary} onClick={toggle}>
        <span className="switch"/>Вспомогательные<span className="long"> линии</span></button>
      <div className="zoom">
        <button aria-label="Уменьшить" disabled={view.k<=.5} onClick={()=>zoom(.8)}><Icon name="minus"/></button>
        <span>{Math.round(view.k*100)}%</span>
        <button aria-label="Увеличить" disabled={view.k>=8} onClick={()=>zoom(1.25)}><Icon name="plus"/></button>
        <button aria-label="Вписать чертёж" title="Вписать чертёж" onClick={()=>setView(home)}><Icon name="fit"/></button>
      </div>
    </div>
    <div className="field" ref={box} onPointerDown={e=>{
      if (e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      touches.current.set(e.pointerId,{ x:e.clientX,y:e.clientY })
    }} onPointerMove={move} onLostPointerCapture={e=>touches.current.delete(e.pointerId)}
      onPointerCancel={e=>touches.current.delete(e.pointerId)} onPointerUp={e=>touches.current.delete(e.pointerId)}>
      <div className="paper" style={{transform:`translate(${view.x*100}%,${view.y*100}%) scale(${view.k})`}}
        dangerouslySetInnerHTML={{__html:svg}}/>
    </div>
  </>
}
