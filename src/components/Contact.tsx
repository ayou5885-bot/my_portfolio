import { useState, type FormEvent } from 'react'
import { cooldownLeft, markSent, readFields } from '../lib/contact'
import { useI18n } from '../i18n'
import { EMAIL, WHATSAPP_URL } from '../site'
import { Reveal } from './Reveal'
import { Turnstile } from './Turnstile'
import { IconArrowUpRight, IconChat, IconCheck, IconMail, IconWarn } from './icons'

type Status = 'idle' | 'sending' | 'ok' | 'error' | 'invalid' | 'wait' | 'captcha' | 'blocked'

const ENDPOINT = '/api/contact'
const SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() ?? ''

export function Contact() {
  const { c, lang } = useI18n()
  const [status, setStatus] = useState<Status>('idle')
  const [token, setToken] = useState<string | null>(null)
  const [resetSignal, setResetSignal] = useState(0)

  function resetCaptcha() {
    setToken(null)
    setResetSignal((n) => n + 1)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)

    // Honeypot: bots fill hidden fields, humans never see them. The server
    // repeats this check; this copy only saves a request.
    if (data.get('company') || data.get('botcheck')) return

    const fields = readFields(data)
    if (!fields) {
      setStatus('invalid')
      return
    }

    if (cooldownLeft() > 0) {
      setStatus('wait')
      return
    }

    if (!token) {
      setStatus('captcha')
      return
    }

    setStatus('sending')
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: fields.name,
          email: fields.email,
          business: fields.business,
          message: fields.message,
          turnstileToken: token,
        }),
      })

      if (response.ok) {
        setStatus('ok')
        markSent()
        form.reset()
        resetCaptcha()
        return
      }

      resetCaptcha()
      if (response.status === 429) setStatus('blocked')
      else if (response.status === 400) setStatus('invalid')
      else if (response.status === 403) setStatus('captcha')
      else setStatus('error')
    } catch {
      resetCaptcha()
      setStatus('error')
    }
  }

  return (
    <section className="section contact-section" id="contact">
      <div className="shell">
        <div className="contact-grid">
          <Reveal className="contact-intro">
            <header className="head">
              <p className="head-label">
                <span className="head-index">{c.contact.label.split('—')[0].trim()}</span>
                <span className="head-rule" aria-hidden="true" />
                <span>{(c.contact.label.split('—')[1] ?? c.contact.label).trim()}</span>
              </p>
              <h2 className="h2 contact-title">{c.contact.title}</h2>
              <p className="section-sub">{c.contact.sub}</p>
            </header>

            <a className="contact-email" href={`mailto:${EMAIL}`} dir="ltr">
              {EMAIL}
              <IconArrowUpRight size={22} />
            </a>

            <p className="contact-reply">
              <span className="badge-dot" aria-hidden="true" />
              {c.contact.reply}
            </p>

            <div className="contact-links">
              <a className="contact-link" href={`mailto:${EMAIL}`}>
                <span className="icon-box">
                  <IconMail size={20} />
                </span>
                <span>
                  <small>{c.contact.emailLabel}</small>
                  <strong>{EMAIL}</strong>
                </span>
                <IconArrowUpRight size={16} />
              </a>

              <a
                className="contact-link"
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={c.contact.whatsapp}
              >
                <span className="icon-box">
                  <IconChat size={20} />
                </span>
                <span>
                  <small>{c.contact.whatsapp}</small>
                  <strong>WhatsApp</strong>
                </span>
                <IconArrowUpRight size={16} />
              </a>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <form className="contact-form glass" onSubmit={onSubmit}>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="name">{c.contact.name}</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder={c.contact.namePh}
                  />
                </div>
                <div className="field">
                  <label htmlFor="email">{c.contact.email}</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    dir="ltr"
                    placeholder={c.contact.emailPh}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="business">{c.contact.business}</label>
                <select id="business" name="business" defaultValue={c.contact.businessOptions[0]}>
                  {c.contact.businessOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="message">{c.contact.message}</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                  placeholder={c.contact.messagePh}
                />
              </div>

              <div className="honeypot" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <input type="hidden" name="turnstileToken" value={token ?? ''} readOnly />

              <Turnstile
                siteKey={SITE_KEY}
                lang={lang}
                label={c.contact.turnstile}
                onToken={setToken}
                resetSignal={resetSignal}
              />

              <button className="btn btn-primary form-submit" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? c.contact.sending : c.contact.submit}
                <IconArrowUpRight size={18} />
              </button>

              <p className="form-privacy">{c.contact.privacy}</p>

              <div className="form-status" role="status" aria-live="polite">
                {status === 'ok' && (
                  <p className="status-ok">
                    <IconCheck size={16} /> {c.contact.success}
                  </p>
                )}
                {status === 'error' && (
                  <p className="status-error">
                    <IconWarn size={16} /> {c.contact.error}{' '}
                    <a href={`mailto:${EMAIL}`} dir="ltr">
                      {EMAIL}
                    </a>
                  </p>
                )}
                {status === 'invalid' && (
                  <p className="status-error">
                    <IconWarn size={16} /> {c.contact.invalid}
                  </p>
                )}
                {status === 'wait' && <p className="status-info">{c.contact.wait}</p>}
                {status === 'blocked' && <p className="status-info">{c.contact.blocked}</p>}
                {status === 'captcha' && (
                  <p className="status-error">
                    <IconWarn size={16} /> {c.contact.captcha}
                  </p>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
