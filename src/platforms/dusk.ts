import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
} from 'three'
import type { AABB } from '../collision'
import { FONT, box, faced, finish, mat, mesh, rbox, texture } from '../kit'
import { LOT_X, LOT_Z, groundMaterial } from './ground'
import { addPoles } from './poles'
import { addProps } from './props'
import { createRain } from './rain'
import type { Cover, PlatformBuild } from './types'

const WIDTH = 12
const DEPTH = 10
const BOTTOM = -0.95

export const duskSlab = { x: 0, z: 0, width: WIDTH, depth: DEPTH, topY: 0 }

/** 第一座台子：下着雨的傍晚。楼由登记处放上来，covers 是楼顶这类挡雨的地方。 */
export function createDuskPlatform(layer: number, covers: Cover[]): PlatformBuild {
  const group = new Group()
  group.name = 'dusk'
  const solids: AABB[] = [
    { minX: -WIDTH / 2, maxX: WIDTH / 2, minY: BOTTOM, maxY: 0.02, minZ: -DEPTH / 2, maxZ: DEPTH / 2 },
  ]

  base(group)
  curbs(group)
  sky(group)
  addPoles(group, solids)
  addProps(group, solids)
  const rain = createRain([...covers, { minX: 1.7, maxX: 3.3, minZ: -4.8, maxZ: -3.4, top: 3.2 }])
  group.add(rain.object)

  finish(group, layer)
  return { id: 'dusk', layer, object: group, solids, doors: [], tick: rain.tick }
}

/** 底座：深色台板、一圈金线、收进去的底，正面一块铭牌。 */
function base(g: Group) {
  rbox(g, WIDTH + 0.04, 0.34, DEPTH + 0.04, 0.03, 0, -0.172, 0, mat(0x171c26, 0.55, 0.1), false)
  const top = new PlaneGeometry(WIDTH, DEPTH)
  top.rotateX(-Math.PI / 2)
  mesh(g, top, groundMaterial(), 0, 0.002, 0, false)
  box(g, WIDTH + 0.09, 0.036, DEPTH + 0.09, 0, -0.36, 0, mat(0xc9a24b, 0.32, 0.85), false)
  rbox(g, WIDTH - 0.24, 0.52, DEPTH - 0.24, 0.04, 0, -0.64, 0, mat(0x0f131a, 0.6, 0.1), false)
  box(g, WIDTH - 1.2, 0.06, DEPTH - 1.2, 0, -0.92, 0, mat(0x1b212b, 0.7), false)

  const label = texture(512, 64, (c, w, h) => {
    c.fillStyle = '#b8923f'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#6f5622'
    c.lineWidth = 4
    c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#3a2c10'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `700 30px ${FONT}`
    c.fillText('No.01  傍晚 · 雨  小店', w / 2, h / 2 + 2)
  })
  const brass = mat(0xb8923f, 0.35, 0.8)
  const face = mat(0xffffff, 0.35, 0.7).clone()
  face.map = label
  mesh(g, new BoxGeometry(2.1, 0.26, 0.02), faced(brass, face, 4), -3.5, -0.64, DEPTH / 2 - 0.11, false)
}

/** 人行道边的路缘石，过街的地方压低。 */
function curbs(g: Group) {
  const stone = mat(0x8d939b, 0.75)
  const stoneAt = (x: number, z: number, w: number, d: number, low: boolean) => {
    const h = low ? 0.03 : 0.1
    rbox(g, w, h, d, low ? 0.012 : 0.03, x, h / 2, z, stone, !low)
  }
  for (let x = -6; x < LOT_X; x += 0.94) {
    const end = Math.min(x + 0.92, LOT_X + 0.16)
    const middle = (x + end) / 2
    stoneAt(middle, LOT_Z + 0.08, end - x, 0.16, middle > 0.7 && middle < 3.0)
  }
  for (let z = -5; z < LOT_Z; z += 0.94) {
    const end = Math.min(z + 0.92, LOT_Z)
    const middle = (z + end) / 2
    stoneAt(LOT_X + 0.08, middle, 0.16, end - z, middle > 0.0 && middle < 2.3)
  }
}

/** 这座台子自己的天光：傍晚剩下的一点暖色、偏紫的天、月亮。 */
function sky(g: Group) {
  g.add(new HemisphereLight(0x6f78c8, 0x3a2a26, 0.5))

  const moonlight = new DirectionalLight(0xa9b8ff, 1.25)
  moonlight.position.set(-5.5, 13, -7.5)
  moonlight.castShadow = true
  moonlight.shadow.mapSize.set(2048, 2048)
  moonlight.shadow.camera.left = -9.5
  moonlight.shadow.camera.right = 9.5
  moonlight.shadow.camera.top = 9.5
  moonlight.shadow.camera.bottom = -9.5
  moonlight.shadow.camera.near = 1
  moonlight.shadow.camera.far = 40
  moonlight.shadow.bias = -0.0004
  moonlight.shadow.normalBias = 0.03
  g.add(moonlight, moonlight.target)

  const afterglow = new DirectionalLight(0xff8e6b, 0.6)
  afterglow.position.set(-12, 3.2, 3)
  afterglow.castShadow = true
  afterglow.shadow.mapSize.set(1024, 1024)
  afterglow.shadow.camera.left = -9
  afterglow.shadow.camera.right = 9
  afterglow.shadow.camera.top = 9
  afterglow.shadow.camera.bottom = -9
  afterglow.shadow.camera.near = 1
  afterglow.shadow.camera.far = 40
  afterglow.shadow.bias = -0.0006
  afterglow.shadow.normalBias = 0.03
  g.add(afterglow, afterglow.target)

  const face = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#fff3d4'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(214,190,140,0.5)'
    for (const [x, y, r] of [
      [70, 90, 30],
      [150, 60, 18],
      [170, 150, 36],
      [90, 180, 20],
      [215, 100, 14],
    ]) {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
  })
  mesh(
    g,
    new SphereGeometry(0.62, 32, 20),
    new MeshBasicMaterial({ map: face, color: new Color(0xffffff).multiplyScalar(1.7) }),
    -2.6,
    8.3,
    -4.3,
    false,
  ).receiveShadow = false

  const halo = new Sprite(
    new SpriteMaterial({
      map: texture(128, 128, (c) => {
        const fade = c.createRadialGradient(64, 64, 8, 64, 64, 64)
        fade.addColorStop(0, 'rgba(255,236,190,0.55)')
        fade.addColorStop(0.35, 'rgba(180,170,220,0.16)')
        fade.addColorStop(1, 'rgba(0,0,0,0)')
        c.fillStyle = fade
        c.fillRect(0, 0, 128, 128)
      }),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  )
  halo.position.set(-2.6, 8.3, -4.3)
  halo.scale.setScalar(4.6)
  g.add(halo)
}
