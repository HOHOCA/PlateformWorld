import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  RepeatWrapping,
  TubeGeometry,
  Vector3,
} from 'three'
import type { AABB } from '../collision'
import { box, cyl, mat, mesh, texture, tube, type P3 } from '../kit'

interface Arm {
  y: number
  axis: 'x' | 'z'
  /** 横担的中心离杆多远，朝台子里面偏，不伸出台子边。 */
  offset: number
  width: number
  count: number
}

interface PoleOptions {
  arms: Arm[]
  can?: boolean
}

/** 三根电线杆沿着后边和西边，电线从屋后绕过，再各拉一根线进店。 */
export function addPoles(g: Group, solids: AABB[]) {
  const back = pole(g, solids, -5.5, -4.55, {
    arms: [
      { y: 6.75, axis: 'z', offset: 0.45, width: 1.5, count: 3 },
      { y: 6.25, axis: 'x', offset: 0.5, width: 1.1, count: 2 },
    ],
    can: true,
  })
  const east = pole(g, solids, 3.15, -4.7, { arms: [{ y: 6.75, axis: 'z', offset: 0.5, width: 1.5, count: 3 }] })
  const front = pole(g, solids, -5.55, 1.85, { arms: [{ y: 6.25, axis: 'x', offset: 0.5, width: 1.1, count: 2 }] })

  back[0].forEach((from, i) => wire(g, from, east[0][i], 0.5))
  back[1].forEach((from, i) => wire(g, from, front[0][i], 0.42))
  wire(g, [-5.4, 5.4, -4.55], [3.05, 5.4, -4.7], 0.6, 0.02)
  wire(g, [-5.5, 5.15, -4.45], [-5.55, 5.15, 1.75], 0.5, 0.02)
  wire(g, east[0][1], [0.9, 3.22, -3.85], 0.3, 0.009)
  wire(g, [-5.55, 5.15, 1.75], [-4.5, 3.22, 0.15], 0.22, 0.009)
}

function pole(g: Group, solids: AABB[], x: number, z: number, options: PoleOptions) {
  const concrete = mat(0x7f858c, 0.9)
  const steel = mat(0x596169, 0.5, 0.5)
  const porcelain = mat(0xe8e6df, 0.35)
  cyl(g, 0.085, 0.13, 7.1, x, 3.55, z, concrete, 14)
  cyl(g, 0.092, 0.092, 0.03, x, 7.115, z, steel, 14, false)
  mesh(g, new CylinderGeometry(0.128, 0.134, 0.9, 16, 1, true), hazard(), x, 0.8, z, false)
  box(g, 0.13, 0.2, 0.012, x, 1.75, z + 0.125, mat(0xf2f2ee, 0.5), false)
  box(g, 0.13, 0.05, 0.014, x, 1.82, z + 0.125, mat(0x2a5fb0, 0.5), false)
  for (let i = 0; i < 11; i++) {
    const y = 2.1 + i * 0.42
    const side = i % 2 ? 1 : -1
    tube(g, [x, y, z], [x + side * 0.19, y, z], 0.008, steel, 5, false)
  }

  const points: P3[][] = []
  for (const arm of options.arms) {
    const ax = arm.axis === 'x' ? 1 : 0
    const az = arm.axis === 'z' ? 1 : 0
    const cx = x + ax * arm.offset
    const cz = z + az * arm.offset
    box(g, ax ? arm.width : 0.07, 0.07, az ? arm.width : 0.07, cx, arm.y, cz, steel)
    const reach = arm.offset + arm.width * 0.3
    tube(g, [x, arm.y - 0.5, z], [x + ax * reach, arm.y - 0.03, z + az * reach], 0.012, steel, 6, false)
    const row: P3[] = []
    for (let i = 0; i < arm.count; i++) {
      const t = (i / (arm.count - 1) - 0.5) * (arm.width - 0.2)
      const px = cx + ax * t
      const pz = cz + az * t
      cyl(g, 0.05, 0.05, 0.02, px, arm.y + 0.06, pz, porcelain, 10, false)
      cyl(g, 0.028, 0.045, 0.13, px, arm.y + 0.12, pz, porcelain, 10, false)
      row.push([px, arm.y + 0.19, pz])
    }
    points.push(row)
  }

  if (options.can) {
    const grey = mat(0x8c949b, 0.5, 0.4)
    box(g, 0.3, 0.05, 0.05, x + 0.2, 5.75, z, steel, false)
    cyl(g, 0.2, 0.2, 0.55, x + 0.36, 5.7, z, grey, 18)
    cyl(g, 0.21, 0.21, 0.03, x + 0.36, 5.99, z, steel, 18, false)
    for (const side of [-1, 1]) {
      cyl(g, 0.022, 0.035, 0.12, x + 0.36, 6.06, z + side * 0.09, porcelain, 8, false)
      tube(g, [x + 0.36, 6.12, z + side * 0.09], [x + 0.2, 6.72, z + 0.25 + side * 0.2], 0.006, mat(0x14171b, 0.6), 4, false)
    }
  }

  solids.push({ minX: x - 0.16, maxX: x + 0.16, minY: 0, maxY: 7.1, minZ: z - 0.16, maxZ: z + 0.16 })
  return points
}

function wire(g: Group, a: P3, b: P3, sag: number, radius = 0.012) {
  const from = new Vector3(...a)
  const to = new Vector3(...b)
  const middle = from.clone().lerp(to, 0.5)
  middle.y -= sag * 2
  const item = new Mesh(
    new TubeGeometry(new QuadraticBezierCurve3(from, middle, to), 28, radius, 5),
    mat(0x14171b, 0.55, 0.2),
  )
  item.receiveShadow = false
  g.add(item)
}

let stripes: MeshStandardMaterial | undefined

/** 杆脚的黄黑警示带。 */
function hazard() {
  if (stripes) return stripes
  const map = texture(128, 128, (c, w, h) => {
    c.fillStyle = '#e8b62c'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#17191c'
    for (let i = -2; i < 4; i++) {
      c.beginPath()
      c.moveTo(i * 64, h)
      c.lineTo(i * 64 + 32, h)
      c.lineTo(i * 64 + 32 + 64, 0)
      c.lineTo(i * 64 + 64, 0)
      c.closePath()
      c.fill()
    }
  })
  map.wrapS = RepeatWrapping
  map.repeat.set(3, 1)
  stripes = new MeshStandardMaterial({ map, roughness: 0.6 })
  return stripes
}
