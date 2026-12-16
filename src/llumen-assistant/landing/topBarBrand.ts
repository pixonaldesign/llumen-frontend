import { bySpace } from '../demoSpace'
import { landingAssets } from './landingAssets'

/** Madagascar's top bar carries the national flag and its command centre's name where the Llumen mark sits. */
export const TOP_BAR_BRAND = bySpace({
  llumen: undefined,
  dm: undefined,
  madagascar: {
    flag: landingAssets.madagascarFlag,
    flagAlt: 'Flag of Madagascar',
    title: 'Madagascar All Domain Command Center',
  },
})
