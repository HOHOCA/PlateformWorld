import {
  ACESFilmicToneMapping,
  BackSide,
  Clock,
  Float32BufferAttribute,
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { createViewer } from './camera'
import { texture } from './kit'
import { createPlatforms } from './platforms/registry'

export function createWorld(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  const ratio = Math.min(window.devicePixelRatio, 2)
  renderer.setPixelRatio(ratio)
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  // 场景里会动的只有雨和门，影子不必每帧重算。
  renderer.shadowMap.autoUpdate = false

  const scene = new Scene()
  scene.background = voidBackdrop()
  scene.environment = voidEnvironment(renderer)
  scene.environmentIntensity = 1

  const platforms = createPlatforms()
  const solids = platforms.flatMap((platform) => platform.solids)
  const doors = platforms.flatMap((platform) => platform.doors)
  for (const platform of platforms) scene.add(platform.object)

  let shadowFrames = 4
  const viewer = createViewer(renderer, solids, doors, () => {
    shadowFrames = 2
  })
  for (const platform of platforms) viewer.camera.layers.enable(platform.layer)

  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  composer.setPixelRatio(ratio)
  composer.addPass(new RenderPass(scene, viewer.camera))
  composer.addPass(new UnrealBloomPass(new Vector2(4, 4), 0.42, 0.75, 1))
  composer.addPass(new OutputPass())

  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    viewer.resize(width, height)
  }
  resize()
  window.addEventListener('resize', resize)

  const clock = new Clock()
  const frame = () => {
    const dt = clock.getDelta()
    for (const platform of platforms) platform.tick?.(dt)
    viewer.update()
    if (shadowFrames > 0) {
      renderer.shadowMap.needsUpdate = true
      shadowFrames -= 1
    }
    composer.render()
    requestAnimationFrame(frame)
  }
  frame()
}

/** 台子四周的暗处：一层几乎看不出的上下渐变，不随镜头转。 */
function voidBackdrop() {
  return texture(4, 256, (c, w, h) => {
    const fade = c.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#0a0d1f')
    fade.addColorStop(0.55, '#0c1024')
    fade.addColorStop(1, '#05070f')
    c.fillStyle = fade
    c.fillRect(0, 0, w, h)
  })
}

/** 很暗、不偏向任何钟点的环境反光，只为了让湿地面和玻璃有东西可映。 */
function voidEnvironment(renderer: WebGLRenderer) {
  const sphere = new SphereGeometry(10, 32, 16)
  const position = sphere.attributes.position
  const colors: number[] = []
  for (let i = 0; i < position.count; i++) {
    const height = position.getY(i) / 10
    const up = Math.max(height, 0)
    const down = Math.max(-height, 0)
    const rim = 1 - Math.abs(height)
    colors.push(0.03 + up * 0.03 + rim * 0.08 - down * 0.02, 0.035 + up * 0.04 + rim * 0.075 - down * 0.02, 0.06 + up * 0.09 + rim * 0.12 - down * 0.04)
  }
  sphere.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const room = new Scene()
  room.add(new Mesh(sphere, new MeshBasicMaterial({ vertexColors: true, side: BackSide })))
  const generator = new PMREMGenerator(renderer)
  const map = generator.fromScene(room, 0.03).texture
  generator.dispose()
  return map
}
