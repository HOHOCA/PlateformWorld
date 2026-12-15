import type { Group, Object3D, Vector3 } from 'three'
import type { AABB } from '../collision'

export interface Door {
  /** 点得到的门洞。 */
  mesh: Object3D
  outside: Vector3
  inside: Vector3
  look: Vector3
  /** 0 关着，1 完全拉开。 */
  setOpen?: (amount: number) => void
}

/** 挡雨的顶：雨落到 top 就停。 */
export interface Cover {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  top: number
}

export interface PlatformBuild {
  id: string
  layer: number
  object: Group
  /** 镜头不能穿进去的范围。 */
  solids: AABB[]
  doors: Door[]
  tick?: (dt: number) => void
}
