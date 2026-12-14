import { useEffect, useRef } from 'react'
import type { Project } from '../content'
import { useI18n } from '../i18n'
import { IconArrowUpRight, IconClose } from './icons'

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project | null
  onClose: () => void
}) {
  const { c, lang } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!project) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  if (!project) return null

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label={c.modal.close}
        >
          <IconClose size={17} />
        </button>

        <div className="modal-shot">
          <img
            src={project.shot}
            alt={`${project.name[lang]} — ${project.category[lang]}`}
            width={1440}
            height={900}
          />
        </div>

        <div className="modal-body">
          <p className="work-meta">
            <span className="project-cat">{project.category[lang]}</span>
            <span className="work-dot" aria-hidden="true" />
            <span className="project-year">{project.year}</span>
          </p>

          <h3 className="modal-title" id="project-modal-title">
            {project.name[lang]}
            <span className="project-latin">{project.latin}</span>
          </h3>

          <p className="modal-summary">{project.result[lang]}</p>

          <h4 className="modal-label">{c.modal.problem}</h4>
          <p className="work-summary">{project.caseStudy.problem[lang]}</p>

          <h4 className="modal-label">{c.modal.approach}</h4>
          <p className="work-summary">{project.caseStudy.approach[lang]}</p>

          <h4 className="modal-label">{c.modal.result}</h4>
          <p className="work-summary">{project.caseStudy.result[lang]}</p>

          <h4 className="modal-label">{c.modal.stack}</h4>
          <ul className="tags">
            {project.stack.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <p className="modal-note">{c.modal.note}</p>

          <div className="modal-actions">
            <a className="btn btn-primary" href={project.url} target="_blank" rel="noopener noreferrer">
              {c.modal.visit}
              <IconArrowUpRight size={17} />
            </a>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              {c.modal.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
