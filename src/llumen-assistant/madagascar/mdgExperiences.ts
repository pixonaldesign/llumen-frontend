/**
 * Tell Me More for each of the Madagascar briefing's findings, and the rice price alert the Aurora raises.
 * Each reply briefs the problem and its cause beside one chart, then three responses, one per impact horizon,
 * each on its own map view.
 */
import type { ReplySolution } from '../assistantReplyTypes'
import type { FindingToastItem } from '../landing/findingDemoData'
import { HORIZON_COLOR, HORIZON_SPAN } from '../municipality/dmShared'
import {
  barRows,
  chartComponent,
  experience,
  HORIZON_TAB,
  HORIZONS,
  type ExperienceBuilder,
  type SolutionSpec,
} from '../municipality/findingKit'
import type { SpaceAlert } from '../municipality/dmFindingExperiences'
import { STATUS, type Horizon } from '../realEstate/estateTypes'
import { CYCLONE_BRIEFING } from './cycloneScenario'
import { fmt, RISK } from './mdgShared'
import { MINISTRIES_BRIEFING } from './ministriesScenario'
import { POWER_BRIEFING } from './powerScenario'
import { RICE_BRIEFING } from './riceScenario'
import { WATER_BRIEFING } from './waterScenario'

type Response = Pick<ReplySolution, 'title' | 'summary' | 'mapNote' | 'stats' | 'actions'> & { meta: string }

/** A finding's three responses as solution tabs, each on the `${prefix}-${horizon}` map view. */
function responses(prefix: `mdg-${string}`, tag: string, items: Record<Horizon, Response>): SolutionSpec[] {
  return HORIZONS.map((horizon) => {
    const { meta, ...item } = items[horizon]
    return {
      ...item,
      label: HORIZON_TAB[horizon],
      span: HORIZON_SPAN[horizon],
      color: HORIZON_COLOR[horizon],
      map: { place: `${prefix}-${horizon}`, title: `${HORIZON_TAB[horizon]} · ${item.title}`, tag, meta },
    }
  })
}

const power: ExperienceBuilder = (stateId) =>
  experience(
    {
      id: 'mdg-finding-power',
      prompt: `Why is ${POWER_BRIEFING.focus} losing more power while the country improves, and what should JIRAMA do?`,
      read: 'Reading outage logs for every region and district, November 2025 to November 2026…',
      search: 'Splitting outage hours into frequency and duration, scheduled and unplanned, and tracing them to assets…',
      reason: 'Weighing three responses against the 12 h target, and mapping each one…',
      headline: `${POWER_BRIEFING.focus}’s outage hours rose ${POWER_BRIEFING.focusRise} since August while the country improved ${POWER_BRIEFING.improvement} in a year. Three incidents on one 63 kV line explain ${POWER_BRIEFING.incidentShare} of the rise.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `Connected households lost ${POWER_BRIEFING.national} of power on average in November, against a ${POWER_BRIEFING.target} target.`,
        `${POWER_BRIEFING.focus} is the only region getting worse: ${POWER_BRIEFING.focusNov} per household in November, up ${POWER_BRIEFING.focusRise} since August.`,
        '23,700 households in Toamasina I, Toamasina II and Brickaville had a cut longer than 24 hours.',
      ],
      cause: [
        'Three prolonged incidents on the Toamasina–Brickaville 63 kV line and its Toamasina II substation, each over 24 hours.',
        'Restoring the line took a median 36 hours in November, against 7 to 9 hours earlier in the year.',
        'The other unplanned cuts averaged 3.1 hours, close to August, so this is a few failed assets, not a wider service problem.',
      ],
      chart: chartComponent(
        'mdg-finding-power-regions',
        {
          type: 'bars',
          title: 'Furthest from the 12 h target',
          value: `${POWER_BRIEFING.furthest[0].value} h`,
          unit: `${POWER_BRIEFING.furthest[0].label}, November`,
          color: STATUS.critical,
          rows: barRows(POWER_BRIEFING.furthest.map((row) => [row.label, row.value, `${row.value} h`])),
        },
        'Outage hours per connected household in November. Most regions are improving; Atsinanana is the only one getting worse.',
      ),
      map: { place: 'mdg-power', title: 'Prolonged incidents · Toamasina–Brickaville', tag: 'Atsinanana', meta: `${POWER_BRIEFING.incidentShare} of the rise from 3 incidents` },
      solutionsIntro: 'Restore the line faster now, fix the failing assets through a JIRAMA recovery plan, and give Toamasina a second feed for the long term.',
      solutions: responses('mdg-power', 'Atsinanana', {
        immediate: {
          title: 'Restore the 63 kV line within 8 hours',
          summary: 'Station a standby crew, spare conductor and a mobile transformer at Brickaville and Toamasina II until the recovery plan lands.',
          mapNote: 'The line and its two substations, with the three November incidents.',
          stats: [
            { label: 'Median restoration', value: '36 → 8 h' },
            { label: 'Households cut over 24 h', value: '24k → 3k' },
            { label: 'Cost', value: 'Ar 1.2B' },
          ],
          actions: [
            { title: 'Standby line crew at Brickaville', subtitle: 'JIRAMA Toamasina', detail: 'Around the clock through the cyclone season.' },
            { title: 'Mobile 20 MVA transformer', subtitle: 'Toamasina II', detail: 'Cuts a transformer failure from days to hours.' },
          ],
          meta: 'Restoration under 8 h',
        },
        intermediate: {
          title: 'JIRAMA recovery plan for Atsinanana',
          summary: 'Replace the Toamasina II T2 transformer and re-conductor the worst 22 km of the line, reviewed at each briefing.',
          mapNote: 'Atsinanana’s districts by unplanned outage hours, with the assets the plan replaces.',
          stats: [
            { label: 'Atsinanana outage hours', value: `${POWER_BRIEFING.focusNovRounded} → ${POWER_BRIEFING.focusAugRounded} h` },
            { label: 'Cost', value: 'Ar 18B' },
            { label: 'Done by', value: 'May 2027' },
          ],
          actions: [
            { title: 'Replace transformer T2', subtitle: 'Toamasina II substation' },
            { title: 'Re-conductor 22 km', subtitle: 'Toamasina–Brickaville 63 kV' },
            { title: 'Monthly report to the Presidency', subtitle: 'JIRAMA Toamasina interregional office' },
          ],
          meta: 'Unplanned hours by district',
        },
        long: {
          title: 'A second 63 kV feed for Toamasina',
          summary: 'Loop Toamasina to Moramanga so one failed line no longer blacks out the region, and bring every region toward the 12 h target.',
          mapNote: 'Outage hours by region in November, against the 12 h target.',
          stats: [
            { label: 'National outage hours', value: `${POWER_BRIEFING.nationalRounded} → ${POWER_BRIEFING.target}` },
            { label: 'Cost, with partners', value: 'Ar 140B' },
            { label: 'Done by', value: '2029' },
          ],
          actions: [{ title: 'Moramanga–Toamasina 63 kV loop', subtitle: '180 km', detail: 'Keeps Toamasina supplied when either line trips.' }],
          meta: 'Regions against the 12 h target',
        },
      }),
    },
    stateId,
  )

const riceSpec = (prompt: string) => ({
  id: 'mdg-finding-rice',
  prompt,
  read: `Reading weekly retail and wholesale prices for ${RICE_BRIEFING.market} and its neighbouring markets…`,
  search: 'Checking deliveries, the FCE railway, road closures and rainfall against six past lean seasons…',
  reason: 'Forecasting retail prices to mid-January, and weighing three responses…',
  headline: `Retail rice in ${RICE_BRIEFING.market} still looks normal, but wholesale prices are up ${RICE_BRIEFING.wholesaleRise} and deliveries down ${RICE_BRIEFING.deliveriesDrop}. Retail prices are forecast ${RICE_BRIEFING.forecastRange} higher by mid-January.`,
  headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
  problem: [
    `Retail rice sells at ${RICE_BRIEFING.retail} a kilo in ${RICE_BRIEFING.market}, inside its seasonal range.`,
    `Wholesale prices rose ${RICE_BRIEFING.wholesaleRise} in eight weeks, above their seasonal range, and deliveries fell ${RICE_BRIEFING.deliveriesDrop}.`,
    'Retail prices follow wholesale by 4 to 6 weeks in the lean season, so shoppers will feel it in January.',
  ],
  cause: [
    'A closed bridge on the Ikalamavony road cut deliveries from the western rice basin.',
    'The FCE railway is running late, and the lean season has begun.',
    'Ambalavao and Manakara buy from the same collectors and show the first signs.',
  ],
  chart: chartComponent(
    'mdg-finding-rice-markets',
    {
      type: 'bars',
      title: 'Wholesale price change, 8 weeks',
      value: `+${RICE_BRIEFING.wholesaleRise}`,
      unit: RICE_BRIEFING.market,
      color: RISK.high,
      rows: barRows(
        RICE_BRIEFING.markets.map((market): [string, number, string] => [market.name, Math.max(market.wholesale, 0.5), `${market.wholesale >= 0 ? '+' : ''}${market.wholesale}%`]),
      ),
    },
    'Wholesale rice, last eight weeks. The pressure is local to Fianarantsoa’s supply area for now.',
  ),
  map: { place: 'mdg-rice' as const, title: `Rice price pressure · ${RICE_BRIEFING.market}`, tag: 'Southern highlands', meta: `Wholesale +${RICE_BRIEFING.wholesaleRise}` },
  solutionsIntro: 'Check stocks this week, get trucks around the closed bridge, and watch more markets so the next warning comes earlier.',
  solutions: responses('mdg-rice', 'Southern highlands', {
    immediate: {
      title: 'Check stocks and deliveries in three markets',
      summary: 'Ministry of Trade teams record traders’ stocks, incoming loads and prices in Fianarantsoa, Ambalavao and Manakara this week.',
      mapNote: 'The three markets to check, with their supply routes.',
      stats: [
        { label: 'Inspection teams', value: '3' },
        { label: 'Rice flow covered', value: '64%' },
        { label: 'Report back', value: 'Dec 17' },
      ],
      actions: [
        { title: 'Fianarantsoa', subtitle: 'Wholesale under pressure' },
        { title: 'Ambalavao and Manakara', subtitle: 'Buying from the same collectors' },
      ],
      meta: '3 markets to check',
    },
    intermediate: {
      title: 'Open a detour for rice trucks',
      summary: 'Route trucks from the western basin around the closed bridge until it reopens, with fuel support for the extra distance.',
      mapNote: 'The detour from Ikalamavony to Fianarantsoa.',
      stats: [
        { label: 'Rice loads a week', value: '9 → 22' },
        { label: 'Extra distance', value: '46 km' },
        { label: 'Fuel support', value: 'Ar 140M' },
      ],
      actions: [{ title: 'Signed detour and escort', subtitle: 'Ministry of Public Works, Haute Matsiatra' }],
      meta: 'Detour around the closed bridge',
    },
    long: {
      title: 'Monitor eight more markets weekly',
      summary: 'Add phone reporting from eight rural markets so the model sees supply shocks before they reach the regional capitals.',
      mapNote: 'The eight markets that would start reporting.',
      stats: [
        { label: 'Markets monitored', value: '41 → 49' },
        { label: 'Earlier warning', value: '2 weeks' },
        { label: 'Yearly cost', value: 'Ar 60M' },
      ],
      actions: [{ title: 'Weekly price and delivery reports', subtitle: 'Market committees, by phone' }],
      meta: '8 new monitored markets',
    },
  }),
})

const rice: ExperienceBuilder = (stateId) => experience(riceSpec(`Why is rice in ${RICE_BRIEFING.market} about to get more expensive, and what should we do?`), stateId)

const MDG_RICE_ALERT_ID = 'mdg-rice-alert'

const riceAlert: ExperienceBuilder = (stateId) =>
  experience({ ...riceSpec(`Tell me more about the rice price warning for ${RICE_BRIEFING.market}.`), id: 'mdg-alert-rice' }, stateId)

const cyclone: ExperienceBuilder = (stateId) =>
  experience(
    {
      id: 'mdg-finding-cyclone',
      prompt: `Who is still waiting for relief after Cyclone Hary, and how do we reach ${CYCLONE_BRIEFING.focus}?`,
      read: 'Reading commune needs reports, drone surveys and depot stocks for Vatovavy and Fitovinany…',
      search: 'Checking road closures, bridge inspections and every vehicle’s position and assignment…',
      reason: 'Planning dispatch routes, flagging conflicts between districts, and mapping three responses…',
      headline: `${CYCLONE_BRIEFING.waiting} communities with ${fmt(CYCLONE_BRIEFING.waitingHouseholds)} households have a verified need and no delivery. ${CYCLONE_BRIEFING.focus} is the largest.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `Of ${fmt(CYCLONE_BRIEFING.total)} affected households, ${fmt(CYCLONE_BRIEFING.reached)} have received relief with a signed distribution list.`,
        `${fmt(CYCLONE_BRIEFING.focusHouseholds)} households in ${CYCLONE_BRIEFING.focus} have waited three days, cut off by a landslide and a bridge awaiting inspection.`,
        'Truck T-04, the only free 4×4, is requested by two districts for the same window.',
      ],
      cause: [
        'The road from Mananjary is blocked by a landslide and a bridge that needs inspecting before loaded trucks cross.',
        'The alternate from Fianarantsoa can leave now but arrives later, with less, and needs the same truck as Ifanadiana’s medical run.',
        'Stock sits in three depots, and the nearest, Mananjary, holds enough for one run.',
      ],
      causeHeading: 'What is holding it up',
      chart: chartComponent(
        'mdg-finding-cyclone-status',
        {
          type: 'bars',
          title: 'Households by relief status',
          value: fmt(CYCLONE_BRIEFING.waitingHouseholds),
          unit: 'verified, no delivery',
          color: RISK.high,
          rows: barRows(CYCLONE_BRIEFING.byStatus.map((row) => [row.label, row.households, fmt(row.households)])),
        },
        'Affected households in Vatovavy and Fitovinany, Day 3 of the simulation.',
      ),
      map: { place: 'mdg-cyclone', title: `Relief needs · Day 3`, tag: 'Vatovavy and Fitovinany', meta: `${CYCLONE_BRIEFING.waiting} communities waiting` },
      solutionsHeading: 'Three responses',
      solutionsIntro: 'Reach Kianjavato today, settle the truck conflict without delaying the medical run, and pre-position stock before the next cyclone.',
      solutions: responses('mdg-cyclone', 'Vatovavy and Fitovinany', {
        immediate: {
          title: 'Dispatch from Mananjary once the bridge clears',
          summary: 'The 14:00 inspection decides it: route A reaches every household in Kianjavato by 18:00 with the full load.',
          mapNote: 'Route A from Mananjary depot, past the landslide to the bridge.',
          stats: [
            { label: 'Households reached', value: fmt(CYCLONE_BRIEFING.focusHouseholds) },
            { label: 'Arrives today', value: '18:00' },
            { label: 'Rice delivered', value: '22 t' },
          ],
          actions: [
            { title: 'Bridge inspection, 14:00', subtitle: 'Ministry of Public Works' },
            { title: 'Dispatch route A', subtitle: 'BNGRC Vatovavy' },
          ],
          meta: 'Route A, arrives 18:00',
        },
        intermediate: {
          title: 'Keep T-04 on the medical run, contract a second 4×4',
          summary: 'Ifanadiana keeps its medical run on time; a contracted truck takes route B overnight if the bridge fails.',
          mapNote: 'Route B from Fianarantsoa and T-04’s medical run to Ifanadiana.',
          stats: [
            { label: 'Ifanadiana medical run', value: 'On time' },
            { label: 'Kianjavato fallback', value: 'Day 4' },
            { label: 'Contract', value: 'Ar 9M' },
          ],
          actions: [{ title: 'Contract a 4×4 in Fianarantsoa', subtitle: 'BNGRC national operations', detail: 'Contract and loading take 4 hours.' }],
          meta: 'Fallback route B',
        },
        long: {
          title: 'Pre-position stock at three points',
          summary: 'Store food, water kits and tarpaulins for 3,000 households each at three points that roads to the coast cut off first.',
          mapNote: 'Three new stock points, beside the communities they serve.',
          stats: [
            { label: 'Households covered', value: '9,000' },
            { label: 'Faster after landfall', value: '2 days' },
            { label: 'Ready by', value: 'January' },
          ],
          actions: [{ title: 'Three stock points', subtitle: 'BNGRC, with WFP' }],
          meta: '3 new stock points',
        },
      }),
    },
    stateId,
  )

const water: ExperienceBuilder = (stateId) =>
  experience(
    {
      id: 'mdg-finding-water',
      prompt: 'Did the rural water programme in Ambovombe-Androy work, and where should the next money go?',
      read: 'Reading collection-time surveys, water point checks and repair logs since October 2025…',
      search: 'Comparing the ten funded villages with six similar villages the programme did not fund…',
      reason: 'Separating the programme’s effect from the dry season, and weighing maintenance against expansion…',
      headline: `Water points cut the trip for water from ${WATER_BRIEFING.before} to ${WATER_BRIEFING.opening} minutes. Six months on it averages ${WATER_BRIEFING.six}, as ${WATER_BRIEFING.failing} of 10 points break down.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `Before construction, households in the ten villages spent ${WATER_BRIEFING.before} minutes a trip to collect water, queuing included.`,
        `The trip fell to ${WATER_BRIEFING.opening} minutes in the opening month; comparison villages stayed near ${WATER_BRIEFING.unfundedOpening}, and reached ${WATER_BRIEFING.unfunded} by November in the dry season.`,
        `${WATER_BRIEFING.lost.name} is back to ${WATER_BRIEFING.lost.six} minutes after four breakdowns; ${WATER_BRIEFING.kept.name} kept ${WATER_BRIEFING.kept.six}.`,
      ],
      cause: [
        'Villages that kept their short trips have a water committee collecting a monthly fee and a trained local mechanic.',
        'Villages that lost them waited up to 34 days for each repair, with mechanics 40 km away and parts ordered each time.',
        `The ${WATER_BRIEFING.failing} failing points serve ${fmt(WATER_BRIEFING.failingHouseholds)} households.`,
      ],
      chart: chartComponent(
        'mdg-finding-water-villages',
        {
          type: 'bars',
          title: 'Round trip by village, November',
          value: `${WATER_BRIEFING.six} min`,
          unit: 'funded villages on average',
          color: RISK.high,
          rows: barRows([...WATER_BRIEFING.villages].sort((a, b) => b.six - a.six).map((row) => [row.name, row.six, `${row.six} min`])),
        },
        'Minutes to collect water, queuing included, six months after the water points opened.',
      ),
      map: { place: 'mdg-water', title: 'Six months after opening · Ambovombe-Androy', tag: 'Ambovombe-Androy', meta: `${WATER_BRIEFING.failing} of 10 points failing` },
      solutionsIntro: 'Repair what the programme already built, then expand where trips are longest, with maintenance funded from the start.',
      solutions: responses('mdg-water', 'Ambovombe-Androy', {
        immediate: {
          title: 'Repair the four failing points and fund mechanics',
          summary: 'Fix the four points and contract area mechanics with a parts kit, so repairs take days, not weeks.',
          mapNote: 'The four villages whose points are breaking down or broken.',
          stats: [
            { label: 'Households back under 35 min', value: fmt(WATER_BRIEFING.failingHouseholds) },
            { label: 'Days to repair', value: '34 → 2' },
            { label: 'Yearly cost', value: 'Ar 96M' },
          ],
          actions: [
            { title: 'Repair 4 water points', subtitle: 'Imongy, Ampamata, Ambanisarika, Jafaro' },
            { title: 'Area mechanic contract', subtitle: 'With spare parts in Ambovombe' },
          ],
          meta: '4 points to repair',
        },
        intermediate: {
          title: 'Maintenance now, expansion next dry season',
          summary: 'Fund repairs first, then build in the two villages with the longest trips once the mechanic contract is in place.',
          mapNote: 'The four repairs, and the two villages that would get new points.',
          stats: [
            { label: 'Households served', value: fmt(WATER_BRIEFING.failingHouseholds + WATER_BRIEFING.next.households) },
            { label: 'Cost, 12 months', value: 'Ar 416M' },
          ],
          actions: [{ title: `New points in ${WATER_BRIEFING.next.names.join(' and ')}`, subtitle: 'After the repairs' }],
          meta: 'Repairs, then 2 new points',
        },
        long: {
          title: 'Expand to unserved villages, maintenance included',
          summary: 'Build in the four unfunded villages with the longest trips, each with a water committee and mechanic from day one.',
          mapNote: 'The four unserved villages that would get new points.',
          stats: [
            { label: 'Households reached', value: fmt(WATER_BRIEFING.expansion.households) },
            { label: 'Build cost', value: 'Ar 640M' },
          ],
          actions: [{ title: '4 new water points', subtitle: 'With committees and fees agreed first' }],
          meta: '4 new points',
        },
      }),
    },
    stateId,
  )

const ministries: ExperienceBuilder = (stateId) =>
  experience(
    {
      id: 'mdg-finding-ministries',
      prompt: 'Which ministries are furthest from their targets, and what should the Presidency do about it?',
      read: `Reading ${MINISTRIES_BRIEFING.count * 3} KPIs across ${MINISTRIES_BRIEFING.count} ministries, January to November 2026…`,
      search: 'Comparing each ministry’s realization by region and against last year…',
      reason: 'Finding what the lagging ministries have in common, and weighing three responses…',
      headline: `Ministries have realized ${MINISTRIES_BRIEFING.average}% of their KPI targets this year. ${MINISTRIES_BRIEFING.onTarget} are on target and ${MINISTRIES_BRIEFING.conflict} in conflict.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `${MINISTRIES_BRIEFING.worst.map((item) => `${item.label} ${item.value}%`).join(', ')} are furthest from their targets.`,
        `Water (${MINISTRIES_BRIEFING.water}%), Energy (${MINISTRIES_BRIEFING.energy}%) and Agriculture (${MINISTRIES_BRIEFING.agriculture}%) lag on the KPIs this briefing covers.`,
        'Realization is lowest in the south and west, below 60% in Androy, Melaky, Atsimo-Atsinanana and Fitovinany.',
      ],
      cause: [
        'The lagging KPIs measure upkeep and service, such as repairs, prices and outage hours, rather than construction.',
        'Budgets are released for new works; maintenance and operations get what is left.',
        'The south and west have the fewest staff per commune and the longest supply lines.',
      ],
      chart: chartComponent(
        'mdg-finding-ministries-ranked',
        {
          type: 'bars',
          title: 'Furthest from target',
          value: `${MINISTRIES_BRIEFING.average}%`,
          unit: 'average KPI realization',
          color: STATUS.critical,
          rows: [...MINISTRIES_BRIEFING.ranked].reverse().slice(0, 6).map((row) => ({ label: row.label, value: row.value, display: `${row.value}%` })),
        },
        'Share of each ministry’s KPI targets realized, 2026 to date.',
      ),
      map: { place: 'mdg-ministries', title: 'KPI realization by region', tag: 'Madagascar', meta: `${MINISTRIES_BRIEFING.average}% average` },
      solutionsIntro: 'Review the lagging ministries monthly now, tie budget releases to delivery, and build delivery capacity in the south and west.',
      solutions: responses('mdg-ministries', 'Madagascar', {
        immediate: {
          title: 'Monthly delivery reviews for the lagging ministries',
          summary: 'The Presidency reviews the furthest-behind ministries each month on their weakest KPI, with a named owner and a recovery date.',
          mapNote: 'Realization by region across all ministries.',
          stats: [
            { label: 'Ministries reviewed', value: `${MINISTRIES_BRIEFING.worst.length}` },
            { label: 'First review', value: 'Dec 17' },
          ],
          actions: MINISTRIES_BRIEFING.worst.map((item) => ({ title: item.label, subtitle: `${item.value}% realized` })),
          meta: 'All regions',
        },
        intermediate: {
          title: 'Tie budget releases to KPI realization',
          summary: 'Release the second half of operating budgets against maintenance and service KPIs, not only completed works.',
          mapNote: 'The southern and western regions where the gap is largest.',
          stats: [
            { label: 'Operating budgets covered', value: 'Ar 1.4T' },
            { label: 'Starts with the budget', value: '2027' },
          ],
          actions: [{ title: 'Budget circular', subtitle: 'Ministry of Economy and Finance' }],
          meta: 'South and west',
        },
        long: {
          title: 'Regional delivery units in the south and west',
          summary: 'Place a small delivery unit with each of the five lagging regions’ governors to track and unblock ministry KPIs locally.',
          mapNote: 'The five regions that would host delivery units.',
          stats: [
            { label: 'Regions', value: '5' },
            { label: 'Staff', value: '25' },
            { label: 'Yearly cost', value: 'Ar 2.1B' },
          ],
          actions: [{ title: 'Five delivery units', subtitle: 'Office of the Presidency, with the governors' }],
          meta: '5 regional units',
        },
      }),
    },
    stateId,
  )

export const MDG_EXPERIENCES: Record<string, ExperienceBuilder> = {
  'mdg-power': power,
  'mdg-rice': rice,
  [MDG_RICE_ALERT_ID]: riceAlert,
  'mdg-cyclone': cyclone,
  'mdg-water': water,
  'mdg-ministries': ministries,
}

/** The alert the Aurora raises for the rice forecast; Tell me more and View both open the rice map. */
const RICE_ALERT: FindingToastItem = {
  id: MDG_RICE_ALERT_ID,
  type: 'ai',
  severity: 'alert',
  viewOpensAsk: true,
  title: 'Rice price warning',
  domain: 'Food Security',
  before: 'Retail rice still looks normal, but ',
  highlight: `${RICE_BRIEFING.market} could pay ${RICE_BRIEFING.forecastRange} more by mid-January`,
  after: `, against ${RICE_BRIEFING.pastRise} in past lean seasons: wholesale prices are up ${RICE_BRIEFING.wholesaleRise}, against ${RICE_BRIEFING.steadiest.wholesale} in ${RICE_BRIEFING.steadiest.name}`,
}

export const MDG_ALERT: SpaceAlert = { alert: RICE_ALERT, label: 'Rice price warning', hint: `Aurora alert: ${RICE_BRIEFING.market} rice forecast to rise` }
