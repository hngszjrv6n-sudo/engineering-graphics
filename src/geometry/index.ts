export type Point = Readonly<{ x: number; y: number }>
export type Segment = Readonly<{ start: Point; end: Point }>
export type Circle = Readonly<{ center: Point; radius: number }>
export type Section = Readonly<{ outer: readonly Segment[] }>

export function point(x: number, y: number): Point {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new RangeError('Координаты точки должны быть конечными числами')
  }
  return { x: x === 0 ? 0 : x, y: y === 0 ? 0 : y }
}

export function circle(center: Point, radius: number): Circle {
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new RangeError('Радиус должен быть конечным и положительным')
  }
  return { center: point(center.x, center.y), radius }
}

export function extreme(source: Circle, axis: 'x' | 'y', direction: -1 | 1): Point {
  const { center, radius } = circle(source.center, source.radius)
  const offset = direction * radius
  return axis === 'x'
    ? point(center.x + offset, center.y)
    : point(center.x, center.y + offset)
}

// Оси направлены вправо и вверх. На плане глубина растёт вверх от
// передней кромки, на виде слева — влево от той же кромки.
export function leftProfile(front: Point, top: Point): Point {
  return point(-top.y, front.y)
}

function same(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y
}

export function segment(start: Point, end: Point): Segment {
  if (same(start, end)) throw new RangeError('Концы отрезка совпадают')
  return { start: point(start.x, start.y), end: point(end.x, end.y) }
}

function turn(a: Point, b: Point, c: Point): number {
  const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
  if (!Number.isFinite(cross)) throw new RangeError('Переполнение при проверке контура')
  return Math.sign(cross)
}

function intersects({ start: a, end: b }: Segment, { start: c, end: d }: Segment): boolean {
  for (const axis of ['x', 'y'] as const) {
    if (Math.max(a[axis], b[axis]) < Math.min(c[axis], d[axis]) ||
        Math.max(c[axis], d[axis]) < Math.min(a[axis], b[axis])) return false
  }
  return turn(a, b, c) * turn(a, b, d) <= 0 && turn(c, d, a) * turn(c, d, b) <= 0
}

// Одна связная область материала без внутренних колец. Части по разные
// стороны сквозного прохода задаются отдельными контурами.
export function section(edges: readonly Segment[]): Section {
  if (edges.length < 3) throw new RangeError('Для контура нужны хотя бы три отрезка')
  const outer = edges.map(({ start, end }) => segment(start, end))
  for (const [i, edge] of outer.entries()) {
    const next = outer[(i + 1) % outer.length]!
    if (!same(edge.end, next.start)) throw new RangeError('Нарушена замкнутость контура')
    const { start: a, end: b } = edge
    const c = next.end
    if (turn(a, b, c) === 0 &&
        ((b.x - a.x) * (c.x - b.x) < 0 || (b.y - a.y) * (c.y - b.y) < 0)) {
      throw new RangeError('Соседние отрезки перекрываются')
    }
    for (let j = i + 2; j < outer.length; j++) {
      if (i === 0 && j === outer.length - 1) continue
      if (intersects(edge, outer[j]!)) throw new RangeError('Самопересечение контура')
    }
  }
  return { outer }
}

// Типы входов одной операции до разрешения ссылок движком шагов.
export function circularArc(center: Point, start: Point, end: Point, ccw: boolean) {
  const radius = Math.hypot(start.x-center.x, start.y-center.y)
  const other = Math.hypot(end.x-center.x, end.y-center.y)
  if (!Number.isFinite(radius+other) || radius === 0 || same(start,end) ||
      Math.abs(radius-other) > 1e-8 * radius) throw new RangeError('Несогласованные концы дуги')
  const a = Math.atan2(start.y-center.y, start.x-center.x)
  const b = Math.atan2(end.y-center.y, end.x-center.x)
  const span = ((ccw ? b-a : a-b) + 2*Math.PI) % (2*Math.PI)
  return { start, end, radius, ccw, large: span > Math.PI }
}

type Construction =
  | { kind: 'arc'; inputs: { center: string; start: string; end: string; ccw: boolean } }
  | { kind: 'breakLine'; inputs: { start: string; control1: string; control2: string; end: string } }
  | { kind: 'point'; inputs: { x: string; y: string } }
  | { kind: 'circle'; inputs: { center: string; radius: string } }
  | { kind: 'extreme'; inputs: { source: string; axis: 'x' | 'y'; direction: -1 | 1 } }
  | { kind: 'leftProfile'; inputs: { front: string; top: string } }
  | { kind: 'segment'; inputs: { start: string; end: string } }
  | { kind: 'section'; inputs: { edges: readonly string[] } }

export type GeometryOperation = Construction & {
  output: {
    id: string
    name: string
    view: 'front' | 'top' | 'left'
    role: 'reference' | 'visible' | 'hidden' | 'axis' | 'auxiliary' | 'material' | 'break'
  }
}
