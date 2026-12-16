import { createContext } from 'react'
import type { SettingsPageId } from '../settingsPages'

/** Opens the section list on narrow screens, where the sidebar is a drawer. */
export const OpenNavContext = createContext<(() => void) | null>(null)

/** Lets one page send the reader to another, such as from a theme to the organization logo. */
export const GoToPageContext = createContext<(page: SettingsPageId) => void>(() => {})
