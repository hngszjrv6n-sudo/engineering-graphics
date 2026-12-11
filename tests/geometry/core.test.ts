import { describe, expect, it } from 'vitest'
import {
  circle, extreme, leftProfile, point, section, segment, type Point,
} from '../../src/geometry'

// Синтетические данные для проверки зависимостей. Размеры билета не заданы.
describe('Исходные построения', () => {
  it.each([NaN, Infinity, -Infinity])('отклоняет координату %s по обеим осям', value => {
    expect(() => point(value, 0)).toThrow(RangeError)
    expect(() => point(0, value)).toThrow(RangeError)
  })

  it.each([0, -2, Infinity, NaN])('отклоняет радиус %s', radius => {
    expect(() => circle(point(1, 2), radius)).toThrow(/Радиус/)
  })

  it('находит все четыре крайние точки без смещения центра', () => {
    const source = circle(point(-4, 7), 2.5)
    expect(extreme(source, 'x', -1)).toEqual({ x: -6.5, y: 7 })
    expect(extreme(source, 'x', 1)).toEqual({ x: -1.5, y: 7 })
    expect(extreme(source, 'y', -1)).toEqual({ x: -4, y: 4.5 })
    expect(extreme(source, 'y', 1)).toEqual({ x: -4, y: 9.5 })
    expect(source).toEqual({ center: { x: -4, y: 7 }, radius: 2.5 })
  })

  it('отклоняет переполнение координаты крайней точки', () => {
    const source = circle(point(Number.MAX_VALUE, 0), Number.MAX_VALUE)
    expect(() => extreme(source, 'x', 1)).toThrow(RangeError)
  })

  it('отклоняет отрезок нулевой длины даже для разных объектов', () => {
    expect(() => segment(point(1, 2), point(1, 2))).toThrow(/совпадают/)
  })
})

describe('Проекционные связи № 27', () => {
  it('сохраняет высоту, передняя кромка оказывается правее задней', () => {
    const level = point(14, 3)
    const near = leftProfile(level, point(9, 0))
    const far = leftProfile(level, point(9, 11))
    expect(near).toEqual({ x: 0, y: 3 })
    expect(far).toEqual({ x: -11, y: 3 })
    expect(near.x).toBeGreaterThan(far.x)
  })

  it('отверстия на одной глубине совпадают в профильной проекции', () => {
    expect(leftProfile(point(2, 5), point(2, 7)))
      .toEqual(leftProfile(point(19, 5), point(19, 7)))
  })

  it('строит обе стороны уступа по глубинам вершин и краям круга', () => {
    const level = point(7, 4)
    const bore = circle(point(10, 9), 2)
    const ledge = (vertex: Point, side: -1 | 1) => segment(
      leftProfile(level, vertex), leftProfile(level, extreme(bore, 'y', side)),
    )
    expect(ledge(point(10, 3), -1)).toEqual({ start: { x: -3, y: 4 }, end: { x: -7, y: 4 } })
    expect(ledge(point(10, 15), 1)).toEqual({ start: { x: -15, y: 4 }, end: { x: -11, y: 4 } })
  })
})

function boundary(...vertices: Point[]) {
  return vertices.map((p, i) => segment(p, vertices[(i + 1) % vertices.length]!))
}

describe('Область материала в разрезе', () => {
  const ledge = boundary(point(0, 0), point(7, 0), point(7, 2),
    point(4, 2), point(4, 5), point(0, 5))

  it('сохраняет порядок рёбер вогнутого контура и не меняет вход', () => {
    const result = section(Object.freeze(ledge))
    expect(result.outer).toEqual(ledge)
    expect(result.outer).not.toBe(ledge)
  })

  it('допускает деление прямой стороны на смежные отрезки', () => {
    const edges = boundary(point(0, 0), point(2, 0), point(5, 0), point(1, 4))
    expect(section(edges).outer).toHaveLength(4)
  })

  it('не замыкает отсутствующую сторону автоматически', () => {
    expect(() => section(ledge.slice(0, -1))).toThrow(/замкнутость/)
  })

  it('отклоняет разрыв в середине контура', () => {
    expect(() => section(ledge.filter((_, i) => i !== 2))).toThrow(/замкнутость/)
  })

  it('отклоняет недостаточное число рёбер', () => {
    expect(() => section([])).toThrow(/три/)
  })

  it('отклоняет контур нулевой площади', () => {
    expect(() => section(boundary(point(0, 1), point(3, 1), point(6, 1))))
      .toThrow(/перекрываются/)
  })

  it('отклоняет пересечение несмежных сторон', () => {
    expect(() => section(boundary(point(0, 0), point(4, 4), point(0, 4), point(3, 0))))
      .toThrow(/Самопересечение/)
  })

  it('отклоняет касание вершиной несмежной стороны', () => {
    expect(() => section(boundary(point(0, 0), point(6, 0), point(6, 5),
      point(2, 0), point(0, 5)))).toThrow(/Самопересечение/)
  })
})
