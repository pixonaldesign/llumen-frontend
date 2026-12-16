import { lazy } from 'react'

const load = () => import('../../platform-settings/PlatformSettings')

/** Fetched when the account menu is reached for, so opening Platform Settings doesn't wait on the network. */
export const preloadPlatformSettings = () => void load()

export const PlatformSettings = lazy(() => load().then((module) => ({ default: module.PlatformSettings })))
