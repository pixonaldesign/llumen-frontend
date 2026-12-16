import { DAY, NOW } from './time'

export type ThemeColor = { key: string; help: string; value: string }

/** The 24 base colours of the built-in theme. These are settings people edit, not this app's own styling. */
export const THEME_COLORS: ThemeColor[] = [
  { key: 'surface', value: '#0a0a0a', help: 'Page background, data editors and slides' },
  { key: 'surface-elevated', value: '#1a1a1a', help: 'Cards, dialogs and menus' },
  { key: 'surface-deep', value: '#0f172a', help: 'Creation steps, map popups, chat and tooltips' },
  { key: 'surface-header', value: '#1a182a', help: 'Top bar, navigation and workspace gradients' },
  { key: 'surface-float', value: '#52525b', help: 'Toasts and floating controls' },
  { key: 'on-surface', value: '#ffffff', help: 'Text, labels, borders and button text on dark' },
  { key: 'brand-start', value: '#93c5fd', help: 'Start of the brand gradient: buttons and active navigation' },
  { key: 'brand-end', value: '#f87171', help: 'End of the brand gradient' },
  { key: 'brand-accent', value: '#60a5fa', help: 'Solid brand accent: active navigation and date picker' },
  { key: 'accent-secondary', value: '#8b5cf6', help: 'Card selection, status badges and private workspaces' },
  { key: 'accent-form', value: '#6366f1', help: 'Focused fields in forms' },
  { key: 'accent-edit', value: '#4a9eff', help: 'Handles and outlines while editing' },
  { key: 'accent-selection', value: '#fb7185', help: 'What is selected on a canvas' },
  { key: 'accent-wizard', value: '#6366f1', help: 'Start of the gradient in creation steps' },
  { key: 'accent-wizard-end', value: '#60a5fa', help: 'End of the gradient in creation steps' },
  { key: 'accent-alt-start', value: '#fec0c0', help: 'Start of the second accent gradient' },
  { key: 'accent-alt-end', value: '#599998', help: 'End of the second accent gradient' },
  { key: 'feedback-success', value: '#10b981', help: 'Success messages and positive changes' },
  { key: 'feedback-error', value: '#ef4444', help: 'Errors and destructive actions' },
  { key: 'feedback-warning', value: '#f59e0b', help: 'Warnings' },
  { key: 'feedback-info', value: '#3b82f6', help: 'Neutral information' },
  { key: 'feedback-action', value: '#0ea5e9', help: 'Links and actions inside messages' },
  { key: 'muted', value: '#94a3b8', help: 'Secondary text and quiet icons' },
  { key: 'status-pending', value: '#fb923c', help: 'Anything waiting' },
]

export const THEME_BACKGROUNDS = ['Default (Studio)', 'Solid color', 'Image', 'Video'] as const
export const BACK_BUTTONS = ['Next to title', 'Icon only', 'Icon + label', 'Hidden'] as const

export type Theme = {
  id: string
  name: string
  description: string
  updated: number
  builtIn: boolean
  background: (typeof THEME_BACKGROUNDS)[number]
  backgroundColor: string
  backgroundFile: string
  backButton: (typeof BACK_BUTTONS)[number]
  colors: Readonly<Record<string, string>>
}

export const DEFAULT_THEME: Theme = {
  id: 'default',
  name: 'Default',
  description: 'Built-in system theme',
  updated: NOW - 219 * DAY,
  builtIn: true,
  background: 'Default (Studio)',
  backgroundColor: '#0a0a0a',
  backgroundFile: '',
  backButton: 'Next to title',
  colors: Object.fromEntries(THEME_COLORS.map((color) => [color.key, color.value])),
}

/** The colours a theme is recognised by, as its preview shows them. */
export const PREVIEW_COLORS = ['surface-elevated', 'brand-start', 'accent-secondary', 'accent-selection', 'feedback-info', 'feedback-success'] as const

const custom = (name: string, description: string, days: number, preview: readonly string[]): Theme => ({
  ...DEFAULT_THEME,
  id: name.toLowerCase(),
  name,
  description,
  updated: NOW - days * DAY,
  builtIn: false,
  colors: { ...DEFAULT_THEME.colors, ...Object.fromEntries(PREVIEW_COLORS.map((key, index) => [key, preview[index]])) },
})

export const THEMES: Theme[] = [
  DEFAULT_THEME,
  custom('Midnight', 'Dark and minimal', 12, ['#1e1b4b', '#6b7280', '#6366f1', '#8b5cf6', '#06b6d4', '#3b82f6']),
  custom('Ocean', 'Blues of open water', 20, ['#0c1a3a', '#1d4ed8', '#2563eb', '#06b6d4', '#22d3ee', '#93c5fd']),
  custom('Sunset', 'A warm evening palette', 34, ['#431407', '#dc2626', '#f97316', '#fbbf24', '#fde68a', '#fff7ed']),
  custom('Forest', 'Greens of the canopy', 51, ['#064e3b', '#059669', '#34d399', '#10b981', '#84cc16', '#d1fae5']),
]

/* Chart colours: the design system's own data palettes, by token. */
export type DataPalette = { value: string; label: string; detail: string; tokens: readonly string[] }

const hues = (step: number) => ['blue', 'yellow', 'pink', 'turquoise', 'orange', 'purple', 'green', 'rose'].map((hue) => `--data-categorical-${hue}-${step}`)
const ramp = (name: string) => [900, 800, 700, 600, 500, 400, 300, 200].map((step) => `--data-${name}-${step}`)
const diverge = (low: string, high: string) => [...[600, 500, 400, 200].map((step) => `--data-${low}-${step}`), ...[200, 400, 500, 600].map((step) => `--data-${high}-${step}`)]

export const DATA_PALETTES: { key: 'categorical' | 'sequential' | 'diverging'; label: string; help: string; options: readonly DataPalette[] }[] = [
  {
    key: 'categorical',
    label: 'Categorical',
    help: 'Tells groups apart, such as districts or vehicle types.',
    options: [
      { value: 'standard', label: 'Standard', detail: 'Clear on the dark background', tokens: hues(500) },
      { value: 'soft', label: 'Soft', detail: 'Lighter, for busy dashboards', tokens: hues(300) },
      { value: 'deep', label: 'Deep', detail: 'Darker, for large filled areas', tokens: hues(600) },
    ],
  },
  {
    key: 'sequential',
    label: 'Sequential',
    help: 'Shows low to high, such as population or delay.',
    options: [
      { value: 'teal', label: 'Teal', detail: 'One hue, dark to light', tokens: ramp('refract-teal') },
      { value: 'violet', label: 'Violet', detail: 'One hue, dark to light', tokens: ramp('refract-violet') },
      { value: 'blue', label: 'Blue', detail: 'One hue, dark to light', tokens: ramp('categorical-blue') },
    ],
  },
  {
    key: 'diverging',
    label: 'Diverging',
    help: 'Shows distance either side of a middle, such as above and below target.',
    options: [
      { value: 'teal-magenta', label: 'Teal and magenta', detail: 'Easy to tell apart with any colour vision', tokens: diverge('refract-teal', 'refract-magenta') },
      { value: 'blue-orange', label: 'Blue and orange', detail: 'Cool below, warm above', tokens: diverge('categorical-blue', 'categorical-orange') },
    ],
  },
]

export const DATA_COLOR_DEFAULTS = { categorical: 'standard', sequential: 'teal', diverging: 'teal-magenta' }
