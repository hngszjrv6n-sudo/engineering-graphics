import { renderSvg } from '../../drawing/svg'
import type { prepareDrawing } from '../../step-engine'
import { ticket27 } from './index'

type Frame = ReturnType<ReturnType<typeof prepareDrawing>['frame']>

export function sheet27(frame: Frame, prefix = 'ticket27', compact = false) {
  const drawing = renderSvg(frame, ticket27.model.scale, {
    front: [150, 112], top: [150, 288], left: [440, 112],
  }, prefix)
  const profile = ['', 'Вид слева', 'Профильное сечение', 'Профильный разрез']
  const label = profile[frame.step === 0 ? 0 : frame.step <= 6 ? 1 : frame.step === 7 ? 2 : 3]
  const front = frame.objects.has('aa.rib') ? 'Фронтальный разрез А–А' : 'Главный вид'
  const signs = ['L', 'R'].map(side => {
    const arrow = frame.objects.get('mark.' + side + '.direction')
    if (arrow?.kind !== 'segment') return ''
    const { x, y } = arrow.geometry.end
    const color = frame.highlighted.includes(arrow.id) ? '#006dba' : '#182d42'
    return `<g transform="translate(${150 + 2*x} ${288 - 2*y})" fill="${color}">
      <path d="M0 0L-1.6 7H1.6Z"/><text x="0" y="28" font-size="9" text-anchor="middle" font-family="Arial, sans-serif">А</text></g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 316" role="img">
    <title>Билет № 27 · Шаг ${frame.step} · ${label || 'Исходные виды'}</title>
    <rect width="470" height="316" fill="#fff"/>
    <g font-family="Arial, sans-serif" fill="#344c62" font-size="7" text-anchor="middle">
      <text x="150" y="24">${front}</text><text x="150" y="150">Вид сверху</text>
      <text x="380" y="24">${label}</text>
    </g>
    ${drawing}${signs}
    ${compact ? '' : `<g font-family="Arial, sans-serif" fill="#344c62" font-size="6.1">
      <text x="316" y="173" font-size="8" font-weight="bold">Билет № 27</text>
      <text x="316" y="187">Учебная реконструкция</text>
      <text x="316" y="197">в условных единицах</text>
      <text x="316" y="207">Увеличение схемы ×2</text>
      <path d="M316 219H443" stroke="#c3cfda" stroke-width=".5"/>
      <text x="316" y="235" fill="#006dba">Шаг ${frame.step} из ${ticket27.steps.length}</text>
      <text x="316" y="247">${frame.note?.title ?? 'Исходные проекции'}</text>
      <text x="316" y="285" fill="#006dba">${frame.highlighted.length ? 'Синим показаны новые элементы' : ''}</text>
    </g>`}
  </svg>`
}
