import { defaultFor } from '../src/asset-builder/settingValues'
import { fieldsForVisual } from '../src/asset-builder/visualSettingsCatalog'

/** A visual's settings at their defaults, with `changed` (`Group::Name` → value) on top. */
export function asSettings(visualId: string, changed: Record<string, unknown> = {}) {
  const fields = fieldsForVisual(visualId)
  return (group: string, name: string, fallback?: unknown) => {
    const key = `${group}::${name}`
    if (key in changed) return changed[key]
    const field = fields.find((o) => o.group === group && o.name === name)
    return field ? defaultFor(field, visualId) : fallback
  }
}
