import {
  BoxGeometry,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  SRGBColorSpace,
  Vector3,
} from 'three'
import type { AABB } from '../collision'
import type { Door } from '../platforms/types'

const CX = -1.8
const CZ = -1.85
const W = 5.5
const D = 4.1
const H = 3.05

export const shopFootprint = {
  minX: CX - W / 2,
  maxX: CX + W / 2,
  minZ: CZ - D / 2,
  maxZ: CZ + D / 2,
  top: H + 0.16,
}

export function createShop(layer: number) {
  const shellLayer = layer
  const interiorLayer = layer
  const group = new Group()
  group.name = 'shop'
  group.position.set(CX, 0, CZ)
  group.updateMatrix()

  const shell = mat(0xf4e7d6)
  const stripe = mat(0x1f8f68)
  const trim = mat(0xf7f4ee)
  const dark = mat(0x24303a)
  const glass = new MeshStandardMaterial({
    color: 0xfff6e8,
    emissive: 0xffc98a,
    emissiveIntensity: 0.85,
    roughness: 0.08,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: DoubleSide,
  })
  const interiorWall = mat(0xf7f1e8)
  const floorMat = mat(0xd7c4a4)
  const shelfMat = mat(0x8d5a3c)

  const hw = W / 2
  const hd = D / 2
  const t = 0.12

  add(group, shellLayer, new BoxGeometry(W + 0.36, 0.1, D + 0.28), trim, 0, H + 0.05, 0)
  add(group, shellLayer, new BoxGeometry(W + 0.16, 0.08, D + 0.08), mat(0xd5dbe3), 0, H + 0.12, 0)
  add(group, shellLayer, new BoxGeometry(0.95, 0.38, 0.72), mat(0xd9dde2), -1.35, H + 0.36, -0.35)
  add(group, shellLayer, new BoxGeometry(0.82, 0.34, 0.64), mat(0xd9dde2), 0.15, H + 0.32, 0.45)
  add(group, shellLayer, new BoxGeometry(0.78, 0.32, 0.6), mat(0xc5cbd1), 1.25, H + 0.3, -0.2)
  add(group, shellLayer, new BoxGeometry(0.08, 0.62, 0.08), dark, 1.25, H + 0.72, -0.2)

  fascia(group, shellLayer, trim, stripe, hd)
  bandedWall(group, shellLayer, shell, stripe, -hw + t / 2, t, true, glass)
  bandedWall(group, shellLayer, shell, stripe, hw - t / 2, t, false, glass)
  backWall(group, shellLayer, shell, stripe, glass, -hd)
  frontWall(group, shellLayer, shell, stripe, glass, dark, hd, t)
  vending(group, shellLayer, hw)

  add(group, interiorLayer, new BoxGeometry(W - 0.28, 0.04, D - 0.28), floorMat, 0, 0.03, 0)
  add(group, interiorLayer, new BoxGeometry(W - 0.3, 0.06, D - 0.3), interiorWall, 0, H - 0.08, 0)
  add(group, interiorLayer, new BoxGeometry(1.5, 0.06, 0.7), lampMaterial(), 0, H - 0.16, 0.2)
  const shelf = add(group, interiorLayer, new BoxGeometry(0.42, 1.65, 2.4), shelfMat, -hw + 0.48, 0.86, -0.1)
  stock(group, interiorLayer, shelf.position.x + 0.28, -0.1)
  add(group, interiorLayer, new BoxGeometry(1.7, 0.9, 0.55), shelfMat, 0.7, 0.48, -hd + 0.55)
  stock(group, interiorLayer, 0.7, -hd + 0.9)

  const lamp = new PointLight(0xfff1d2, 5, 10, 2)
  lamp.position.set(0, H - 0.35, 0.1)
  group.add(lamp)
  const counterLamp = new PointLight(0xffd7a8, 1.2, 4.5, 2)
  counterLamp.position.set(0.8, 1.5, -hd + 0.7)
  group.add(counterLamp)

  const doorMat = new MeshStandardMaterial({
    color: 0xe7f2f8,
    emissive: 0xffd7a4,
    emissiveIntensity: 0.55,
    roughness: 0.12,
    transparent: true,
    opacity: 0.72,
  })
  const door = add(group, shellLayer, new BoxGeometry(0.86, 2.05, 0.06), doorMat, 0, 1.08, hd + 0.06)
  door.name = 'door'

  const outside = local(group, 0, 1.6, hd + 1.15)
  const inside = local(group, 0, 1.6, hd - 1.7)
  const look = local(group, 0, 1.35, -hd + 0.4)

  const solids: AABB[] = [
    {
      minX: CX - hw,
      maxX: CX + hw,
      minY: 0,
      maxY: H + 0.7,
      minZ: CZ - hd,
      maxZ: CZ + hd,
    },
    {
      minX: CX + hw,
      maxX: CX + hw + 0.7,
      minY: 0,
      maxY: 1.75,
      minZ: CZ - 0.2,
      maxZ: CZ + 0.5,
    },
  ]

  const doors: Door[] = [{ mesh: door, outside, inside, look }]
  return { object: group, solids, doors }
}

function fascia(group: Group, layer: number, trim: MeshStandardMaterial, stripe: MeshStandardMaterial, hd: number) {
  add(group, layer, new BoxGeometry(W + 0.08, 0.46, 0.16), trim, 0, 2.72, hd + 0.06)
  add(group, layer, new BoxGeometry(0.42, 0.46, 0.18), stripe, -W / 2 + 0.22, 2.72, hd + 0.08)
  add(group, layer, new BoxGeometry(0.42, 0.46, 0.18), stripe, W / 2 - 0.22, 2.72, hd + 0.08)
  const edge = mat(0xf7f4ee)
  const face = signMaterial()
  const sign = new Mesh(new BoxGeometry(2.5, 0.36, 0.04), [edge, edge, edge, edge, face, edge])
  sign.position.set(0.15, 2.72, hd + 0.14)
  sign.layers.set(layer)
  group.add(sign)
  add(group, layer, new BoxGeometry(W + 0.12, 0.07, 0.42), stripe, 0, 2.42, hd + 0.18)
}

function bandedWall(
  group: Group,
  layer: number,
  wall: MeshStandardMaterial,
  stripe: MeshStandardMaterial,
  x: number,
  t: number,
  withWindow: boolean,
  glass: MeshStandardMaterial,
) {
  if (!withWindow) {
    add(group, layer, new BoxGeometry(t, 0.95, D), wall, x, 0.48, 0)
    add(group, layer, new BoxGeometry(t, 0.12, D), stripe, x, 1.04, 0)
    add(group, layer, new BoxGeometry(t, H - 1.16, D), wall, x, 1.16 + (H - 1.16) / 2, 0)
    return
  }
  add(group, layer, new BoxGeometry(t, 0.95, D), wall, x, 0.48, 0)
  add(group, layer, new BoxGeometry(t, 0.12, D), stripe, x, 1.04, 0)
  add(group, layer, new BoxGeometry(t, H - 2.35, D), wall, x, 2.35 + (H - 2.35) / 2, 0)
  add(group, layer, new BoxGeometry(t, 1.2, 1.05), wall, x, 1.7, -D / 2 + 0.62)
  add(group, layer, new BoxGeometry(t, 1.2, 1.05), wall, x, 1.7, D / 2 - 0.62)
  add(group, layer, new BoxGeometry(0.04, 1.05, 1.7), glass, x - 0.04, 1.68, 0)
}

function backWall(
  group: Group,
  layer: number,
  wall: MeshStandardMaterial,
  stripe: MeshStandardMaterial,
  glass: MeshStandardMaterial,
  z: number,
) {
  const t = 0.12
  add(group, layer, new BoxGeometry(W, 0.95, t), wall, 0, 0.48, z)
  add(group, layer, new BoxGeometry(W, 0.12, t), stripe, 0, 1.04, z)
  add(group, layer, new BoxGeometry(W, 0.62, t), wall, 0, H - 0.31, z)
  add(group, layer, new BoxGeometry(1.15, 1.25, t), wall, -W / 2 + 0.62, 1.7, z)
  add(group, layer, new BoxGeometry(1.15, 1.25, t), wall, W / 2 - 0.62, 1.7, z)
  add(group, layer, new BoxGeometry(2.9, 1.15, 0.04), glass, 0, 1.68, z - 0.02)
  add(group, layer, new BoxGeometry(0.04, 1.15, 0.04), stripe, -1.45, 1.68, z - 0.04)
  add(group, layer, new BoxGeometry(0.04, 1.15, 0.04), stripe, 1.45, 1.68, z - 0.04)
}

function frontWall(
  group: Group,
  layer: number,
  wall: MeshStandardMaterial,
  stripe: MeshStandardMaterial,
  glass: MeshStandardMaterial,
  frame: MeshStandardMaterial,
  z: number,
  t: number,
) {
  add(group, layer, new BoxGeometry(0.42, H, t), wall, -W / 2 + 0.21, H / 2, z)
  add(group, layer, new BoxGeometry(0.42, H, t), wall, W / 2 - 0.21, H / 2, z)
  add(group, layer, new BoxGeometry(W, 0.42, t), wall, 0, H - 0.21, z)
  add(group, layer, new BoxGeometry(W, 0.1, t), stripe, 0, 0.08, z)
  pane(group, layer, glass, frame, -1.55, z)
  pane(group, layer, glass, frame, 1.55, z)
  add(group, layer, new BoxGeometry(0.08, 2.15, t), frame, -0.5, 1.12, z)
  add(group, layer, new BoxGeometry(0.08, 2.15, t), frame, 0.5, 1.12, z)
}

function pane(group: Group, layer: number, glass: MeshStandardMaterial, frame: MeshStandardMaterial, x: number, z: number) {
  add(group, layer, new BoxGeometry(1.35, 1.85, 0.04), glass, x, 1.2, z + 0.02)
  add(group, layer, new BoxGeometry(0.045, 1.85, 0.05), frame, x - 0.66, 1.2, z + 0.03)
  add(group, layer, new BoxGeometry(0.045, 1.85, 0.05), frame, x + 0.66, 1.2, z + 0.03)
  add(group, layer, new BoxGeometry(1.35, 0.045, 0.05), frame, x, 2.1, z + 0.03)
}

function add(
  group: Group,
  layer: number,
  geometry: BoxGeometry,
  material: MeshStandardMaterial,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = !material.transparent
  mesh.receiveShadow = true
  mesh.layers.set(layer)
  group.add(mesh)
  return mesh
}

function local(group: Group, x: number, y: number, z: number) {
  return new Vector3(x, y, z).applyMatrix4(group.matrix)
}

function mat(color: number, roughness = 0.86, metalness = 0) {
  return new MeshStandardMaterial({ color, roughness, metalness })
}

function signMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 160
  const context = canvas.getContext('2d')
  if (!context) return mat(0xf7f4ee)
  context.fillStyle = '#f7f4ee'
  context.fillRect(0, 0, 640, 160)
  context.fillStyle = '#f0a03a'
  context.beginPath()
  context.arc(78, 80, 28, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = '#1f8f68'
  context.font = 'bold 78px sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('小店', 340, 84)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return new MeshStandardMaterial({ map: texture, roughness: 0.6 })
}

function vending(group: Group, layer: number, hw: number) {
  const body = painted(vendingTexture())
  const box = new Mesh(new BoxGeometry(0.78, 1.82, 0.5), [body, body, mat(0x8e2424), mat(0x8e2424), body, mat(0x8e2424)])
  box.position.set(hw + 0.48, 0.91, 0.2)
  box.layers.set(layer)
  group.add(box)
}

function vendingTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const context = canvas.getContext('2d')
  if (!context) return mat(0xc43838)
  context.fillStyle = '#c43838'
  context.fillRect(0, 0, 256, 512)
  context.fillStyle = '#f4f7fb'
  context.fillRect(24, 78, 208, 360)
  const colors = ['#e36b4a', '#f2c14e', '#7eb6e0', '#8dca7a', '#f7f7f7', '#d4577a']
  let index = 0
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      context.fillStyle = colors[index % colors.length]
      context.fillRect(36 + col * 64, 96 + row * 56, 50, 42)
      index += 1
    }
  }
  context.fillStyle = '#f7f4ee'
  context.fillRect(24, 24, 208, 36)
  context.fillStyle = '#c43838'
  context.font = 'bold 22px sans-serif'
  context.textAlign = 'center'
  context.fillText('冷饮', 128, 50)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return new MeshStandardMaterial({ map: texture, roughness: 0.45 })
}

function painted(material: MeshStandardMaterial) {
  return material
}

function stock(group: Group, layer: number, x: number, z: number) {
  const colors = [0xe36b4a, 0xf2c14e, 0x7eb6e0, 0x8dca7a, 0xf7f4ee, 0xd4577a]
  for (let i = 0; i < 8; i++) {
    add(
      group,
      layer,
      new BoxGeometry(0.16, 0.22, 0.16),
      mat(colors[i % colors.length], 0.55),
      x,
      0.55 + (i % 4) * 0.28,
      z + (i < 4 ? -0.35 : 0.35),
    )
  }
}

function lampMaterial() {
  return new MeshStandardMaterial({
    color: 0xfff4df,
    emissive: 0xffe2b0,
    emissiveIntensity: 0.9,
  })
}
