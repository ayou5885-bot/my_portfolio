import { useI18n } from '../i18n'
import { Reveal } from './Reveal'
import { IconArrowDown, IconArrowUpRight, IconSpark } from './icons'

export function Hero() {
  const { c } = useI18n()
  const strip = c.hero.strip

  return (
    <section className="hero" id="top">
      <span className="hero-glow" aria-hidden="true" />

      <div className="shell hero-grid">
        <Reveal className="hero-copy">
          <span className="badge">
            <span className="badge-dot" aria-hidden="true" />
            {c.hero.badge}
          </span>

          <h1 className="h1">
            {c.hero.titleA} <br />
            <span className="accent">{c.hero.titleB}</span>
          </h1>

          <p className="lead">{c.hero.sub}</p>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#contact">
              {c.hero.primary}
              <IconArrowUpRight size={18} />
            </a>
            <a className="btn btn-ghost" href="#work">
              {c.hero.secondary}
              <IconArrowDown size={18} />
            </a>
          </div>
        </Reveal>

        <Reveal delay={90} className="hero-visual">
          <div className="stage glass">
            <div className="stage-bar">
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="stage-url">tarab-psi.vercel.app</span>
            </div>

            <div className="stage-shot">
              <img
                src="/shots/tarab.webp"
                alt="TARAB — home page"
                width={1440}
                height={900}
                fetchPriority="high"
              />
            </div>

            <span className="stage-caption">
              <IconSpark size={13} />
              {c.hero.cardLabel}
            </span>

            <div className="stage-chip glass">
              <img src="/shots/lumea.webp" alt="LUMÉA — store page" width={1440} height={900} loading="lazy" />
              <span>LUMÉA · STORE</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={140} className="hero-stats">
          <dl className="stats">
            {c.hero.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <dd>{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...strip, ...strip].map((item, index) => (
            <span key={`${item}-${index}`} className="marquee-item">
              {item}
              <span className="marquee-dot" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
