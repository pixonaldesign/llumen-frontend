import type { Icon } from '@phosphor-icons/react'
import { ArrowRight, Browsers, ChartLineUp, Database, Funnel, Sparkle, UsersThree } from '@phosphor-icons/react'

type Stage = { icon: Icon; title: string; text: string }

const STAGES: Stage[] = [
  { icon: Database, title: 'Source', text: 'The data you connect: a database, an API or a model.' },
  { icon: ChartLineUp, title: 'Asset', text: 'A chart, KPI or map built on that data.' },
  { icon: Browsers, title: 'App', text: 'Pages of maps and cards, built from assets.' },
  { icon: UsersThree, title: 'People', text: 'Who you share the app with: people, groups or a workspace.' },
]

const SIDE: Stage[] = [
  { icon: Funnel, title: 'Filters', text: 'Saved slices of data that narrow what assets show.' },
  { icon: Sparkle, title: 'AI models', text: 'What the AI assistant runs on.' },
]

/** "How it fits together": data flows from a source to the people an app is shared with. */
function HowItFits() {
  return (
    <figure className="dgm" aria-label="How Llumen fits together">
      <div className="plate">
        <div className="flow">
          <div className="band b1">
            <span className="micro">Platform Settings · administrators</span>
          </div>
          <div className="band b2">
            <span className="micro">Studio · your workspace</span>
          </div>
          <div className="band b3">
            <span className="micro">Shared</span>
          </div>
          {STAGES.map((s, k) => (
            <div key={s.title} className={`st s${k + 1}`}>
              <span className="c">{String(k + 1).padStart(2, '0')}</span>
              <s.icon size={24} weight="regular" aria-hidden />
              <b>{s.title}</b>
              <p>{s.text}</p>
              {k < STAGES.length - 1 ? <ArrowRight className="to" size={18} weight="regular" aria-hidden /> : null}
            </div>
          ))}
          <div className="side">
            {SIDE.map((s) => (
              <div key={s.title} className="chip">
                <s.icon size={18} weight="regular" aria-hidden />
                <span>
                  <b>{s.title}</b> {s.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}

const DIAGRAMS: Record<string, () => React.JSX.Element> = { 'how-it-fits': HowItFits }

export function Diagram({ name }: { name: string }) {
  const D = DIAGRAMS[name]
  return D ? <D /> : <pre className="err">Unknown diagram: {name}</pre>
}
