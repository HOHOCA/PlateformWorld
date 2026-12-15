import { describe, expect, it } from 'vitest'
import { pushOut, type AABB } from './collision'

const box: AABB = { minX: -6, maxX: 6, minY: -0.7, maxY: 0, minZ: -5, maxZ: 5 }

describe('pushOut', () => {
  it('leaves a point outside the box', () => {
    expect(pushOut({ x: 0, y: 3, z: 0 }, box, 0.2)).toBeNull()
  })

  it('pushes an interior point out the nearest face', () => {
    const out = pushOut({ x: 0, y: -0.1, z: 0 }, box, 0)
    expect(out).toEqual({ x: 0, y: 0, z: 0 })
  })
})
