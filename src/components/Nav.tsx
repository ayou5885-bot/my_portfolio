import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import type { Lang } from '../content'
import { IconClose, IconMenu } from './icons'

const LANGS: { code: Lang; label: string }[] = [
  { code: 'ar', label: 'AR' },
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
]

export function Nav() {
  const { c, lang, setLang } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '#work', label: c.nav.work },
    { href: '#services', label: c.nav.services },
    { href: '#pricing', label: c.nav.pricing },
    { href: '#process', label: c.nav.process },
    { href: '#faq', label: c.nav.faq },
  ]

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="shell">
        <div className="nav-bar glass">
          <a className="brand" href="#top" aria-label={c.footer.studio}>
            <span className="brand-mark" aria-hidden="true">
              A
            </span>
            <span className="brand-name">
              AYO<span className="brand-dot">.</span>DEV
            </span>
          </a>

          <nav className="nav-links" aria-label={c.nav.menu}>
            {links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <div className="lang" role="group" aria-label={c.nav.lang}>
              {LANGS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  aria-pressed={lang === item.code}
                  className={lang === item.code ? 'is-active' : ''}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <a className="btn btn-primary nav-cta" href="#contact">
              {c.nav.cta}
            </a>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? c.nav.close : c.nav.menu}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="mobile-panel glass" id="mobile-menu">
          <nav aria-label={c.nav.menu}>
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)}>
              {c.nav.contact}
            </a>
          </nav>
          <a className="btn btn-primary" href="#contact" onClick={() => setOpen(false)}>
            {c.nav.cta}
          </a>
        </div>
      )}
    </header>
  )
}
