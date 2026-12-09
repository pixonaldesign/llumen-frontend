export type SessionSummary = {
  id: string
  title: string
  updatedLabel: string
  preview: string
}

/** Preloaded demo session — turn 1 question + agent reply. */
const DEMO_SESSION_ID = 'aq-corridor'

export const DEMO_SESSIONS: SessionSummary[] = [
  {
    id: DEMO_SESSION_ID,
    title: 'Air quality corridor review',
    updatedLabel: 'Today · just now',
    preview: 'What is driving the deterioration in air quality, where is it concentrated…',
  },
  {
    id: '1',
    title: 'Marina logistics brief',
    updatedLabel: 'Today · 2:14 PM',
    preview: 'Affirmative. A demo response stream. • Location: Dubai Marina…',
  },
  {
    id: '2',
    title: 'Weekly ops recap',
    updatedLabel: 'Today · 11:02 AM',
    preview: 'Summary of throughput, exceptions, and SLA notes for stakeholders.',
  },
  {
    id: '4',
    title:
      'Aligning color palettes with IBM Carbon design system for industrial ops dashboards',
    updatedLabel: 'Yesterday',
    preview: 'Token naming, component inventory, and Figma library links.',
  },
  {
    id: '5',
    title: 'Port dwell-time anomalies',
    updatedLabel: 'Mon',
    preview: 'Three berths exceeding expected turnaround windows.',
  },
  {
    id: '6',
    title: 'Fleet utilization snapshot',
    updatedLabel: 'Sun',
    preview: 'Idle rate down 4% week over week across northern routes.',
  },
  {
    id: '7',
    title: 'Incident response playbook',
    updatedLabel: 'Mar 30',
    preview: 'Escalation paths for hazardous material alerts.',
  },
  {
    id: '8',
    title: 'Q1 KPI briefing draft',
    updatedLabel: 'Mar 28',
    preview: 'Leadership slides covering throughput and exception rates.',
  },
  {
    id: '9',
    title: 'Sensor coverage gaps',
    updatedLabel: 'Mar 26',
    preview: 'Missing stations along the southern industrial belt.',
  },
  {
    id: '10',
    title: 'Stakeholder FAQ — ops',
    updatedLabel: 'Mar 22',
    preview: 'Common questions on SLA breaches and remediations.',
  },
]
