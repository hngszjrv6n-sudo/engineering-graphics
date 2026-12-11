import type { prepareDrawing } from '../step-engine'

type Frame = ReturnType<ReturnType<typeof prepareDrawing>['frame']>
type Item = Frame['visible'][number]
type Placement = Record<Item['view'], readonly [number, number]>
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Одна система локальных координат на вид. Все решения о видимости уже приняты.
export function renderSvg(frame: Frame, scale: number, placement: Placement, prefix: string) {
  const pattern = escape(prefix) + '-hatch'
  const active = new Set(frame.highlighted)
  function draw(item: Item) {
    const [x, y] = placement[item.view]
    const current = active.has(item.id)
    const color = current ? '#006dba' : item.role === 'axis' ? '#52677b' : '#182d42'
    const stroke = item.role === 'visible' ? 0.53 : item.role === 'hidden' ? 0.34 : 0.23
    const dash = item.role === 'hidden' ? '2.6 1.1' : item.role === 'axis' ? '5 1 .8 1' : 'none'
    const attrs = `data-id="${escape(item.id)}" transform="translate(${x} ${y}) scale(${scale} ${-scale})"`
    if (item.kind === 'section') {
      const points = item.geometry.outer.map(({ start }) => start.x + ',' + start.y).join(' ')
      return `<polygon ${attrs} fill="url(#${pattern}${current ? '-active' : ''})" points="${points}"/>`
    }
    const style = `stroke="${color}" stroke-width="${stroke}" stroke-dasharray="${dash}" fill="none"`
    if (item.kind === 'arc') {
      const {start,end,radius,large,ccw} = item.geometry
      return `<path ${attrs} ${style} d="M${start.x} ${start.y} A${radius} ${radius} 0 ${Number(large)} ${Number(ccw)} ${end.x} ${end.y}"/>`
    }
    if (item.kind === 'breakLine') {
      const {start,end,control1:a,control2:b} = item.geometry
      return `<path ${attrs} ${style} d="M${start.x} ${start.y} C${a.x} ${a.y} ${b.x} ${b.y} ${end.x} ${end.y}"/>`
    }
    if (item.kind === 'circle') {
      const { center, radius } = item.geometry
      return `<circle ${attrs} ${style} cx="${center.x}" cy="${center.y}" r="${radius}"/>`
    }
    if (item.kind === 'point') return `<circle ${attrs} fill="${color}" cx="${item.geometry.x}" cy="${item.geometry.y}" r=".5"/>`
    const { start, end } = item.geometry
    return `<line ${attrs} ${style} x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>`
  }
  const hatch = (id: string, color: string) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="2.4" height="2.4" patternTransform="rotate(45)"><path d="M0 1.2H2.4" stroke="${color}" stroke-width=".27"/></pattern>`
  return `<defs>${hatch(pattern, '#182d42')}${hatch(pattern + '-active', '#006dba')}</defs>` + frame.visible.map(draw).join('')
}
