import { basemapOptions, mapboxStyle, type BasemapOptions, type BasemapStyle } from './lumenBasemap'
import { SettingToggle } from './SettingToggle'
import styles from './StoryEditPanel.module.css'

/** What a basemap shows, whichever style is picked. Changes apply to the map straight away. */
export function BasemapSettings({ style, onChange }: { style: BasemapStyle; onChange: (style: BasemapStyle) => void }) {
  const options = basemapOptions(style)
  const set = (patch: Partial<BasemapOptions>) =>
    onChange({ url: mapboxStyle(style), options: { ...options, ...patch } })
  return (
    <div className={styles.basemapSettings} role="group" aria-label="Map options">
      <SettingToggle
        label="Place and road names"
        checked={options.labels}
        onChange={labels => set({ labels })}
      />
      <SettingToggle
        label="Buildings"
        checked={options.buildings}
        onChange={buildings => set({ buildings })}
      />
      <SettingToggle
        label="Auto contrast"
        description="Soften the map as more points appear."
        checked={options.adaptive}
        onChange={adaptive => set({ adaptive })}
      />
    </div>
  )
}
