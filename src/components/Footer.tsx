import { useI18n } from '../i18n'
import { EMAIL, WHATSAPP_URL } from '../site'
import { IconArrowUp, IconChat, IconMail } from './icons'

export function Footer() {
  const { c } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <div className="footer-brand">
            <p className="footer-monogram">
              AYO<span>.</span>DEV
            </p>
            <p className="footer-tagline">{c.footer.tagline}</p>
            <div className="footer-icons">
              <a href={`mailto:${EMAIL}`} aria-label={c.contact.emailLabel} title={EMAIL}>
                <IconMail size={18} />
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={c.contact.whatsapp}>
                <IconChat size={18} />
              </a>
            </div>
          </div>

          <nav className="footer-nav" aria-label={c.nav.menu}>
            <a href="#work">{c.nav.work}</a>
            <a href="#services">{c.nav.services}</a>
            <a href="#pricing">{c.nav.pricing}</a>
            <a href="#process">{c.nav.process}</a>
            <a href="#faq">{c.nav.faq}</a>
            <a href="#contact">{c.nav.contact}</a>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-demo">{c.footer.demo}</p>
          <p className="footer-meta">
            © {year} {c.footer.studio} — {c.footer.rights}
          </p>
          <p className="footer-meta footer-built">{c.footer.built}</p>
          <a className="back-top" href="#top">
            {c.footer.back}
            <IconArrowUp size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
