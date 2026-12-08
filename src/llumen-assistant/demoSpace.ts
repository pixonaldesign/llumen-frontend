/**
 * Which client demo the prototype runs, from `?space=` (then this tab's last pick). Every space shares the
 * same components; a space only picks its own findings, maps, stories, board and chrome. It is read once per
 * load and switching reloads the page, so data modules pick their space's values as they are imported.
 */
export type DemoSpaceId = 'llumen' | 'dm' | 'madagascar'

export const DEMO_SPACE_OPTIONS: readonly { space: DemoSpaceId; label: string; hint: string }[] = [
  { space: 'llumen', label: 'Demo space · Llumen', hint: 'Abu Dhabi findings over the column map' },
  { space: 'dm', label: 'Demo space · Dubai Municipality', hint: 'Al Barsha odor and JVC growth, DM Mind intro' },
  {
    space: 'madagascar',
    label: 'Demo space · Madagascar',
    hint: 'Presidential briefing: cabinet delivery, electricity, purchasing power, cyclone relief, water',
  },
]

// Madagascar client branch: pinned to the Madagascar space. ?space= and the tab's last pick are ignored.
export const DEMO_SPACE: DemoSpaceId = 'madagascar'

/** This space's value; every space must have one, so a new space can't miss any. */
export function bySpace<T>(values: Record<DemoSpaceId, T>): T {
  return values[DEMO_SPACE]
}

/** No space switching on the Madagascar client branch. */
export function switchDemoSpace(next: DemoSpaceId) {
  void next
}
