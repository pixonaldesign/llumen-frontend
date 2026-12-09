import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import styles from './MdgIntro.module.css'

const ASSETS = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/llumen-assets/intro`
const logo = (name: string) => `${ASSETS}/${name}.png`
const partner = (name: string) => `${ASSETS}/partners/${name}.svg`

/** White marks, sourced from Wikimedia Commons and recoloured. */
const PARTNERS = [
  { name: 'deloitte', alt: 'Deloitte' },
  { name: 'pwc', alt: 'PwC' },
  { name: 'wsp', alt: 'WSP' },
  { name: 'tomtom', alt: 'TomTom' },
  { name: 'vodafone', alt: 'Vodafone' },
  { name: 'ptv', alt: 'PTV Group' },
  { name: 'wef', alt: 'World Economic Forum' },
]

const CLIENTS = [
  { name: 'executive-office', alt: 'The Executive Office' },
  { name: 'uae-cabinet', alt: 'United Arab Emirates, The Cabinet' },
  { name: 'dubai-municipality', alt: 'Dubai Municipality' },
  { name: 'executive-council', alt: 'The Executive Council' },
  { name: 'abu-dhabi-government', alt: 'Government of Abu Dhabi' },
]

const LAST_SLIDE = 2

/**
 * Madagascar client branch: three slides over the map before the Briefing. Pixonal and its partners over the
 * turning globe, then who Pixonal works for over the region, then the command centre's name as the map flies over
 * Madagascar; next from there hands over to the Briefing (`onEnter`), its page fading in over the map.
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
  /** The map follows the slide: the turning hemisphere, the Madagascar region, then the island itself. */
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
      if (event.key === 'ArrowRight') {
        if (slide === LAST_SLIDE) onEnter()
        else setSlide(slide + 1)
      } else if (event.key === 'ArrowLeft') setSlide(Math.max(0, slide - 1))
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, slide, onEnter])

  /** Each slide keeps its own buttons, so the outgoing one fades out as it was. */
  const nav = (at: number) => (
    <div className={styles.actions}>
      {at > 0 ? (
        <button type="button" className={styles.round} aria-label="Back" onClick={() => setSlide(at - 1)}>
          <ArrowLeft size={20} weight="regular" aria-hidden />
        </button>
      ) : null}
      <button
        type="button"
        className={styles.round}
        aria-label={at === LAST_SLIDE ? 'Enter' : 'Next'}
        onClick={() => (at === LAST_SLIDE ? onEnter() : setSlide(at + 1))}
      >
        <ArrowRight size={20} weight="regular" aria-hidden />
      </button>
    </div>
  )

  return (
    <div
      className={styles.layer}
      data-shown={shown}
      data-slide={slide}
      inert={!shown}
      style={{ ['--intro-delay' as string]: `${delay}ms` } as CSSProperties}
    >
      <div className={styles.shade} aria-hidden />
      {/* The first slide carries its own logo, centred over the headline; this one tops the others. */}
      <img className={styles.pixonal} src={logo('pixonal')} alt="Pixonal" data-active={slide > 0} />

      <section className={styles.slide} data-active={slide === 0} inert={slide !== 0} aria-label="Pixonal">
        <div className={styles.hero}>
          <img className={styles.heroLogo} src={logo('pixonal')} alt="Pixonal" />
          <h1 className={styles.title}>Command Rooms for World Leaders</h1>
        </div>
        <div className={styles.footer}>
          <div className={styles.partnerBlock}>
            <p className={styles.partnersLabel}>Trusted partners</p>
            <ul className={styles.partners} aria-label="Trusted partners">
              {PARTNERS.map((item) => (
                <li key={item.name}>
                  <img className={styles.partnerLogo} data-logo={item.name} src={partner(item.name)} alt={item.alt} />
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.legal}>
            <small className={styles.copyright}>© {new Date().getFullYear()} Pixonal. All rights reserved.</small>
            {nav(0)}
          </div>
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
        {nav(1)}
      </section>

      <section className={styles.slide} data-active={slide === 2} inert={slide !== 2} aria-label="Madagascar">
        <div className={styles.hero}>
          <h1 className={styles.title}>
            <span>Madagascar Presidential</span> <span>Multi-Domain Command Center</span>
          </h1>
        </div>
        {nav(2)}
      </section>
    </div>
  )
}
