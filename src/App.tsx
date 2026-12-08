import { CompactAssistantDemo } from './llumen-assistant'
import { DemoRecorderHud } from './demo-recorder/DemoRecorderHud'

// Madagascar client branch: no help here; it lives on main only.
function App() {
  return (
    <>
      <CompactAssistantDemo />
      {import.meta.env.DEV ? <DemoRecorderHud /> : null}
    </>
  )
}

export default App
