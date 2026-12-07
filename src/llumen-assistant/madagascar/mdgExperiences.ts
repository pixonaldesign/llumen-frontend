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
import { TRAFFIC_BRIEFING } from './trafficScenario'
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
  cycloneExperience('mdg-finding-cyclone', `Where has relief still not reached people in the Gezani reconstruction, and how do we reach ${CYCLONE_BRIEFING.focus}?`, stateId)

const MDG_CYCLONE_ALERT_ID = 'mdg-cyclone-alert'

const cycloneAlert: ExperienceBuilder = (stateId) =>
  cycloneExperience('mdg-alert-cyclone', 'Brief me on the Cyclone Gezani relief alert: which communities require an immediate response?', stateId)

function cycloneExperience(id: string, prompt: string, stateId: Parameters<ExperienceBuilder>[0]) {
  return experience(
    {
      id,
      prompt,
      read: 'Reading commune needs reports, drone surveys, depot stocks and emergency fund releases for Atsinanana and Alaotra-Mangoro…',
      search: 'Checking road closures, bridge inspections, every vehicle’s assignment and every delivery’s proof…',
      reason: 'Planning dispatch routes, flagging conflicts between districts, and mapping three responses…',
      headline: `${CYCLONE_BRIEFING.waiting} communities with ${fmt(CYCLONE_BRIEFING.waitingHouseholds)} households have a verified need and no delivery. ${CYCLONE_BRIEFING.focus} is the largest.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `Of ${fmt(CYCLONE_BRIEFING.total)} affected households, ${fmt(CYCLONE_BRIEFING.reached)} have received relief with a signed distribution list.`,
        `${fmt(CYCLONE_BRIEFING.focusHouseholds)} households in ${CYCLONE_BRIEFING.focus} have waited three days, cut off by a landslide and a bridge awaiting inspection.`,
        'Truck T-04, the only free 4×4, is requested by two districts for the same window.',
        `${CYCLONE_BRIEFING.releasedPct}% of emergency funds are released, and one reported delivery, Anivorano Est, has no confirmation.`,
      ],
      cause: [
        'The road from Toamasina crosses the Rianila bridge at Brickaville, which needs inspecting before loaded trucks cross.',
        'The alternate from Moramanga can leave now but crosses a landslide on the RN2, arrives later with less, and needs the same truck as Ambatondrazaka’s medical run.',
        'Stock sits in three depots, and Moramanga, the largest, is furthest from the coast.',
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
        'Affected households in Atsinanana and Alaotra-Mangoro, Day 3 of the reconstruction. Communities and figures are simulated.',
      ),
      map: { place: 'mdg-cyclone', title: `Relief needs · Day 3`, tag: 'Atsinanana', meta: `${CYCLONE_BRIEFING.waiting} communities waiting` },
      solutionsHeading: 'Three responses',
      solutionsIntro: `Reach ${CYCLONE_BRIEFING.focus} today, settle the truck conflict without delaying the medical run, and pre-position stock before the next cyclone.`,
      solutions: responses('mdg-cyclone', 'Atsinanana', {
        immediate: {
          title: 'Dispatch from Toamasina once the bridge clears',
          summary: `The 14:00 inspection decides it: route A reaches every household in ${CYCLONE_BRIEFING.focus} by 19:00 with the full load.`,
          mapNote: 'Route A from the Toamasina depot along the RN2 to the Rianila bridge.',
          stats: [
            { label: 'Households reached', value: fmt(CYCLONE_BRIEFING.focusHouseholds) },
            { label: 'Arrives today', value: '19:00' },
            { label: 'Rice delivered', value: '28 t' },
          ],
          actions: [
            { title: 'Bridge inspection, 14:00', subtitle: 'Ministry of Public Works' },
            { title: 'Dispatch route A', subtitle: 'BNGRC Atsinanana' },
          ],
          meta: 'Route A, arrives 19:00',
        },
        intermediate: {
          title: 'Keep T-04 on the medical run, contract a second 4×4',
          summary: 'Ambatondrazaka keeps its medical run on time; a contracted truck takes route B overnight if the bridge fails.',
          mapNote: 'Route B from Moramanga and T-04’s medical run to Ambatondrazaka.',
          stats: [
            { label: 'Medical run', value: 'On time' },
            { label: `${CYCLONE_BRIEFING.focus} fallback`, value: 'Day 4' },
            { label: 'Contract', value: 'Ar 6.4M' },
          ],
          actions: [{ title: 'Contract a 4×4 in Moramanga', subtitle: 'Military-Civil Operations Center', detail: 'Contract and loading take 4 hours; the Delivery Unit records the spend.' }],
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
}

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
      prompt: 'Which commitments in the national delivery plan need my intervention?',
      read: `Reading this quarter’s ${MINISTRIES_BRIEFING.cabinet.due} targets, their mission-letter commitments, projects and evidence…`,
      search: 'Tracing overdue milestones to their causes, dependencies between ministries, and funds released and spent…',
      reason: 'Finding the decisions only the Presidency can unblock, and weighing three responses…',
      headline: `${MINISTRIES_BRIEFING.cabinet.met} of ${MINISTRIES_BRIEFING.cabinet.due} quarterly targets are met, ${MINISTRIES_BRIEFING.cabinet.share}%. One decision needs you: two inspected health facilities are waiting for Energy to connect them.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map.',
      problem: [
        `Health has ${MINISTRIES_BRIEFING.cabinet.healthOverdue} outstanding targets and Energy ${MINISTRIES_BRIEFING.cabinet.energyOverdue}; they share one blocked commitment.`,
        'The Sakaraha and Ankazoabo health centres are staffed and inspected, but have no power, so neither can receive patients.',
        `Health has spent ${MINISTRIES_BRIEFING.cabinet.healthSpend}% of its allocation and opened ${MINISTRIES_BRIEFING.cabinet.healthShare}% of facilities; irrigation has spent ${MINISTRIES_BRIEFING.cabinet.irrigationSpend}% of released funds.`,
      ],
      cause: [
        'Energy’s only two line crews in the south-west are committed to the Mandritsara substation until January.',
        'Neither ministry owns the connection date, so it has slipped at each review.',
        'Spending is reported against allocations, not against verified delivery, so the gap shows late.',
      ],
      chart: chartComponent(
        'mdg-finding-ministries-delivery',
        {
          type: 'bars',
          title: 'Quarterly targets met',
          value: `${MINISTRIES_BRIEFING.cabinet.share}%`,
          unit: `${MINISTRIES_BRIEFING.cabinet.met} of ${MINISTRIES_BRIEFING.cabinet.due} due`,
          color: STATUS.critical,
          rows: MINISTRIES_BRIEFING.cabinet.ministries.map((row) => ({ label: row.label, value: row.share, display: `${row.met} / ${row.due}` })),
        },
        'Targets met out of targets due this quarter, four illustrative ministries.',
      ),
      map: { place: 'mdg-ministries', title: 'Projects due this quarter', tag: 'Madagascar', meta: `${MINISTRIES_BRIEFING.cabinet.share}% of targets met` },
      solutionsIntro: 'Unblock the two facilities now, reconcile spending with verified delivery, and build delivery capacity in the regions that lag.',
      solutions: responses('mdg-ministries', 'Madagascar', {
        immediate: {
          title: 'Connect and open the two health facilities',
          summary: 'Reassign the Toliara line crew to both connections; Energy owns each connection date, Health each opening date, and the Delivery Unit checks the first patient visit.',
          mapNote: 'The two facilities, and the crew route from Toliara.',
          stats: [
            { label: 'Facilities open', value: 'Jan 19 · Jan 26' },
            { label: 'Funding', value: 'Ar 0.4B' },
            { label: 'Next review', value: 'Dec 17' },
          ],
          actions: [
            { title: 'Confirm both connection dates', subtitle: 'Minister for Energy' },
            { title: 'Commit to both opening dates', subtitle: 'Minister for Health' },
          ],
          meta: 'Decision by Dec 17',
        },
        intermediate: {
          title: 'Release funds against verified delivery',
          summary: 'The Delivery Unit reconciles each initiative’s spending with verified outputs before the next release, starting with Health and Irrigation.',
          mapNote: 'Health and Irrigation projects due this quarter.',
          stats: [
            { label: 'Health, spent against open', value: `${MINISTRIES_BRIEFING.cabinet.healthSpend}% · ${MINISTRIES_BRIEFING.cabinet.healthShare}%` },
            { label: 'Irrigation, released spent', value: `${MINISTRIES_BRIEFING.cabinet.irrigationSpend}%` },
            { label: 'Starts', value: 'Q1 2027' },
          ],
          actions: [{ title: 'Release circular', subtitle: 'Ministry of Economy and Finance, with the Delivery Unit' }],
          meta: 'Health and Irrigation',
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

const traffic: ExperienceBuilder = (stateId) =>
  experience(
    {
      id: 'mdg-finding-traffic',
      prompt: 'Why is Antananarivo’s morning traffic so slow, and what would move it?',
      read: 'Reading six traffic cameras and taxi-be GPS on seven corridors, 05:00 to 10:00…',
      search: 'Matching each slowdown to what the cameras see at the kerb, the junctions and the signals…',
      reason: 'Modelling three responses against the morning peak, and mapping each one…',
      headline: `The morning peak averages ${TRAFFIC_BRIEFING.averagePeak} km/h, ${TRAFFIC_BRIEFING.slowdown}% slower than at 05:00. ${TRAFFIC_BRIEFING.slowest.name} is the slowest at ${TRAFFIC_BRIEFING.slowest.peak} km/h.`,
      headlineDetail: 'Three responses follow, one per impact horizon, each on its own map. Click a camera on the map for its live view.',
      problem: [
        `Across the seven monitored corridors traffic slows from ${TRAFFIC_BRIEFING.averageFree} km/h at 05:00 to ${TRAFFIC_BRIEFING.averagePeak} km/h between 07:00 and 09:00, against ${TRAFFIC_BRIEFING.morning.typicalPeak} on a typical weekday.`,
        `A 24 km round trip across the centre takes ${TRAFFIC_BRIEFING.extraMin} minutes longer than in free flow.`,
        `${TRAFFIC_BRIEFING.slowest.name} carries ${fmt(TRAFFIC_BRIEFING.slowest.volume)} vehicles an hour at ${TRAFFIC_BRIEFING.slowest.peak} km/h, and its queue reaches back past Soarano by 08:00.`,
      ],
      cause: [
        'Cameras 01 and 02 count 140 taxi-be stops an hour in the traffic lane between Soarano and Analakely market.',
        'Double-parked delivery vans and market stalls narrow the avenue to one moving lane for most of the peak.',
        'Signals on the Anosy loop run fixed plans out of step, so platoons stop at every junction.',
      ],
      causeHeading: 'What is holding it up',
      chart: chartComponent(
        'mdg-finding-traffic-corridors',
        {
          type: 'bars',
          title: 'Peak speed by corridor',
          value: `${TRAFFIC_BRIEFING.slowest.peak} km/h`,
          unit: TRAFFIC_BRIEFING.slowest.name,
          color: STATUS.critical,
          rows: barRows(TRAFFIC_BRIEFING.corridors.map((row) => [row.label, row.value, `${row.value} km/h`])),
        },
        'Average speed between 07:00 and 09:00 today, from cameras and taxi-be GPS. Figures are simulated.',
      ),
      map: { place: 'mdg-traffic', title: 'Morning peak · 07:00 to 09:00', tag: 'Antananarivo', meta: `${TRAFFIC_BRIEFING.cameras} live cameras` },
      solutionsHeading: 'Three responses',
      solutionsIntro: 'Clear the kerb through Analakely now, retime the signals on the Anosy loop, and give buses their own lane in from the west.',
      solutions: responses('mdg-traffic', 'Antananarivo', {
        immediate: {
          title: 'Clear the Analakely kerb, 07:00 to 09:00',
          summary: 'Move taxi-be loading into the Soarano bay and enforce no-stopping along the avenue, watched from cameras 01 and 02.',
          mapNote: 'Avenue de l’Indépendance with the kerb cleared, and the Soarano loading bay.',
          stats: [
            { label: 'Peak speed', value: `${TRAFFIC_BRIEFING.slowest.peak} → 11 km/h` },
            { label: 'Queue at 08:00', value: '640 → 250 m' },
            { label: 'Starts', value: 'Monday' },
          ],
          actions: [{ title: 'No-stopping order and 12 wardens', subtitle: 'Commune urbaine d’Antananarivo, with the police' }],
          meta: 'Soarano loading bay',
        },
        intermediate: {
          title: 'Retime 14 signals on the Anosy loop',
          summary: 'Replace the fixed plans with a coordinated green wave, adjusted from camera counts every 15 minutes.',
          mapNote: 'The Anosy loop, with the corridors it relieves.',
          stats: [
            { label: 'Anosy – Mahamasina', value: '17 → 22 km/h' },
            { label: 'Hydrocarbures', value: '14 → 19 km/h' },
            { label: 'Cost', value: 'Ar 1.8B' },
          ],
          actions: [{ title: 'Signal controllers and timing study', subtitle: 'Ministry of Transport' }],
          meta: '14 junctions',
        },
        long: {
          title: 'A bus lane from Route Digue to Soarano',
          summary: 'Give taxi-be and buses their own lane in from the west, so the busiest corridor moves people rather than cars.',
          mapNote: 'The proposed lane along Route Digue and through Ampefiloha to Soarano.',
          stats: [
            { label: 'Riders an hour', value: '9,000' },
            { label: 'Bus trip, Digue to Soarano', value: '−18 min' },
            { label: 'Build cost', value: 'Ar 24B' },
          ],
          actions: [{ title: 'Design and land survey', subtitle: 'Ministry of Transport, with the Commune' }],
          meta: '6.8 km lane',
        },
      }),
    },
    stateId,
  )

export const MDG_EXPERIENCES: Record<string, ExperienceBuilder> = {
  'mdg-traffic': traffic,
  'mdg-power': power,
  'mdg-rice': rice,
  [MDG_RICE_ALERT_ID]: riceAlert,
  'mdg-cyclone': cyclone,
  [MDG_CYCLONE_ALERT_ID]: cycloneAlert,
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

/** The alert the Aurora raises as Cyclone Gezani's relief stalls; Tell me more opens the needs map, the storm playing. */
const CYCLONE_ALERT: FindingToastItem = {
  id: MDG_CYCLONE_ALERT_ID,
  type: 'ai',
  severity: 'alert',
  viewOpensAsk: true,
  title: 'Cyclone Gezani: relief response required',
  domain: 'Disaster Response',
  before: 'Following Cyclone Gezani, ',
  highlight: `${fmt(CYCLONE_BRIEFING.waitingHouseholds)} households in ${CYCLONE_BRIEFING.waiting} communities`,
  after: ` remain without relief on Day 3. The National Office for Risk and Disaster Management (BNGRC) recommends authorizing an immediate response, beginning with ${CYCLONE_BRIEFING.focus}, which is cut off by a landslide and a bridge awaiting inspection`,
}

export const MDG_ALERTS: SpaceAlert[] = [
  { alert: RICE_ALERT, label: 'Rice price warning', hint: `Aurora alert: ${RICE_BRIEFING.market} rice forecast to rise` },
  {
    alert: CYCLONE_ALERT,
    label: 'Cyclone Gezani: relief response required',
    hint: `Aurora alert: Cyclone Gezani, ${fmt(CYCLONE_BRIEFING.waitingHouseholds)} households still waiting for relief`,
  },
]
