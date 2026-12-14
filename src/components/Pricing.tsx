import { packages, type Package } from '../content'
import { useI18n } from '../i18n'
import { Reveal } from './Reveal'
import { IconArrowUpRight, IconCode, IconInterface, IconStack, IconSystem } from './icons'

const packageIcons: Record<Package['key'], typeof IconInterface> = {
  landing: IconInterface,
  pages: IconCode,
  database: IconStack,
  system: IconSystem,
}

export function Pricing() {
  const { c, lang } = useI18n()

  return (
    <section className="section" id="pricing">
      <div className="shell">
        <Reveal>
          <header className="head">
            <p className="head-label">
              <span className="head-index">{c.pricing.label.split('—')[0].trim()}</span>
              <span className="head-rule" aria-hidden="true" />
              <span>{(c.pricing.label.split('—')[1] ?? c.pricing.label).trim()}</span>
            </p>
            <h2 className="h2">{c.pricing.title}</h2>
            <p className="section-sub">{c.pricing.sub}</p>
          </header>
        </Reveal>

        <div className="services">
          {packages.map((item, index) => {
            const Icon = packageIcons[item.key]
            return (
              <Reveal key={item.key} delay={index * 50}>
                <article className="service">
                  <span className="service-icon">
                    <Icon size={26} />
                  </span>
                  <h3>{item.name[lang]}</h3>
                  <div>
                    <p>
                      <strong>{item.price[lang]}</strong> — {item.body[lang]}
                    </p>
                    <ul className="tags" aria-label={c.pricing.includes}>
                      {item.includes[lang].map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                  <span className="service-num">{String(index + 1).padStart(2, '0')}</span>
                </article>
              </Reveal>
            )
          })}
        </div>

        <p className="section-sub" style={{ marginBlockStart: '22px' }}>
          {c.pricing.note}
        </p>

        <div className="hero-actions" style={{ marginBlockStart: '18px' }}>
          <a className="btn btn-primary" href="#contact">
            {c.hero.primary}
            <IconArrowUpRight size={18} />
          </a>
        </div>

        <p className="section-sub">{c.pricing.teaser}</p>
      </div>
    </section>
  )
}
