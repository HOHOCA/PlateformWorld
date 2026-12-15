import { describe, expect, it } from 'vitest'
import { edgeGap, placeBeside, type Slab } from './place'

const anchor: Slab = { x: 0, z: 0, width: 12, depth: 10, topY: 0 }

describe('placeBeside', () => {
  it('keeps a 0.45m gap on the east and the same top', () => {
    const next = placeBeside(anchor, 'east', 12, 10)
    expect(edgeGap(anchor, next, 'east')).toBeCloseTo(0.45)
    expect(next.topY).toBe(0)
    expect(next.z).toBe(0)
  })

  it('keeps a 0.45m gap on the north', () => {
    const next = placeBeside(anchor, 'north', 8, 6)
    expect(edgeGap(anchor, next, 'north')).toBeCloseTo(0.45)
    expect(next.topY).toBe(anchor.topY)
    expect(next.x).toBe(anchor.x)
  })
})
