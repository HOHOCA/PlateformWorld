export interface AABB {
  minX: number
  minY: number
  minZ: number
  maxX: number
  maxY: number
  maxZ: number
}

export interface Point {
  x: number
  y: number
  z: number
}

/** 点在盒子里（含 padding）时，推到最近的一面之外。 */
export function pushOut(point: Point, box: AABB, padding: number): Point | null {
  const minX = box.minX - padding
  const maxX = box.maxX + padding
  const minY = box.minY - padding
  const maxY = box.maxY + padding
  const minZ = box.minZ - padding
  const maxZ = box.maxZ + padding
  if (point.x < minX || point.x > maxX || point.y < minY || point.y > maxY || point.z < minZ || point.z > maxZ) {
    return null
  }
  const options: Point[] = [
    { x: minX, y: point.y, z: point.z },
    { x: maxX, y: point.y, z: point.z },
    { x: point.x, y: minY, z: point.z },
    { x: point.x, y: maxY, z: point.z },
    { x: point.x, y: point.y, z: minZ },
    { x: point.x, y: point.y, z: maxZ },
  ]
  let best = options[0]
  let bestDist = Infinity
  for (const option of options) {
    const dx = option.x - point.x
    const dy = option.y - point.y
    const dz = option.z - point.z
    const dist = dx * dx + dy * dy + dz * dz
    if (dist < bestDist) {
      best = option
      bestDist = dist
    }
  }
  return best
}
