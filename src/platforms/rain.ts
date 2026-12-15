import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  MeshBasicMaterial,
  RingGeometry,
} from 'three'
import type { Cover } from './types'

const DROPS = 1300
const RIPPLES = 90
const MIN_X = -5.95
const MAX_X = 5.95
const MIN_Z = -4.95
const MAX_Z = 4.95
const HIGH = 9.5
const SLANT = 0.09

/** 雨只落在这座台子的范围里，碰到屋顶、雨棚和树冠就停。 */
export function createRain(covers: Cover[]) {
  const group = new Group()
  const floorAt = (x: number, z: number) => {
    let top = 0
    for (const cover of covers) {
      if (x > cover.minX && x < cover.maxX && z > cover.minZ && z < cover.maxZ) top = Math.max(top, cover.top)
    }
    return top
  }

  const positions = new Float32Array(DROPS * 6)
  const colors = new Float32Array(DROPS * 6)
  const speed = new Float32Array(DROPS)
  const length = new Float32Array(DROPS)
  const floor = new Float32Array(DROPS)
  const seed = (i: number, y: number) => {
    const x = MIN_X + Math.random() * (MAX_X - MIN_X)
    const z = MIN_Z + Math.random() * (MAX_Z - MIN_Z)
    const head = i * 6
    length[i] = 0.3 + Math.random() * 0.4
    speed[i] = 9 + Math.random() * 5
    floor[i] = floorAt(x, z)
    positions[head] = x
    positions[head + 2] = z
    positions[head + 3] = x - SLANT * length[i]
    positions[head + 5] = z
    const shade = 0.16 + Math.random() * 0.3
    colors[head] = shade * 0.86
    colors[head + 1] = shade * 0.93
    colors[head + 2] = shade * 1.1
    place(i, floor[i] + y * (HIGH - floor[i]))
  }
  const place = (i: number, y: number) => {
    positions[i * 6 + 1] = y
    positions[i * 6 + 4] = y + length[i]
  }
  for (let i = 0; i < DROPS; i++) seed(i, Math.random())

  const streaks = new BufferGeometry()
  streaks.setAttribute('position', new BufferAttribute(positions, 3))
  streaks.setAttribute('color', new BufferAttribute(colors, 3))
  const lines = new LineSegments(
    streaks,
    new LineBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false }),
  )
  lines.frustumCulled = false
  group.add(lines)

  // 落地的水圈
  const ring = new RingGeometry(0.8, 1, 20)
  ring.rotateX(-Math.PI / 2)
  const rings = new InstancedMesh(
    ring,
    new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false }),
    RIPPLES,
  )
  rings.frustumCulled = false
  rings.renderOrder = 3
  group.add(rings)
  const ripple = Array.from({ length: RIPPLES }, () => ({ x: 0, z: 0, age: Math.random(), life: 1, size: 0.1 }))
  const matrix = new Matrix4()
  const tint = new Color()
  const respawn = (item: (typeof ripple)[number]) => {
    for (let tries = 0; tries < 6; tries++) {
      item.x = MIN_X + Math.random() * (MAX_X - MIN_X)
      item.z = MIN_Z + Math.random() * (MAX_Z - MIN_Z)
      if (floorAt(item.x, item.z) === 0) break
    }
    item.age = 0
    item.life = 0.45 + Math.random() * 0.4
    item.size = 0.07 + Math.random() * 0.12
  }
  for (const item of ripple) {
    respawn(item)
    item.age = Math.random() * item.life
  }

  return {
    object: group,
    tick(dt: number) {
      const step = Math.min(dt, 0.05)
      for (let i = 0; i < DROPS; i++) {
        const y = positions[i * 6 + 1] - speed[i] * step
        if (y < floor[i]) seed(i, 1)
        else place(i, y)
      }
      streaks.attributes.position.needsUpdate = true
      streaks.attributes.color.needsUpdate = true

      ripple.forEach((item, i) => {
        item.age += step
        if (item.age > item.life) respawn(item)
        const t = item.age / item.life
        const size = item.size * (0.25 + 0.75 * t)
        matrix.makeScale(size, 1, size).setPosition(item.x, 0.03, item.z)
        rings.setMatrixAt(i, matrix)
        rings.setColorAt(i, tint.setScalar(floorAt(item.x, item.z) === 0 ? 0.3 * (1 - t) : 0))
      })
      rings.instanceMatrix.needsUpdate = true
      if (rings.instanceColor) rings.instanceColor.needsUpdate = true
    },
  }
}
