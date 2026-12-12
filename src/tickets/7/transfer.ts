/** Парные скобы показывают одну длину до и после поворота профиля. */
export function depthTransfer(depth: number, planRight: number, profileBottom: number, scale: number) {
  const half = depth * scale / 2
  const value = Number(depth.toFixed(1)).toLocaleString('ru-RU')
  const approximate = Math.abs(depth * 10 - Math.round(depth * 10)) > 1e-8
  const label = (approximate ? '≈ ' : '') + value + ' усл. ед.'
  return `<g aria-label="Глубина на плане равна ширине на виде слева: ${label}" fill="#005e8a" font-family="Arial,sans-serif" font-size="7" text-anchor="middle">
    <g fill="none" stroke="#005e8a" stroke-width="1">
      <path d="M${planRight} ${254-half}h4v${2*half}h-4"/>
      <path d="M${376-half} ${profileBottom}v4h${2*half}v-4"/>
    </g>
    <text transform="translate(${planRight+13} 254) rotate(-90)">${label}</text>
    <text x="376" y="${profileBottom+13}">${label}</text>
  </g>`
}
