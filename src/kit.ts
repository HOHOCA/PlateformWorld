import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
export type P3 = [number, number, number]
type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void

const UP = new Vector3(0, 1, 0)
const shared = new Map<string, MeshStandardMaterial>()
const glows = new Map<string, CanvasTexture>()

/** 同色同质感的材质只建一份。 */
export function mat(color: number, roughness = 0.8, metalness = 0) {
  const key = `${color}|${roughness}|${metalness}`
  let found = shared.get(key)
  if (!found) {
    found = new MeshStandardMaterial({ color, roughness, metalness })
    shared.set(key, found)
  }
  return found
}

/** 自己发光的面：灯、屏幕、磨砂窗。 */
export function lit(color: number, intensity = 1.5) {
  return new MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 1 })
}

export function litTex(map: CanvasTexture, intensity = 1) {
  return new MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: intensity,
    roughness: 0.55,
  })
}

export function texture(width: number, height: number, paint: Paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('画布不可用')
  paint(context, width, height)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function mesh(
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material | Material[],
  x: number,
  y: number,
  z: number,
  cast = true,
) {
  const item = new Mesh(geometry, material)
  item.position.set(x, y, z)
  item.castShadow = cast
  item.receiveShadow = true
  parent.add(item)
  return item
}

export function box(
  parent: Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: Material | Material[],
  cast = true,
) {
  return mesh(parent, new BoxGeometry(w, h, d), material, x, y, z, cast)
}

export function rbox(
  parent: Object3D,
  w: number,
  h: number,
  d: number,
  radius: number,
  x: number,
  y: number,
  z: number,
  material: Material,
  cast = true,
) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 3, radius), material, x, y, z, cast)
}

export function cyl(
  parent: Object3D,
  top: number,
  bottom: number,
  h: number,
  x: number,
  y: number,
  z: number,
  material: Material | Material[],
  segments = 16,
  cast = true,
) {
  return mesh(parent, new CylinderGeometry(top, bottom, h, segments), material, x, y, z, cast)
}

/** 两点之间的一根圆管。 */
export function tube(parent: Object3D, a: P3, b: P3, radius: number, material: Material, segments = 8, cast = true) {
  const from = new Vector3(...a)
  const to = new Vector3(...b)
  const length = from.distanceTo(to)
  const item = new Mesh(new CylinderGeometry(radius, radius, length, segments), material)
  item.position.copy(from).add(to).multiplyScalar(0.5)
  item.quaternion.setFromUnitVectors(UP, to.sub(from).normalize())
  item.castShadow = cast
  item.receiveShadow = true
  parent.add(item)
  return item
}

/** 六个面里只有一个面用另一种材质。顺序：+x −x +y −y +z −z。 */
export function faced(side: Material, face: Material, index: number) {
  const list = [side, side, side, side, side, side]
  list[index] = face
  return list
}

/** 地上的一摊光。 */
export function decal(parent: Object3D, color: string, w: number, d: number, x: number, z: number, strength = 0.5) {
  let map = glows.get(color)
  if (!map) {
    map = texture(128, 128, (c) => {
      const fade = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      fade.addColorStop(0, color)
      fade.addColorStop(0.45, color)
      fade.addColorStop(1, '#000000')
      c.fillStyle = '#000000'
      c.fillRect(0, 0, 128, 128)
      c.globalAlpha = 1
      c.fillStyle = fade
      c.fillRect(0, 0, 128, 128)
    })
    glows.set(color, map)
  }
  const plane = new PlaneGeometry(w, d)
  plane.rotateX(-Math.PI / 2)
  const item = new Mesh(
    plane,
    new MeshBasicMaterial({ map, transparent: true, opacity: strength, blending: AdditiveBlending, depthWrite: false }),
  )
  item.position.set(x, 0.032, z)
  item.renderOrder = 2
  parent.add(item)
  return item
}

export function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

/** 海报、立牌上的一张小广告。 */
export function poster(title: string, sub: string, background: string, ink: string) {
  return texture(256, 360, (c, w, h) => {
    c.fillStyle = background
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(255,255,255,0.16)'
    c.beginPath()
    c.arc(w * 0.78, h * 0.3, 92, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `900 62px ${FONT}`
    c.fillText(title, w / 2, h * 0.34)
    c.fillRect(48, h * 0.52, w - 96, 6)
    c.font = `700 38px ${FONT}`
    c.fillText(sub, w / 2, h * 0.68)
    c.globalAlpha = 0.55
    c.fillRect(60, h * 0.84, w - 120, 8)
    c.fillRect(84, h * 0.9, w - 168, 8)
  })
}

/** 固定的随机数，刷新后摆设不变。 */
export function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function finish(root: Object3D, layer: number) {
  root.traverse((item) => item.layers.set(layer))
}
