/** 北 = −Z，东 = +X，南 = +Z，西 = −X。缝宽 0.45 米。 */

export const STEP_GAP = 0.45

export type Edge = 'north' | 'east' | 'south' | 'west'

export interface Slab {
  x: number
  z: number
  width: number
  depth: number
  topY: number
}

export function placeBeside(anchor: Slab, edge: Edge, width: number, depth: number): Slab {
  const gap = STEP_GAP
  if (edge === 'north') {
    return {
      x: anchor.x,
      z: anchor.z - anchor.depth / 2 - gap - depth / 2,
      width,
      depth,
      topY: anchor.topY,
    }
  }
  if (edge === 'south') {
    return {
      x: anchor.x,
      z: anchor.z + anchor.depth / 2 + gap + depth / 2,
      width,
      depth,
      topY: anchor.topY,
    }
  }
  if (edge === 'east') {
    return {
      x: anchor.x + anchor.width / 2 + gap + width / 2,
      z: anchor.z,
      width,
      depth,
      topY: anchor.topY,
    }
  }
  return {
    x: anchor.x - anchor.width / 2 - gap - width / 2,
    z: anchor.z,
    width,
    depth,
    topY: anchor.topY,
  }
}

export function edgeGap(a: Slab, b: Slab, edge: Edge): number {
  if (edge === 'north') return a.z - a.depth / 2 - (b.z + b.depth / 2)
  if (edge === 'south') return b.z - b.depth / 2 - (a.z + a.depth / 2)
  if (edge === 'east') return b.x - b.width / 2 - (a.x + a.width / 2)
  return a.x - a.width / 2 - (b.x + b.width / 2)
}
