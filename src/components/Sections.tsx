import { process, services, type Service } from '../content'
import { useI18n } from '../i18n'
import { Reveal } from './Reveal'
import { IconArrowUpRight, IconInterface, IconRoute, IconSearch, IconShield, IconShip, IconStack, IconStore } from './icons'

const serviceIcons: Record<Service['key'], typeof IconInterface> = {
  web: IconInterface,
  store: IconStore,
  booking: IconRoute,
  care: IconShield,
}

const processIcons = [IconSearch, IconRoute, IconStack, IconShip]

function Head({ label, title, sub }: { label: string; title: string; sub: string }) {
  const [index, name] = label.split('—')
  return (
    <Reveal>
      <header className="head">
        <p className="head-label">
          <span className="head-index">{index.trim()}</span>
          <span className="head-rule" aria-hidden="true" />
          <span>{(name ?? index).trim()}</span>
        </p>
        <h2 className="h2">{title}</h2>
        <p className="section-sub">{sub}</p>
      </header>
    </Reveal>
  )
}

export function Proof() {
  const { c } = useI18n()
  return (
    <section className="section" id="proof">
      <div className="shell">
        <Head label={c.proof.label} title={c.proof.title} sub={c.proof.sub} />

        <div className="spec">
          {c.proof.groups.map((group, index) => (
            <Reveal key={group.title} delay={index * 50}>
              <section className="spec-group">
                <h3>
                  <span className="spec-dot" aria-hidden="true" />
                  {group.title}
                </h3>
                <ul className="spec-list">
                  {group.items.map((item) => (
                    <li key={item}>
                      <span>{item}</span>
                      <i aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>

        <p className="section-sub" style={{ marginBlockStart: '26px' }}>
          {c.proof.teaser}
        </p>
      </div>
    </section>
  )
}

export function Services() {
  const { c, lang } = useI18n()
  return (
    <section className="section" id="services">
      <div className="shell">
        <Head label={c.services.label} title={c.services.title} sub={c.services.sub} />

        <div className="services">
          {services.map((service, index) => {
            const Icon = serviceIcons[service.key]
            return (
              <Reveal key={service.key} delay={index * 50}>
                <article className="service">
                  <span className="service-icon">
                    <Icon size={26} />
                  </span>
                  <h3>{service.title[lang]}</h3>
                  <div>
                    <p>{service.benefit[lang]}</p>
                    <ul className="tags" aria-label={c.services.includes}>
                      {service.includes[lang].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <span className="service-num">{String(index + 1).padStart(2, '0')}</span>
                </article>
              </Reveal>
            )
          })}
        </div>

        <p className="section-sub" style={{ marginBlockStart: '26px' }}>
          {c.services.teaser}
        </p>
      </div>
    </section>
  )
}

export function Process() {
  const { c, lang } = useI18n()
  return (
    <section className="section" id="process">
      <div className="shell">
        <Head label={c.process.label} title={c.process.title} sub={c.process.sub} />

        <ol className="steps">
          {process.map((step, index) => {
            const Icon = processIcons[index] ?? IconSearch
            return (
              <Reveal key={step.title.en} delay={index * 60}>
                <li className="step">
                  <div className="step-top">
                    <span className="step-num">{String(index + 1).padStart(2, '0')}</span>
                    <Icon size={22} className="step-icon" />
                  </div>
                  <h3>{step.title[lang]}</h3>
                  <p>{step.body[lang]}</p>
                  <p>
                    <strong>{c.process.time}:</strong> {step.time[lang]}
                  </p>
                  <p>
                    <strong>{c.process.you}:</strong> {step.you[lang]}
                  </p>
                </li>
              </Reveal>
            )
          })}
        </ol>

        <div className="hero-actions" style={{ marginBlockStart: '26px' }}>
          <a className="btn btn-primary" href="#contact">
            {c.hero.primary}
            <IconArrowUpRight size={18} />
          </a>
        </div>

        <p className="section-sub">{c.process.teaser}</p>
      </div>
    </section>
  )
}

export function Faq() {
  const { c } = useI18n()
  return (
    <section className="section" id="faq">
      <div className="shell">
        <Head label={c.faq.label} title={c.faq.title} sub={c.faq.sub} />

        <div className="about-blocks">
          {c.faq.items.map((item, index) => (
            <Reveal key={item.q} delay={index * 40}>
              <article className="about-block">
                <span className="about-index">{String(index + 1).padStart(2, '0')}</span>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="section-sub" style={{ marginBlockStart: '26px' }}>
          {c.faq.teaser}
        </p>
      </div>
    </section>
  )
}
