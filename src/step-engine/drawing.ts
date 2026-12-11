import {
  circle, circularArc, extreme, leftProfile, point, section, segment,
  type Circle, type GeometryOperation, type Point, type Section, type Segment,
} from '../geometry'

type Output = GeometryOperation['output']
type Operation = GeometryOperation | { kind: 'hide'; target: string }
type Step = { id: string; operations: readonly Operation[] }
type Note = { title: string; goal: string; action: string; reason: string; check: string }
export type Ticket = {
  id: number
  source: { path: string; page: number }
  statement: string
  model: {
    units: string
    scale: number
    assumptions: readonly string[]
    parameters: Readonly<Record<string, { value: number; basis: string }>>
  }
  initial: readonly GeometryOperation[]
  steps: readonly Step[]
  notes: Readonly<Record<string, Note>>
}

type Shapes = { arc: ReturnType<typeof circularArc>; breakLine: {start: Point; control1: Point; control2: Point; end: Point}; point: Point; circle: Circle; segment: Segment; section: Section }
type Element = {
  [K in keyof Shapes]: Output & { kind: K; geometry: Shapes[K] }
}[keyof Shapes]
type Scene = { objects: Map<string, Element>; hidden: Set<string> }

function construct(
  op: GeometryOperation, objects: Scene['objects'], model: Ticket['model'],
  recordInput: (id: string) => void,
): Element {
  const out = op.output
  if (!out.id.trim() || objects.has(out.id)) throw new Error('Пустой или повторный id: ' + out.id)
  function parameter(id: string) {
    const p = model.parameters[id]
    if (!Object.hasOwn(model.parameters, id) || !p?.basis.trim() || !Number.isFinite(p.value)) {
      throw new Error('Не задан параметр или его обоснование: ' + id)
    }
    return p.value
  }
  function read<K extends keyof Shapes>(id: string, kind: K, view = out.view): Shapes[K] {
    const element = objects.get(id)
    if (!element) throw new Error('Элемент ещё не построен: ' + id)
    if (element.kind !== kind || element.view !== view) {
      throw new Error(`Для ${id} ожидался ${kind} на виде ${view}`)
    }
    recordInput(id)
    return element.geometry as Shapes[K]
  }
  const { kind, inputs } = op
  switch (kind) {
    case 'arc':
      return { ...out, kind, geometry: circularArc(read(inputs.center,'point'),read(inputs.start,'point'),read(inputs.end,'point'),inputs.ccw) }
    case 'breakLine':
      return { ...out, kind, geometry: { start: read(inputs.start,'point'), control1: read(inputs.control1,'point'), control2: read(inputs.control2,'point'), end: read(inputs.end,'point') } }
    case 'point':
      return { ...out, kind, geometry: point(parameter(inputs.x), parameter(inputs.y)) }
    case 'circle':
      return { ...out, kind, geometry: circle(read(inputs.center, 'point'), parameter(inputs.radius)) }
    case 'extreme':
      return { ...out, kind: 'point', geometry: extreme(read(inputs.source, 'circle'), inputs.axis, inputs.direction) }
    case 'leftProfile':
      if (out.view !== 'left') throw new Error('Профильная точка должна быть на виде слева')
      return { ...out, kind: 'point', geometry: leftProfile(
        read(inputs.front, 'point', 'front'), read(inputs.top, 'point', 'top'),
      ) }
    case 'segment':
      return { ...out, kind, geometry: segment(read(inputs.start, 'point'), read(inputs.end, 'point')) }
    case 'section':
      return { ...out, kind, geometry: section(inputs.edges.map(id => read(id, 'segment'))) }
  }
}

function apply(ticket: Ticket, scene: Scene, n: number, operations: readonly Operation[]) {
  const added: string[] = []
  const removed: string[] = []
  const inputs = new Set<string>()
  function recordInput(id: string) {
    if (!added.includes(id)) inputs.add(id)
  }
  const where = `Билет № ${ticket.id}, шаг ${n}`
  for (const [index, op] of operations.entries()) {
    try {
      if (op.kind === 'hide') {
        if (!scene.objects.has(op.target) || scene.hidden.has(op.target)) {
          throw new Error('Нельзя снять с показа: ' + op.target)
        }
        scene.hidden.add(op.target)
        removed.push(op.target)
        recordInput(op.target)
      } else {
        const element = construct(op, scene.objects, ticket.model, recordInput)
        scene.objects.set(element.id, element)
        added.push(element.id)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new Error(`${where}, операция ${index + 1} (${op.kind}): ${message}`, { cause: error })
    }
  }
  if (!added.length) throw new Error(where + ': нет построений')
  return { added, removed, inputs: [...inputs] }
}

export function prepareDrawing(source: Ticket) {
  const ticket = structuredClone(source)
  const initial: Scene = { objects: new Map(), hidden: new Set() }
  apply(ticket, initial, 0, ticket.initial)
  const last = ticket.steps.length
  const ids = new Set<string>()
  const validation = structuredClone(initial)
  for (const [index, step] of ticket.steps.entries()) {
    const where = `Билет № ${ticket.id}, шаг ${index + 1}`
    if (!step.id.trim() || ids.has(step.id)) throw new Error(where + ': неверный id шага')
    ids.add(step.id)
    const note = ticket.notes[step.id]
    if (!note || ![note.title, note.goal, note.action, note.reason, note.check].every(s => s?.trim())) {
      throw new Error(where + ': неполное пояснение')
    }
    apply(ticket, validation, index + 1, step.operations)
  }
  if (!last || Object.keys(ticket.notes).length !== last) {
    throw new Error(`Билет № ${ticket.id}: проверьте число шагов и пояснений`)
  }

  function frame(n: number, auxiliary = true) {
    if (!Number.isInteger(n) || n < 0 || n > last) throw new RangeError('Недопустимый номер шага')
    // Map сохраняет порядок построения. Выданный кадр не разделяет объекты с исходным.
    const scene = structuredClone(initial)
    let changes: ReturnType<typeof apply> = { added: [], removed: [], inputs: [] }
    for (let i = 1; i <= n; i++) {
      changes = apply(ticket, scene, i, ticket.steps[i - 1]!.operations)
    }
    const visible = [...scene.objects.values()].filter(e =>
      !scene.hidden.has(e.id) && e.role !== 'reference' && (auxiliary || e.role !== 'auxiliary'))
    const highlighted = visible.filter(e => changes.added.includes(e.id)).map(e => e.id)
    const step = ticket.steps[n - 1]
    return { ...scene, visible, highlighted, changes, step: n,
      note: step ? { ...ticket.notes[step.id]! } : null }
  }
  return { last, frame }
}
