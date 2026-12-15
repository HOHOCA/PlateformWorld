import { MeshStandardMaterial, NoColorSpace } from 'three'
import { FONT, seeded, texture } from '../kit'

/** 人行道和店前空地到这里为止，再往外是马路。 */
export const LOT_X = 3.4
export const LOT_Z = 2.6

/** 积水：x、z、两个半径。 */
const PUDDLES: [number, number, number, number][] = [
  [-1.9, 1.5, 0.95, 0.5],
  [-3.6, 3.5, 1.3, 0.55],
  [1.9, 4.3, 0.9, 0.4],
  [4.6, -2.6, 0.7, 1.2],
  [4.9, 1.2, 0.6, 0.9],
  [2.6, -1.5, 0.5, 0.95],
  [-5.3, -1.5, 0.35, 0.9],
  [4.5, 3.7, 0.9, 0.7],
  [-0.6, -4.72, 1.2, 0.2],
  [0.2, 3.2, 0.5, 0.3],
]

type Ctx = CanvasRenderingContext2D

/** 台面：路面标线画在颜色里，哪里湿、哪里积水画在粗糙度里。 */
export function groundMaterial() {
  const map = texture(2048, 1707, (c, w) => paintColor(c, w / 12))
  const rough = texture(1024, 853, (c, w) => paintRough(c, w / 12))
  rough.colorSpace = NoColorSpace
  return new MeshStandardMaterial({ map, roughnessMap: rough, roughness: 1, metalness: 0, envMapIntensity: 1.6 })
}

function paintColor(c: Ctx, s: number) {
  const rand = seeded(11)
  const rect = (x0: number, z0: number, x1: number, z1: number) =>
    c.fillRect((x0 + 6) * s, (z0 + 5) * s, (x1 - x0) * s, (z1 - z0) * s)
  const line = (x0: number, z0: number, x1: number, z1: number, width: number) => {
    c.lineWidth = Math.max(1, width * s)
    c.beginPath()
    c.moveTo((x0 + 6) * s, (z0 + 5) * s)
    c.lineTo((x1 + 6) * s, (z1 + 5) * s)
    c.stroke()
  }

  // 沥青
  c.fillStyle = '#1b2029'
  rect(-6, -5, 6, 5)
  for (let i = 0; i < 30000; i++) {
    c.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.14)'
    c.fillRect(rand() * 12 * s, rand() * 10 * s, 1 + rand() * 2, 1 + rand() * 2)
  }
  c.strokeStyle = 'rgba(0,0,0,0.4)'
  for (let i = 0; i < 9; i++) {
    let x = rand() > 0.5 ? -6 + rand() * 9 : 3.6 + rand() * 2.2
    let z = x > LOT_X ? -5 + rand() * 10 : 2.9 + rand() * 2
    for (let k = 0; k < 6; k++) {
      const nx = x + (rand() - 0.5) * 0.7
      const nz = z + (rand() - 0.5) * 0.5
      line(x, z, nx, nz, 0.008)
      x = nx
      z = nz
    }
  }

  // 人行道砖
  c.fillStyle = '#353c47'
  rect(-6, -5, LOT_X, LOT_Z)
  const tile = 0.4
  for (let x = -6; x < LOT_X; x += tile) {
    for (let z = -5; z < LOT_Z; z += tile) {
      const v = rand()
      c.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.08})` : `rgba(0,0,0,${(0.5 - v) * 0.2})`
      rect(x, z, Math.min(x + tile, LOT_X), Math.min(z + tile, LOT_Z))
    }
  }
  c.strokeStyle = 'rgba(8,10,14,0.6)'
  for (let x = -6; x <= LOT_X; x += tile) line(x, -5, x, LOT_Z, 0.012)
  for (let z = -5; z <= LOT_Z; z += tile) line(-6, z, LOT_X, z, 0.012)

  // 店前的水泥地
  c.fillStyle = '#3d4550'
  rect(-5.0, 0.2, 1.4, 2.1)
  c.strokeStyle = 'rgba(10,12,16,0.5)'
  for (let x = -3.4; x < 1.4; x += 1.6) line(x, 0.2, x, 2.1, 0.015)
  line(-5.0, 2.1, 1.4, 2.1, 0.02)

  // 盲道
  tactile(c, s, -6, 2.15, 3.25, 2.45)
  tactile(c, s, 2.95, -5, 3.25, 2.15)

  // 自行车位
  c.strokeStyle = 'rgba(214,220,224,0.85)'
  for (const x of [-4.75, -4.15, -3.55, -2.95]) line(x, 0.5, x, 2.0, 0.045)
  line(-4.75, 0.5, -2.95, 0.5, 0.045)

  // 马路标线
  c.fillStyle = 'rgba(214,220,224,0.92)'
  rect(-6, 2.86, 0.3, 2.93)
  rect(3.66, -5, 3.73, -0.4)
  for (let x = -5.8; x < 0; x += 1.4) rect(x, 3.78, x + 0.8, 3.86)
  for (let z = -4.8; z < -0.6; z += 1.4) rect(4.68, z, 4.76, z + 0.8)
  rect(0.25, 2.8, 0.5, 3.75)
  rect(3.6, -0.35, 4.62, -0.1)
  for (let i = 0; i < 3; i++) rect(0.8, 2.86 + i * 0.74, 2.9, 3.28 + i * 0.74)
  for (let i = 0; i < 3; i++) rect(3.68 + i * 0.76, 0.1, 4.1 + i * 0.76, 2.2)
  c.save()
  c.translate((-3.1 + 6) * s, (3.32 + 5) * s)
  c.scale(1.7, 1)
  c.font = `900 ${0.72 * s}px ${FONT}`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('慢', 0, 0)
  c.restore()

  manhole(c, s, 4.75, 3.85, 0.3)
  manhole(c, s, -0.9, 4.4, 0.27)
  grate(c, s, 1.85, 2.78, 0.5, 0.2)
  grate(c, s, 3.58, -2.2, 0.2, 0.5)

  // 磨损和脏
  for (let i = 0; i < 26000; i++) {
    c.fillStyle = rand() > 0.3 ? 'rgba(18,22,28,0.3)' : 'rgba(255,255,255,0.03)'
    c.fillRect(rand() * 12 * s, rand() * 10 * s, 1 + rand() * 3, 1 + rand() * 3)
  }
  for (const [x, z, rx, rz] of PUDDLES) blob(c, s, x, z, rx * 1.15, rz * 1.15, 'rgba(5,8,15,0.62)', 'rgba(5,8,15,0)')
}

function paintRough(c: Ctx, s: number) {
  const rand = seeded(23)
  const rect = (x0: number, z0: number, x1: number, z1: number) =>
    c.fillRect((x0 + 6) * s, (z0 + 5) * s, (x1 - x0) * s, (z1 - z0) * s)
  c.fillStyle = 'rgb(138,138,138)'
  rect(-6, -5, 6, 5)
  c.fillStyle = 'rgb(118,118,118)'
  rect(-6, -5, LOT_X, LOT_Z)
  c.fillStyle = 'rgb(98,98,98)'
  rect(-5.0, 0.2, 1.4, 2.1)
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = rand() > 0.5 ? 'rgba(40,40,40,0.5)' : 'rgba(190,190,190,0.35)'
    c.fillRect(rand() * 12 * s, rand() * 10 * s, 1 + rand() * 3, 1 + rand() * 3)
  }
  for (const [x, z, rx, rz] of PUDDLES) blob(c, s, x, z, rx, rz, 'rgba(10,10,10,1)', 'rgba(10,10,10,0)')
}

function tactile(c: Ctx, s: number, x0: number, z0: number, x1: number, z1: number) {
  c.fillStyle = '#b3862a'
  c.fillRect((x0 + 6) * s, (z0 + 5) * s, (x1 - x0) * s, (z1 - z0) * s)
  c.fillStyle = 'rgba(255,226,150,0.55)'
  for (let x = x0 + 0.04; x < x1; x += 0.075) {
    for (let z = z0 + 0.04; z < z1; z += 0.075) {
      c.beginPath()
      c.arc((x + 6) * s, (z + 5) * s, 0.017 * s, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.strokeStyle = 'rgba(40,28,6,0.5)'
  c.lineWidth = 1.5
  c.strokeRect((x0 + 6) * s, (z0 + 5) * s, (x1 - x0) * s, (z1 - z0) * s)
}

function manhole(c: Ctx, s: number, x: number, z: number, r: number) {
  const cx = (x + 6) * s
  const cy = (z + 5) * s
  c.fillStyle = '#272c34'
  c.beginPath()
  c.arc(cx, cy, r * s, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#49515b'
  c.lineWidth = 3
  for (const k of [1, 0.72, 0.4]) {
    c.beginPath()
    c.arc(cx, cy, r * s * k, 0, Math.PI * 2)
    c.stroke()
  }
  c.lineWidth = 2
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    c.beginPath()
    c.moveTo(cx + Math.cos(a) * r * s * 0.4, cy + Math.sin(a) * r * s * 0.4)
    c.lineTo(cx + Math.cos(a) * r * s * 0.72, cy + Math.sin(a) * r * s * 0.72)
    c.stroke()
  }
}

function grate(c: Ctx, s: number, x: number, z: number, w: number, d: number) {
  c.fillStyle = '#101319'
  c.fillRect((x + 6) * s, (z + 5) * s, w * s, d * s)
  c.fillStyle = '#414955'
  const along = w > d
  const count = 8
  for (let i = 0; i < count; i++) {
    if (along) c.fillRect((x + (w * (i + 0.2)) / count + 6) * s, (z + 5) * s, (w * 0.5 * s) / count, d * s)
    else c.fillRect((x + 6) * s, (z + (d * (i + 0.2)) / count + 5) * s, w * s, (d * 0.5 * s) / count)
  }
}

function blob(c: Ctx, s: number, x: number, z: number, rx: number, rz: number, inner: string, outer: string) {
  c.save()
  c.translate((x + 6) * s, (z + 5) * s)
  c.scale(rx * s, rz * s)
  const fade = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  fade.addColorStop(0, inner)
  fade.addColorStop(0.62, inner)
  fade.addColorStop(1, outer)
  c.fillStyle = fade
  c.beginPath()
  c.arc(0, 0, 1, 0, Math.PI * 2)
  c.fill()
  c.restore()
}
