/**
 * The new help's chapters and their page order. Pure data, so vite.config.ts can read it to write
 * one static entry per route for GitHub Pages.
 *
 * A page id is its path under src/help/content without `.md`, which is also its URL under /help/.
 * Keeping the old staging paths means old /help/... links still resolve.
 */
export type Chapter = {
  id: string
  n: string
  title: string
  description: string
  who: string
  /** Screenshot under public/help/, shown on the chapter's mesh. */
  thumb: string
  mesh: string
  pages: string[]
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'get-started',
    n: '01',
    title: 'Get started',
    description: 'Sign in, navigation and your profile.',
    who: 'Everyone',
    thumb: 'img/main/guide-nav-3-profile-menu.png',
    mesh: 'mesh-01-dusk.jpg',
    pages: [
      'getting-started/what-is-llumen',
      'getting-started/logging-in',
      'getting-started/navigating-the-platform',
      'getting-started/managing-your-profile',
      // Moves to Administration when that chapter is built.
      'getting-started/onboarding',
    ],
  },
  {
    id: 'findings',
    n: '02',
    title: 'Findings and Ask Llumen',
    description: 'Findings, the Command Board and the assistant.',
    who: 'Viewers',
    thumb: 'img/main/thumb-briefings.png',
    mesh: 'mesh-04-tide.jpg',
    pages: ['findings/findings-and-my-board', 'findings/ask-llumen'],
  },
  {
    id: 'studio',
    n: '03',
    title: 'Studio',
    description: 'Workspaces, apps, assets and filters.',
    who: 'Authors',
    thumb: 'img/main/thumb-studio.png',
    mesh: 'mesh-03-ember.jpg',
    pages: [
      'studio/overview',
      'studio/what-you-can-build',
      'studio/workspaces',
      'studio/apps',
      'studio/pages-and-layouts',
      'studio/assets-in-apps',
      'studio/map-and-background',
      'studio/filters-in-apps',
      'studio/assets',
      'studio/filters',
      'studio/sharing-an-app',
      'studio/viewing-and-presenting',
      'studio/existing-slides',
    ],
  },
]

/** Every URL under /help that has a page, relative to /help/. '' is the home page. */
export function helpRoutes(): string[] {
  return ['', ...CHAPTERS.map((c) => c.id), ...CHAPTERS.flatMap((c) => c.pages)]
}
