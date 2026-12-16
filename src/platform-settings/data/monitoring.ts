import { AGENTS, MODELS } from './catalog'
import { USERS } from './people'
import { DAY, NOW, pick, seeded } from './time'

/* Topology: where each part sits on the map, in its own units, and what it calls. */
export type TopologyNode = { id: string; name: string; kind: string; x: number; y: number }

export const NODES: TopologyNode[] = [
  { id: 'browser', name: 'Browser (this device)', kind: 'Client', x: 80, y: 380 },
  { id: 'content', name: 'Content', kind: 'Service 1.42.0', x: 360, y: 180 },
  { id: 'auth', name: 'Auth', kind: 'Service 1.42.0', x: 360, y: 60 },
  { id: 'realtime', name: 'Realtime', kind: 'Service 1.42.0', x: 360, y: 300 },
  { id: 'runner', name: 'Runner', kind: 'Service 1.42.0', x: 360, y: 440 },
  { id: 'upload', name: 'Upload', kind: 'Service 1.42.0', x: 360, y: 570 },
  { id: 'backup', name: 'Backup', kind: 'Service 1.42.0', x: 360, y: 700 },
  { id: 'agent', name: 'Agent', kind: 'Service 1.42.0', x: 660, y: 240 },
  { id: 'engine', name: 'Engine', kind: 'Service 1.42.0', x: 660, y: 380 },
  { id: 'scheduler', name: 'Scheduler', kind: 'Service 1.42.0', x: 660, y: 500 },
  { id: 'renderer', name: 'Renderer', kind: 'Service 1.42.0', x: 660, y: 100 },
  { id: 'convert', name: 'Convert', kind: 'Service 1.42.0', x: 660, y: 620 },
  { id: 'storage', name: 'Storage', kind: 'Service 1.42.0', x: 660, y: 740 },
  { id: 'chromium', name: 'Chromium', kind: 'Service', x: 960, y: 60 },
  { id: 'ml', name: 'ML-Inference', kind: 'Service 1.42.0', x: 960, y: 300 },
  { id: 'analytics', name: 'Analytics', kind: 'Service 1.42.0', x: 960, y: 420 },
  { id: 'telemetry', name: 'Telemetry', kind: 'Service 1.42.0', x: 960, y: 540 },
  { id: 'operator', name: 'Operator', kind: 'Service 0.9.4', x: 960, y: 660 },
  { id: 'neo4j', name: 'Neo4j', kind: 'Database', x: 1260, y: 180 },
  { id: 'postgres', name: 'Postgres', kind: 'Database', x: 1260, y: 340 },
  { id: 'redis', name: 'Redis', kind: 'Cache', x: 1260, y: 480 },
  { id: 'store', name: 'Store', kind: 'Object store', x: 1260, y: 740 },
]

export const LINKS: readonly (readonly [from: string, to: string])[] = [
  ['browser', 'auth'],
  ['browser', 'content'],
  ['browser', 'realtime'],
  ['browser', 'runner'],
  ['browser', 'upload'],
  ['browser', 'backup'],
  ['content', 'renderer'],
  ['content', 'agent'],
  ['realtime', 'agent'],
  ['runner', 'engine'],
  ['runner', 'scheduler'],
  ['upload', 'convert'],
  ['upload', 'storage'],
  ['backup', 'storage'],
  ['renderer', 'chromium'],
  ['agent', 'ml'],
  ['agent', 'neo4j'],
  ['engine', 'analytics'],
  ['engine', 'postgres'],
  ['scheduler', 'telemetry'],
  ['scheduler', 'redis'],
  ['ml', 'postgres'],
  ['analytics', 'postgres'],
  ['telemetry', 'redis'],
  ['operator', 'redis'],
  ['storage', 'store'],
]

/** A fresh reading of every link, in milliseconds. */
export function readLatencies() {
  const random = seeded(Date.now() % 100_000)
  return LINKS.map(() => Number((0.6 + random() ** 3 * 24).toFixed(1)))
}

/* Usage */
export type UsageRow = { at: number; agent: string; model: string; user: string; uncached: number; cached: number; output: number; calls: number; cost: number }

let usage: UsageRow[] | null = null

/** A year of invented agent usage: one row per agent, person and day. Made when first needed. */
export function usageRows() {
  if (usage) return usage
  const random = seeded(127)
  const people = USERS.filter((user) => user.status === 'Active').slice(0, 14)
  const agents = AGENTS.filter((agent) => agent.model)
  const today = Math.floor(NOW / DAY) * DAY
  usage = Array.from({ length: 365 }, (_, back) => back).flatMap((back) => {
    const at = today - back * DAY
    const weekday = new Date(at).getUTCDay()
    const busy = (weekday === 0 || weekday === 6 ? 0.3 : 1) * (1 - back / 620)
    return agents.flatMap((agent) =>
      Array.from({ length: Math.round(3 * busy) }, () => {
        const model = MODELS.find((item) => item.id === agent.model) ?? MODELS[0]
        const user = people[Math.floor(random() ** 1.8 * people.length)]
        const calls = 2 + Math.floor(random() * 20)
        const size = agent.id === 'embedder' ? 600 : agent.id === 'fast' ? 2600 : 9000
        const input = Math.round(calls * size * (0.5 + random()))
        const cached = agent.id === 'embedder' ? 0 : Math.round(input * (0.45 + random() * 0.35))
        const output = agent.id === 'embedder' ? 0 : Math.round(calls * 420 * (0.4 + random()))
        const inputPrice = Number(model.inputPrice) / 1e6
        return {
          at,
          agent: agent.name,
          model: model.name,
          user: pick(random, [user, user, people[0]]).name,
          uncached: input - cached,
          cached,
          output,
          calls,
          cost: (input - cached) * inputPrice + cached * inputPrice * 0.1 + (output * Number(model.outputPrice)) / 1e6,
        }
      }),
    )
  })
  return usage
}
