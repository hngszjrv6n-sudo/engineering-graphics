import { lessons } from './lesson'

export const catalog = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  ready: Object.hasOwn(lessons, i + 1),
}))
