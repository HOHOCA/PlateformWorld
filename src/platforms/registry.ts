import { createShop, shopFootprint } from '../buildings/shop'
import { createDuskPlatform } from './dusk'
import type { PlatformBuild } from './types'

/** 只有被点名的台子和楼才登记在这里。 */
export function createPlatforms(): PlatformBuild[] {
  const dusk = createDuskPlatform(1, [shopFootprint])
  const shop = createShop(1)
  dusk.object.add(shop.object)
  dusk.solids.push(...shop.solids)
  dusk.doors.push(...shop.doors)
  return [dusk]
}
