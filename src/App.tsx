import { lazy, Suspense } from 'react'
import { CompactAssistantDemo } from './llumen-assistant'
import { DemoRecorderHud } from './demo-recorder/DemoRecorderHud'
import { isHelpPath } from './help/routes'

// The help is its own bundle, loaded only under /help.
const HelpApp = lazy(() => import('./help/HelpApp'))

function App() {
  if (isHelpPath(window.location.pathname)) {
    return (
      <Suspense fallback={null}>
        <HelpApp />
      </Suspense>
    )
  }
  return (
    <>
      <CompactAssistantDemo />
      {import.meta.env.DEV ? <DemoRecorderHud /> : null}
    </>
  )
}

export default App
