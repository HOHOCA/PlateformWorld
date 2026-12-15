import { PerspectiveCamera, Raycaster, Vector2, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { pushOut, type AABB, type Point } from './collision'
import type { Door } from './platforms/types'

const PADDING = 0.28
const CLICK_PX = 6
const FOV = 36
/** 进屋以后视野放宽，不然只看得见眼前一小块墙。 */
const INSIDE_FOV = 62

export function createViewer(renderer: WebGLRenderer, solids: AABB[], doors: Door[], onDoorMove: () => void) {
  const camera = new PerspectiveCamera(FOV, 1, 0.08, 200)
  camera.position.set(14.5, 8.4, 17)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(-0.4, 2.1, -0.5)
  controls.enablePan = false
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.rotateSpeed = 0.75
  controls.zoomSpeed = 0.7
  controls.minDistance = 4
  controls.maxDistance = 46
  controls.maxPolarAngle = Math.PI * 0.98
  controls.update()

  const raycaster = new Raycaster()
  raycaster.layers.enableAll()
  const pointer = new Vector2()
  const scratch = new Vector3()
  const savedPos = new Vector3()
  const savedTarget = new Vector3()
  const fromPos = new Vector3()
  const fromTarget = new Vector3()
  const toPos = new Vector3()
  const toTarget = new Vector3()

  let mode: 'orbit' | 'inside' | 'tween' = 'orbit'
  let pending: 'inside' | 'orbit' = 'orbit'
  let tween = 0
  let yaw = 0
  let pitch = 0
  let active: Door | null = null
  let downX = 0
  let downY = 0
  let outsideFov = FOV

  const canvas = renderer.domElement
  canvas.addEventListener('pointerdown', (event) => {
    downX = event.clientX
    downY = event.clientY
  })
  canvas.addEventListener('pointerup', (event) => {
    if (mode === 'tween') return
    const moved = Math.hypot(event.clientX - downX, event.clientY - downY)
    if (moved > CLICK_PX) return
    const door = doorUnder(event.clientX, event.clientY)
    if (!door) return
    if (mode === 'orbit') enter(door)
    else if (mode === 'inside' && door === active) leave()
  })
  canvas.addEventListener('pointermove', (event) => {
    if (mode === 'orbit') {
      canvas.style.cursor = doorUnder(event.clientX, event.clientY) ? 'pointer' : ''
      return
    }
    if (mode !== 'inside' || (event.buttons & 1) === 0) return
    yaw -= event.movementX * 0.005
    pitch = Math.max(-1.05, Math.min(1.05, pitch - event.movementY * 0.004))
    aimInside()
  })

  return {
    camera,
    update() {
      if (mode === 'tween') {
        tween = Math.min(1, tween + 1 / 60 / 0.9)
        const k = tween * tween * (3 - 2 * tween)
        camera.position.lerpVectors(fromPos, toPos, k)
        controls.target.lerpVectors(fromTarget, toTarget, k)
        camera.lookAt(controls.target)
        const indoors = pending === 'inside' ? k : 1 - k
        camera.fov = outsideFov + Math.max(0, INSIDE_FOV - outsideFov) * indoors
        camera.updateProjectionMatrix()
        active?.setOpen?.(Math.min(1, Math.sin(Math.PI * tween) * 1.8))
        onDoorMove()
        if (tween >= 1) finishTween()
        return
      }
      if (mode === 'inside') return
      controls.update()
      let guard = 0
      while (guard < 4) {
        scratch.copy(camera.position)
        const point: Point = { x: scratch.x, y: scratch.y, z: scratch.z }
        let moved = false
        for (const solid of solids) {
          const pushed = pushOut(point, solid, PADDING)
          if (pushed) {
            point.x = pushed.x
            point.y = pushed.y
            point.z = pushed.z
            moved = true
          }
        }
        if (!moved) break
        camera.position.set(point.x, point.y, point.z)
        guard += 1
      }
    },
    resize(width: number, height: number) {
      const aspect = width / Math.max(height, 1)
      camera.aspect = aspect
      // 窗口很窄时把视野放宽，整座台子仍然看得全。
      const half = Math.tan((FOV * Math.PI) / 360)
      outsideFov = aspect < 1.35 ? Math.min(78, (Math.atan((half * 1.35) / aspect) * 360) / Math.PI) : FOV
      camera.fov = mode === 'orbit' ? outsideFov : Math.max(outsideFov, INSIDE_FOV)
      camera.updateProjectionMatrix()
    },
  }

  function doorUnder(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect()
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(
      doors.map((door) => door.mesh),
      false,
    )
    if (hits.length === 0) return null
    return doors.find((door) => door.mesh === hits[0].object) ?? null
  }

  function enter(door: Door) {
    active = door
    canvas.style.cursor = ''
    savedPos.copy(camera.position)
    savedTarget.copy(controls.target)
    startTween(door.inside, door.look, 'inside')
  }

  function leave() {
    if (!active) return
    startTween(savedPos, savedTarget, 'orbit')
  }

  function startTween(pos: Vector3, target: Vector3, next: 'inside' | 'orbit') {
    fromPos.copy(camera.position)
    if (mode === 'inside') {
      camera.getWorldDirection(scratch)
      fromTarget.copy(camera.position).add(scratch)
    } else {
      fromTarget.copy(controls.target)
    }
    toPos.copy(pos)
    toTarget.copy(target)
    tween = 0
    mode = 'tween'
    pending = next
    controls.enabled = false
  }

  function finishTween() {
    active?.setOpen?.(0)
    onDoorMove()
    if (pending === 'inside' && active) {
      mode = 'inside'
      const direction = active.look.clone().sub(active.inside)
      yaw = Math.atan2(direction.x, direction.z)
      pitch = Math.atan2(direction.y, Math.hypot(direction.x, direction.z))
      aimInside()
      return
    }
    mode = 'orbit'
    active = null
    controls.enabled = true
    controls.update()
  }

  function aimInside() {
    if (!active) return
    camera.position.copy(active.inside)
    scratch.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    camera.lookAt(active.inside.clone().add(scratch))
  }
}
