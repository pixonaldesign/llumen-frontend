import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import styles from './MdgIntro.module.css'

const ASSETS = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/llumen-assets/intro`
const logo = (name: string) => `${ASSETS}/${name}.png`

type Fact = { label: string; value?: string; logos?: { name: string; alt: string }[] }

const FACTS: Fact[] = [
  { label: 'Founded', value: '2016' },
  { label: 'Team', value: '40+' },
  { label: 'Born', value: 'United Arab Emirates' },
  {
    label: 'Trusted by',
    logos: [
      { name: 'deloitte', alt: 'Deloitte' },
      { name: 'pwc', alt: 'PwC' },
      { name: 'wef', alt: 'World Economic Forum' },
    ],
  },
  { label: 'Partnerships', value: 'TomTom, Aimsun, Microsoft Azure' },
  { label: 'Awards', value: 'Red Dot award winner' },
]

const CLIENTS = [
  { name: 'executive-office', alt: 'The Executive Office' },
  { name: 'uae-cabinet', alt: 'United Arab Emirates, The Cabinet' },
  { name: 'dubai-municipality', alt: 'Dubai Municipality' },
  { name: 'executive-council', alt: 'The Executive Council' },
  { name: 'abu-dhabi-government', alt: 'Government of Abu Dhabi' },
]

/**
 * Madagascar client branch: two slides over the slowly turning globe before the Briefing. The first names the
 * command centre over Pixonal's facts, the second shows who Pixonal works for; Launch product hands over to the
 * Briefing (`onEnter`), the map flying into Madagascar's first finding.
 */
export function MdgIntro({
  shown,
  delay,
  onEnter,
  onSlideChange,
}: {
  shown: boolean
  delay: number
  onEnter: () => void
  /** The map follows the slide: the turning hemisphere on the first, the Madagascar region on the second. */
  onSlideChange?: (slide: number) => void
}) {
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    onSlideChange?.(slide)
  }, [slide, onSlideChange])

  useEffect(() => {
    if (!shown) return
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'ArrowRight') setSlide(1)
      else if (event.key === 'ArrowLeft') setSlide(0)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])

  return (
    <div
      className={styles.layer}
      data-shown={shown}
      inert={!shown}
      style={{ ['--intro-delay' as string]: `${delay}ms` } as CSSProperties}
    >
      <div className={styles.shade} aria-hidden />
      {/* The first slide carries its own logo, centred over the headline; this one tops the second slide. */}
      <img className={styles.pixonal} src={logo('pixonal')} alt="Pixonal" data-active={slide === 1} />

      <section className={styles.slide} data-active={slide === 0} inert={slide !== 0} aria-label="Introduction">
        <div className={styles.hero}>
          <img className={styles.heroLogo} src={logo('pixonal')} alt="Pixonal" />
          <h1 className={styles.title}>
            <span>Madagascar Presidential</span> <span>All Domain Command Center</span>
          </h1>
        </div>
        <div className={styles.footer}>
          <dl className={styles.facts}>
            {FACTS.map((fact) => (
              <div key={fact.label} className={styles.fact}>
                <dt className={styles.factLabel}>{fact.label}</dt>
                <dd className={styles.factValue}>
                  {fact.logos ? (
                    <span className={styles.trusted}>
                      {fact.logos.map((item) => (
                        <img key={item.name} className={styles.trustedLogo} data-logo={item.name} src={logo(item.name)} alt={item.alt} />
                      ))}
                    </span>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <button type="button" className={styles.round} aria-label="Next" onClick={() => setSlide(1)}>
            <ArrowRight size={20} weight="regular" aria-hidden />
          </button>
        </div>
      </section>

      <section className={styles.slide} data-active={slide === 1} inert={slide !== 1} aria-label="Who we work with">
        <div className={styles.clientsBody}>
          <p className={styles.statement}>
            Our software enables governments and enterprises to understand what is happening, detect what is forming,
            and coordinate action in real time.
          </p>
          <ul className={styles.clients}>
            {CLIENTS.map((client) => (
              <li key={client.name}>
                <img className={styles.clientLogo} data-logo={client.name} src={logo(client.name)} alt={client.alt} />
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.round} aria-label="Back" onClick={() => setSlide(0)}>
            <ArrowLeft size={20} weight="regular" aria-hidden />
          </button>
          <button type="button" className={styles.launch} onClick={onEnter}>
            Launch product
            <ArrowRight size={18} weight="regular" aria-hidden />
          </button>
        </div>
      </section>
    </div>
  )
}
