import { useState, type CSSProperties } from 'react'
import { projects, type Project } from '../content'
import { useI18n } from '../i18n'
import { Reveal } from './Reveal'
import { ProjectModal } from './ProjectModal'
import { IconArrowUpRight } from './icons'

export function Work() {
  const { c, lang } = useI18n()
  const [active, setActive] = useState<Project | null>(null)

  return (
    <section className="section" id="work">
      <div className="shell">
        <Reveal>
          <header className="head">
            <p className="head-label">
              <span className="head-index">{c.work.label.split('—')[0].trim()}</span>
              <span className="head-rule" aria-hidden="true" />
              <span>{(c.work.label.split('—')[1] ?? c.work.label).trim()}</span>
            </p>
            <h2 className="h2">{c.work.title}</h2>
            <p className="section-sub">{c.work.sub}</p>
          </header>
        </Reveal>

        <div className="work-list">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={40}>
              <article className="work-row" style={{ '--tone': project.tone } as CSSProperties}>
                <span className="work-num">{String(index + 1).padStart(2, '0')}</span>

                <div className="work-copy">
                  <p className="work-meta">
                    <span className="project-cat">{project.category[lang]}</span>
                    <span className="work-dot" aria-hidden="true" />
                    <span className="project-year">{project.year}</span>
                  </p>

                  <h3 className="work-title">
                    {project.name[lang]}
                    <span className="project-latin">{project.latin}</span>
                  </h3>

                  <p className="work-summary">
                    <span className="project-cat">{c.work.problem}</span> — {project.problem[lang]}
                  </p>
                  <p className="work-summary">
                    <span className="project-cat">{c.work.result}</span> — {project.result[lang]}
                  </p>

                  <ul className="tags" aria-label={c.modal.stack}>
                    {project.stack.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>

                  <div className="work-actions">
                    <a
                      className="link-arrow"
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {c.work.open}
                      <IconArrowUpRight size={15} />
                    </a>
                    <button type="button" className="link-quiet" onClick={() => setActive(project)}>
                      {c.work.details}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="work-thumb"
                  onClick={() => setActive(project)}
                  aria-label={`${c.work.details} — ${project.name[lang]}`}
                >
                  <img
                    src={project.shot}
                    alt={`${project.name[lang]} — ${project.category[lang]}`}
                    width={1440}
                    height={900}
                    loading="lazy"
                  />
                  <span className="work-demo">{c.work.demo}</span>
                </button>
              </article>
            </Reveal>
          ))}
        </div>

        <p className="section-sub" style={{ marginBlockStart: '22px' }}>
          {c.work.note}
        </p>

        <Reveal>
          <p className="section-sub" style={{ marginBlockStart: '26px' }}>
            <strong>{c.work.yourTitle}.</strong> {c.work.yourBody}
          </p>
          <div className="hero-actions" style={{ marginBlockStart: '18px' }}>
            <a className="btn btn-primary" href="#contact">
              {c.work.yourCta}
              <IconArrowUpRight size={18} />
            </a>
          </div>
          <p className="section-sub">{c.work.teaser}</p>
        </Reveal>
      </div>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </section>
  )
}
