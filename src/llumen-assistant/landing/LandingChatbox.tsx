
import { type InlineContextCategoryId } from '../inlineContextData'

export type LandingContextChip = {
  id: string
  label: string
  domain?: string
  /** Same category language as ChatComposer @-mentions */
  categoryId?: InlineContextCategoryId
}
