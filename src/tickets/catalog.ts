import { ticket27 } from './27'

export const catalog = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  ready: i + 1 === ticket27.id,
}))
