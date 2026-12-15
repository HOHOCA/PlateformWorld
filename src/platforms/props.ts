import {
  BoxGeometry,
  Group,
  IcosahedronGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  type Object3D,
} from 'three'
import type { AABB } from '../collision'
import { FONT, box, cyl, decal, faced, lit, litTex, mat, mesh, poster, rbox, roundRect, texture, tube, type P3 } from '../kit'

type Ctx = CanvasRenderingContext2D

/** 店外的街道小物件。位置都是台子上的米。 */
export function addProps(g: Group, solids: AABB[]) {
  streetLamp(g, 2.8, 1.75, solids)
  signPost(g, -5.05, 2.0, 0.5, parkingSign)
  signPost(g, 3.12, -0.75, 0.62, yieldSign)
  hoop(g, -0.55, 2.0)
  hoop(g, 0.35, 2.0)
  cone(g, 2.2, 2.05)
  bicycle(g, -4.45, 1.25, 0xc2453b, 0.1)
  bicycle(g, -3.85, 1.32, 0x3f7fb8, 0.085)
  tree(g, 2.45, -4.1, solids)
  plant(g, -4.8, 0.5)
  plant(g, 1.2, 0.5)
  doormat(g, -1.8, 0.66)
  board(g, 0.4, 1.1, -0.4)
  umbrellas(g, -0.72, 0.44)
}

function streetLamp(g: Group, x: number, z: number, solids: AABB[]) {
  const steel = mat(0x39424a, 0.45, 0.6)
  cyl(g, 0.1, 0.13, 0.35, x, 0.175, z, steel)
  cyl(g, 0.05, 0.07, 4.2, x, 2.45, z, steel, 12)
  tube(g, [x, 4.5, z], [x + 0.5, 4.66, z + 0.42], 0.03, steel)
  const head = new Group()
  head.position.set(x + 0.64, 4.66, z + 0.54)
  head.rotation.y = -Math.atan2(0.42, 0.5)
  g.add(head)
  rbox(head, 0.58, 0.08, 0.2, 0.03, 0, 0, 0, steel)
  box(head, 0.44, 0.015, 0.14, 0, -0.046, 0, lit(0xffe2b4, 5), false)

  const beam = new SpotLight(0xffd9a8, 95, 12, 1.0, 0.75, 2)
  beam.position.set(x + 0.64, 4.6, z + 0.54)
  beam.target.position.set(x + 0.8, 0, z + 0.68)
  beam.castShadow = true
  beam.shadow.mapSize.set(1024, 1024)
  beam.shadow.bias = -0.0008
  beam.shadow.normalBias = 0.02
  g.add(beam, beam.target)
  decal(g, '#ffb463', 5.5, 5.5, x + 0.8, z + 0.68, 0.2)

  // 路牌
  const name = texture(512, 140, (c, w, h) => {
    c.fillStyle = '#1f4fa0'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#ffffff'
    c.lineWidth = 6
    c.strokeRect(8, 8, w - 16, h - 16)
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `900 62px ${FONT}`
    c.fillText('黄昏路', w / 2, h * 0.42)
    c.font = `700 22px ${FONT}`
    c.fillText('HUANGHUN  RD', w / 2, h * 0.78)
  })
  const blue = mat(0x1f4fa0, 0.5)
  mesh(g, new BoxGeometry(0.95, 0.26, 0.02), faced(blue, litTex(name, 0.35), 4), x + 0.56, 2.75, z, false)
  box(g, 0.14, 0.05, 0.05, x + 0.07, 2.82, z, steel, false)
  box(g, 0.14, 0.05, 0.05, x + 0.07, 2.68, z, steel, false)
  plate(g, x, 3.3, z + 0.075, 0.46, noParkingSign)

  solids.push({ minX: x - 0.12, maxX: x + 0.12, minY: 0, maxY: 4.7, minZ: z - 0.12, maxZ: z + 0.12 })
}

function signPost(g: Group, x: number, z: number, size: number, paint: (c: Ctx, s: number, back: boolean) => void) {
  const steel = mat(0xb7bec4, 0.4, 0.7)
  cyl(g, 0.03, 0.03, 2.7, x, 1.35, z, steel, 10)
  cyl(g, 0.06, 0.06, 0.02, x, 0.01, z, steel, 10, false)
  plate(g, x, 2.35, z + 0.045, size, paint)
}

/** 一块有正反面的路牌，朝南。 */
function plate(g: Object3D, x: number, y: number, z: number, size: number, paint: (c: Ctx, s: number, back: boolean) => void) {
  const front = texture(256, 256, (c, w) => paint(c, w, false))
  const back = texture(256, 256, (c, w) => paint(c, w, true))
  mesh(
    g,
    new PlaneGeometry(size, size),
    new MeshStandardMaterial({ map: front, emissiveMap: front, emissive: 0xffffff, emissiveIntensity: 0.3, alphaTest: 0.5, roughness: 0.5 }),
    x,
    y,
    z,
  )
  const rear = mesh(
    g,
    new PlaneGeometry(size, size),
    new MeshStandardMaterial({ map: back, alphaTest: 0.5, roughness: 0.5, metalness: 0.4 }),
    x,
    y,
    z - 0.004,
  )
  rear.rotation.y = Math.PI
}

function parkingSign(c: Ctx, s: number, back: boolean) {
  roundRect(c, 14, 14, s - 28, s - 28, 26)
  c.fillStyle = back ? '#8f979e' : '#ffffff'
  c.fill()
  if (back) return
  roundRect(c, 26, 26, s - 52, s - 52, 18)
  c.fillStyle = '#1f5fc4'
  c.fill()
  c.fillStyle = '#ffffff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `900 168px ${FONT}`
  c.fillText('P', s / 2, s / 2 + 8)
}

function yieldSign(c: Ctx, s: number, back: boolean) {
  const triangle = (inset: number) => {
    c.beginPath()
    c.moveTo(inset, 24 + inset * 0.6)
    c.lineTo(s - inset, 24 + inset * 0.6)
    c.lineTo(s / 2, s - 14 - inset * 1.2)
    c.closePath()
  }
  triangle(8)
  c.fillStyle = back ? '#8f979e' : '#d5352b'
  c.fill()
  if (back) return
  triangle(38)
  c.fillStyle = '#ffffff'
  c.fill()
  c.fillStyle = '#16181b'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = `900 82px ${FONT}`
  c.fillText('让', s / 2, s * 0.4)
}

function noParkingSign(c: Ctx, s: number, back: boolean) {
  c.beginPath()
  c.arc(s / 2, s / 2, s / 2 - 8, 0, Math.PI * 2)
  c.fillStyle = back ? '#8f979e' : '#d5352b'
  c.fill()
  if (back) return
  c.beginPath()
  c.arc(s / 2, s / 2, s / 2 - 36, 0, Math.PI * 2)
  c.fillStyle = '#1f5fc4'
  c.fill()
  c.strokeStyle = '#d5352b'
  c.lineWidth = 26
  c.beginPath()
  c.moveTo(s * 0.24, s * 0.24)
  c.lineTo(s * 0.76, s * 0.76)
  c.stroke()
}

/** 店前挡车的 U 形钢管。 */
function hoop(g: Group, x: number, z: number) {
  const steel = mat(0xcfd5da, 0.3, 0.85)
  const red = mat(0xd8372e, 0.4)
  const half = 0.35
  for (const side of [-1, 1]) {
    tube(g, [x + side * half, 0, z], [x + side * half, 0.72, z], 0.03, steel)
    mesh(g, new SphereGeometry(0.03, 10, 8), steel, x + side * half, 0.72, z, false)
    cyl(g, 0.034, 0.034, 0.09, x + side * half, 0.5, z, red, 10, false)
    cyl(g, 0.06, 0.06, 0.014, x + side * half, 0.008, z, steel, 10, false)
  }
  tube(g, [x - half, 0.72, z], [x + half, 0.72, z], 0.03, steel)
  tube(g, [x - half, 0.36, z], [x + half, 0.36, z], 0.018, steel)
}

function cone(g: Group, x: number, z: number) {
  const orange = mat(0xf26a1b, 0.55)
  const white = mat(0xf2f2ee, 0.5)
  box(g, 0.34, 0.03, 0.34, x, 0.015, z, mat(0xc9530f, 0.6))
  cyl(g, 0.025, 0.14, 0.5, x, 0.28, z, orange, 16)
  const radius = (y: number) => 0.14 - ((y - 0.03) / 0.5) * 0.115 + 0.003
  for (const [low, high] of [
    [0.16, 0.24],
    [0.32, 0.39],
  ]) {
    cyl(g, radius(high), radius(low), high - low, x, (low + high) / 2, z, white, 16, false)
  }
}

/** 带车筐的城市自行车，车头朝店，靠脚撑歪着。 */
function bicycle(g: Group, x: number, z: number, color: number, lean: number) {
  const turn = new Group()
  turn.position.set(x, 0, z)
  turn.rotation.y = Math.PI / 2
  g.add(turn)
  const bike = new Group()
  bike.rotation.x = lean
  turn.add(bike)

  const paint = mat(color, 0.4, 0.3)
  const chrome = mat(0xc9cfd4, 0.3, 0.85)
  const rubber = mat(0x15171a, 0.9)
  const wire = mat(0x4a5057, 0.5, 0.6)
  const hub = 0.335
  const rear: P3 = [-0.52, hub, 0]
  const front: P3 = [0.52, hub, 0]
  const crank: P3 = [-0.1, 0.3, 0]
  const seat: P3 = [-0.22, 0.78, 0]
  const headTop: P3 = [0.36, 0.82, 0]
  const headLow: P3 = [0.4, 0.62, 0]

  for (const wheel of [rear, front]) {
    mesh(bike, new TorusGeometry(0.31, 0.022, 8, 30), rubber, wheel[0], wheel[1], 0)
    mesh(bike, new TorusGeometry(0.285, 0.008, 6, 30), chrome, wheel[0], wheel[1], 0, false)
    for (let i = 0; i < 4; i++) {
      const spoke = box(bike, 0.57, 0.004, 0.004, wheel[0], wheel[1], 0, chrome, false)
      spoke.rotation.z = (i * Math.PI) / 4
    }
    tube(bike, [wheel[0], wheel[1], -0.05], [wheel[0], wheel[1], 0.05], 0.022, chrome, 8, false)
    const guard = new TorusGeometry(0.35, 0.008, 6, 18, Math.PI * 0.85)
    guard.scale(1, 1, 4.5)
    const fender = mesh(bike, guard, chrome, wheel[0], wheel[1], 0, false)
    fender.rotation.z = wheel === rear ? Math.PI * 0.2 : Math.PI * 0.02
  }

  tube(bike, rear, crank, 0.014, paint)
  tube(bike, rear, seat, 0.012, paint)
  tube(bike, crank, seat, 0.018, paint)
  tube(bike, crank, headLow, 0.02, paint)
  tube(bike, [-0.17, 0.58, 0], [0.37, 0.76, 0], 0.016, paint)
  tube(bike, headLow, headTop, 0.024, paint)
  tube(bike, headLow, front, 0.014, chrome)
  tube(bike, seat, [-0.25, 0.92, 0], 0.012, chrome, 8, false)
  rbox(bike, 0.27, 0.06, 0.17, 0.028, -0.27, 0.95, 0, mat(0x3a2a20, 0.7))
  tube(bike, headTop, [0.33, 1.02, 0], 0.012, chrome, 8, false)
  tube(bike, [0.33, 1.02, -0.2], [0.33, 1.02, 0.2], 0.011, chrome, 8, false)
  for (const side of [-1, 1]) {
    tube(bike, [0.33, 1.02, side * 0.2], [0.2, 1.03, side * 0.27], 0.011, chrome, 8, false)
    tube(bike, [0.2, 1.03, side * 0.27], [0.1, 1.03, side * 0.27], 0.015, rubber, 8, false)
  }

  // 车筐
  const top = 0.92
  const low = 0.7
  const ring = (y: number, hx: number, hz: number, cx: number) => {
    tube(bike, [cx - hx, y, -hz], [cx + hx, y, -hz], 0.006, wire, 4, false)
    tube(bike, [cx - hx, y, hz], [cx + hx, y, hz], 0.006, wire, 4, false)
    tube(bike, [cx - hx, y, -hz], [cx - hx, y, hz], 0.006, wire, 4, false)
    tube(bike, [cx + hx, y, -hz], [cx + hx, y, hz], 0.006, wire, 4, false)
  }
  ring(top, 0.15, 0.18, 0.66)
  ring((top + low) / 2, 0.135, 0.165, 0.66)
  ring(low, 0.12, 0.15, 0.66)
  for (const sx of [-1, 0, 1]) {
    for (const sz of [-1, 1]) {
      tube(bike, [0.66 + sx * 0.15, top, sz * 0.18], [0.66 + sx * 0.12, low, sz * 0.15], 0.005, wire, 4, false)
    }
  }
  for (const sz of [-0.5, 0, 0.5]) {
    for (const sx of [-1, 1]) {
      tube(bike, [0.66 + sx * 0.15, top, sz * 0.36], [0.66 + sx * 0.12, low, sz * 0.3], 0.005, wire, 4, false)
    }
    tube(bike, [0.54, low, sz * 0.3], [0.78, low, sz * 0.3], 0.005, wire, 4, false)
  }
  tube(bike, front, [0.6, low, 0], 0.008, chrome, 6, false)
  box(bike, 0.06, 0.05, 0.05, 0.5, 0.66, 0, lit(0xfff0c8, 0.6), false)

  // 后座、链罩、脚踏、脚撑
  box(bike, 0.36, 0.014, 0.14, -0.58, 0.7, 0, chrome)
  tube(bike, rear, [-0.72, 0.69, 0], 0.008, chrome, 6, false)
  box(bike, 0.03, 0.04, 0.05, -0.77, 0.66, 0, mat(0xc2281f, 0.4), false)
  box(bike, 0.44, 0.09, 0.016, -0.3, 0.33, 0.055, chrome)
  tube(bike, [-0.1, 0.3, -0.07], [-0.1, 0.3, 0.07], 0.05, chrome, 12, false)
  box(bike, 0.09, 0.02, 0.07, 0.03, 0.25, 0.11, rubber, false)
  box(bike, 0.09, 0.02, 0.07, -0.23, 0.35, -0.11, rubber, false)
  tube(bike, [-0.42, 0.31, 0.05], [-0.5, 0.0, 0.17], 0.01, chrome, 6, false)
}

function tree(g: Group, x: number, z: number, solids: AABB[]) {
  const stone = mat(0x8d939b, 0.8)
  box(g, 1.0, 0.03, 1.0, x, 0.017, z, mat(0x2a2118, 1), false)
  for (const side of [-1, 1]) {
    box(g, 1.12, 0.08, 0.07, x, 0.04, z + side * 0.53, stone)
    box(g, 0.07, 0.08, 1.0, x + side * 0.525, 0.04, z, stone)
  }
  const bark = mat(0x4a3526, 0.95)
  cyl(g, 0.07, 0.11, 1.7, x, 0.85, z, bark, 10)
  tube(g, [x, 1.5, z], [x + 0.45, 2.05, z + 0.15], 0.04, bark)
  tube(g, [x, 1.4, z], [x - 0.4, 2.0, z - 0.2], 0.04, bark)
  const leaf = (color: number) => new MeshStandardMaterial({ color, roughness: 0.9, flatShading: true })
  const crown: [number, number, number, number, number][] = [
    [0, 2.35, 0, 0.82, 0x2f6b46],
    [0.5, 2.05, 0.22, 0.56, 0x3a7d52],
    [-0.45, 2.1, -0.25, 0.6, 0x275a3c],
    [0.1, 2.9, -0.1, 0.5, 0x3a7d52],
    [-0.2, 2.5, 0.4, 0.45, 0x2f6b46],
  ]
  for (const [dx, y, dz, r, color] of crown) mesh(g, new IcosahedronGeometry(r, 1), leaf(color), x + dx, y, z + dz)
  mesh(g, new IcosahedronGeometry(0.26, 1), leaf(0x2f6b46), x + 0.28, 0.2, z + 0.25)
  mesh(g, new IcosahedronGeometry(0.2, 1), leaf(0x3a7d52), x - 0.3, 0.16, z + 0.3)
  solids.push({ minX: x - 0.14, maxX: x + 0.14, minY: 0, maxY: 1.7, minZ: z - 0.14, maxZ: z + 0.14 })
  solids.push({ minX: x - 0.75, maxX: x + 0.85, minY: 1.6, maxY: 3.3, minZ: z - 0.7, maxZ: z + 0.7 })
}

function plant(g: Group, x: number, z: number) {
  cyl(g, 0.17, 0.12, 0.28, x, 0.14, z, mat(0x9a5a3c, 0.8), 14)
  cyl(g, 0.185, 0.185, 0.03, x, 0.28, z, mat(0x8a4f34, 0.8), 14, false)
  const leaf = (color: number) => new MeshStandardMaterial({ color, roughness: 0.85, flatShading: true })
  mesh(g, new IcosahedronGeometry(0.2, 1), leaf(0x2f7a4c), x, 0.5, z)
  mesh(g, new IcosahedronGeometry(0.15, 1), leaf(0x3f8f5c), x + 0.1, 0.66, z - 0.04)
  mesh(g, new IcosahedronGeometry(0.13, 1), leaf(0x2a6b43), x - 0.11, 0.62, z + 0.06)
}

function doormat(g: Group, x: number, z: number) {
  box(g, 1.5, 0.016, 0.72, x, 0.011, z, mat(0x173a30, 1), false)
  box(g, 1.34, 0.018, 0.56, x, 0.012, z, mat(0x24614d, 1), false)
}

/** 门口的折叠立牌。 */
function board(g: Group, x: number, z: number, turn: number) {
  const holder = new Group()
  holder.position.set(x, 0, z)
  holder.rotation.y = turn
  g.add(holder)
  const wood = mat(0x6b4a33, 0.8)
  const front = litTex(poster('关东煮', '¥3 起', '#e0473c', '#fff6e0'), 0.3)
  const rear = litTex(poster('热咖啡', '¥9.9', '#2c5f4f', '#fff6e0'), 0.3)
  const a = mesh(holder, new BoxGeometry(0.5, 0.82, 0.025), faced(wood, front, 4), 0, 0.4, 0.1)
  a.rotation.x = -0.22
  const b = mesh(holder, new BoxGeometry(0.5, 0.82, 0.025), faced(wood, rear, 5), 0, 0.4, -0.1)
  b.rotation.x = 0.22
}

/** 伞架和三把收起来的伞。 */
function umbrellas(g: Group, x: number, z: number) {
  const steel = mat(0x4a5057, 0.4, 0.7)
  box(g, 0.42, 0.02, 0.28, x, 0.012, z, mat(0x22272c, 0.7), false)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) tube(g, [x + sx * 0.2, 0, z + sz * 0.13], [x + sx * 0.2, 0.48, z + sz * 0.13], 0.009, steel, 5, false)
  }
  for (const y of [0.26, 0.48]) {
    for (const sz of [-1, 1]) tube(g, [x - 0.2, y, z + sz * 0.13], [x + 0.2, y, z + sz * 0.13], 0.008, steel, 5, false)
    for (const sx of [-1, 1]) tube(g, [x + sx * 0.2, y, z - 0.13], [x + sx * 0.2, y, z + 0.13], 0.008, steel, 5, false)
  }
  const colors = [0xe9f1f5, 0x1f3a6b, 0xf2c14e]
  colors.forEach((color, i) => {
    const ux = x - 0.12 + i * 0.12
    const uz = z + (i % 2 ? 0.04 : -0.04)
    cyl(g, 0.034, 0.012, 0.6, ux, 0.34, uz, mat(color, 0.6), 10)
    tube(g, [ux, 0.64, uz], [ux, 0.8, uz], 0.008, mat(0x2a2f34, 0.5), 5, false)
    const hook = mesh(g, new TorusGeometry(0.035, 0.008, 6, 12, Math.PI), mat(0x2a2f34, 0.5), ux + 0.035, 0.8, uz, false)
    hook.rotation.y = i * 0.6
  })
}
