import { Buildings, CalendarBlank, GenderIntersex, MapPin, SquaresFour, Student } from '@phosphor-icons/react'
import type { StoryPresentationSettings } from './StoryEditPanel'

/** The icon beside a story filter, by its id. */
export function filterIcon(id: string) {
  switch (id) {
    case 'loc':
      return <MapPin size={18} weight="regular" aria-hidden />
    case 'year':
      return <CalendarBlank size={18} weight="regular" aria-hidden />
    case 'ssi':
      return <SquaresFour size={18} weight="regular" aria-hidden />
    case 'type':
      return <Buildings size={18} weight="regular" aria-hidden />
    case 'gender':
      return <GenderIntersex size={18} weight="regular" aria-hidden />
    case 'level':
      return <Student size={18} weight="regular" aria-hidden />
    default:
      return <SquaresFour size={18} weight="regular" aria-hidden />
  }
}

/** Width of a card's hover toolbar with `buttons` icons; the summary pill slides left by it. */
export const cardActionsWidth = (buttons: number) => buttons * 26 + (buttons - 1) * 2 + 6

export function makePresentationSettings(): StoryPresentationSettings {
  return {
    darkLogoName: '',
    lightLogoName: '',
    textDirection: 'ltr',
    autoplay: false,
    multiSlide: true,
    pagesMode: true,
  }
}
