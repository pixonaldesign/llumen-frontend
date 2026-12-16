import type { ReactNode } from 'react'
import { CheckCircle, CircleHalf, Clock, EyeSlash, FileText, Lock, PencilSimple, Prohibit, SpinnerGap, Trash, WarningCircle } from '@phosphor-icons/react'

export type Tone = 'neutral' | 'positive' | 'warning' | 'negative' | 'brand'

const check = <CheckCircle size={16} aria-hidden />
const stop = <Prohibit size={16} aria-hidden />
const alert = <WarningCircle size={16} aria-hidden />
const clock = <Clock size={16} aria-hidden />

type ChipLook = { tone: Tone; icon: ReactNode }

const LOOKS: readonly [ChipLook, readonly string[]][] = [
  [
    { tone: 'positive', icon: check },
    ['Active', 'Enabled', 'Available', 'Published', 'Completed', 'Succeeded', 'Success', 'Granted', 'Grant', 'Create', 'Onboarded', 'Connected', 'Ready', 'Healthy', 'Installed', 'Public', 'Global'],
  ],
  [{ tone: 'negative', icon: alert }, ['Failed', 'Error', 'Down', 'Critical', 'High', 'Unavailable']],
  [{ tone: 'negative', icon: stop }, ['Denied', 'Revoked', 'Revoke']],
  [{ tone: 'negative', icon: <Trash size={16} aria-hidden /> }, ['Delete']],
  [{ tone: 'brand', icon: <PencilSimple size={16} aria-hidden /> }, ['Update']],
  [{ tone: 'brand', icon: <SpinnerGap size={16} aria-hidden /> }, ['Running', 'Analyzing', 'Installing']],
  [{ tone: 'warning', icon: clock }, ['Pending', 'Expired', 'Paused']],
  [{ tone: 'neutral', icon: clock }, ['Scheduled']],
  [{ tone: 'warning', icon: alert }, ['Degraded', 'Warning', 'Medium', 'Awaiting approval']],
  [{ tone: 'warning', icon: <CircleHalf size={16} aria-hidden /> }, ['Partial']],
  [{ tone: 'neutral', icon: <Lock size={16} aria-hidden /> }, ['Private']],
  [{ tone: 'neutral', icon: stop }, ['Inactive', 'Disabled', 'Skipped', 'Not configured']],
  [{ tone: 'neutral', icon: <FileText size={16} aria-hidden /> }, ['Draft']],
  [{ tone: 'neutral', icon: <EyeSlash size={16} aria-hidden /> }, ['Archived']],
]

const BY_LABEL = new Map(LOOKS.flatMap(([look, labels]) => labels.map((label) => [label, look] as const)))

/** The tone and icon of a known status; anything else is a plain neutral tag. "Error (4)" counts as Error. */
export function chipFor(label: string): ChipLook {
  return BY_LABEL.get(label.replace(/ \(\d+\)$/, '')) ?? { tone: 'neutral', icon: null }
}
