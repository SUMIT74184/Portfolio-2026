'use client'

import { FormEvent, useState } from 'react'
import emailjs from '@emailjs/browser'
import InteractiveBackground from '@/components/InteractiveBackground'

const rawCalUrl = process.env.NEXT_PUBLIC_CAL_URL
const CAL_URL = rawCalUrl && !rawCalUrl.includes('your-username') && !rawCalUrl.includes('your-handle')
  ? rawCalUrl
  : ''
const isExternalCal = CAL_URL.startsWith('http')

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') || '')
    const email = String(formData.get('email') || '')
    const agenda = String(formData.get('agenda') || '')
    const description = String(formData.get('description') || '')

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

    try {
      if (serviceId && templateId && publicKey) {
        // Direct client-side EmailJS integration
        await emailjs.send(
          serviceId,
          templateId,
          {
            name,
            from_name: name,
            email,
            reply_to: email,
            agenda,
            subject: agenda,
            message: description,
            description,
          },
          publicKey
        )
      } else {
        // Fallback to internal API route
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, agenda, description }),
        })

        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || 'Failed to send message. Please try again.')
        }
      }

      setSent(true)
    } catch (err: unknown) {
      console.error('Email submission error:', err)
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not send message. Please check your EmailJS keys in .env.local.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="contact-page">
      <InteractiveBackground />
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Sumit Rai home">
          <span className="wordmark-mark">SR</span>
          <span>Sumit Rai</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/#about">About</a>
          <a href="/#projects">Projects</a>
          <a href="/#experience">Experience</a>
        </nav>
        <a className="header-cta" href={CAL_URL} target="_blank" rel="noreferrer">
          Schedule a meeting <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="contact-page-intro" aria-labelledby="contact-page-title">
        <p className="eyebrow">A thoughtful first conversation</p>
        <h1 id="contact-page-title">
          Let&apos;s make
          <br />
          <em>something clearer.</em>
        </h1>
        <p className="contact-page-lede">
          Tell me a little about what you&apos;re exploring. I&apos;ll read it carefully and get back to you.
        </p>
      </section>

      {/* High-visibility bordered contact block */}
      <section className="contact-card-block" aria-label="Contact options and form">
        <div className="contact-card-topbar">
          <div className="contact-status-pill">
            <span className="status-dot-pulse" aria-hidden="true" />
            <span>Available for new projects &amp; consulting</span>
          </div>
          <div className="contact-sla-badge">
            <span aria-hidden="true">⚡</span>
            <span>Typical response within 24 hours</span>
          </div>
        </div>

        {sent ? (
          <div className="contact-success-card">
            <div className="contact-success-icon" aria-hidden="true">✓</div>
            <h2>Thank you for reaching out!</h2>
            <p>
              Your note has been received. I will review your message carefully and get back to you shortly. Need to lock in a time immediately?
            </p>
            <div className="contact-success-actions">
              <a className="button button-dark" href={CAL_URL} target="_blank" rel="noreferrer">
                Schedule a meeting <span aria-hidden="true">↗</span>
              </a>
              <button className="button button-light" type="button" onClick={() => setSent(false)}>
                Send another note
              </button>
            </div>
          </div>
        ) : (
          <div className="contact-grid">
            {/* Left column: Direct channels & scheduling */}
            <div className="contact-info-panel">
              <div className="contact-panel-heading">
                <h3>Direct channels</h3>
                <p>
                  Whether you need backend architecture guidance, high-throughput microservices, or an AI agent integration — choose the channel that works best for you.
                </p>
              </div>

              <div className="contact-quick-schedule-card">
                <div className="schedule-badge">
                  <span aria-hidden="true">📅</span> Fast-Track Scheduling
                </div>
                <h4>Book a 30-min intro chat</h4>
                <p>
                  Skip the back-and-forth email exchange and pick a time directly on my calendar with Google Meet.
                </p>
                <a className="button button-dark" href={CAL_URL} target="_blank" rel="noreferrer">
                  Schedule a meeting <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="contact-channel-list">
                <div className="contact-channel-item">
                  <div className="channel-icon" aria-hidden="true">📍</div>
                  <div className="channel-details">
                    <span className="channel-label">Location</span>
                    <span className="channel-val">Remote / Worldwide (IST)</span>
                  </div>
                </div>
                <div className="contact-channel-item">
                  <div className="channel-icon" aria-hidden="true">⚡</div>
                  <div className="channel-details">
                    <span className="channel-label">Engagement</span>
                    <span className="channel-val">Consulting, Full-Time &amp; Freelance</span>
                  </div>
                </div>
                <div className="contact-channel-item">
                  <div className="channel-icon" aria-hidden="true">🛠️</div>
                  <div className="channel-details">
                    <span className="channel-label">Focus Areas</span>
                    <span className="channel-val">Backend APIs · Kafka Pipelines · AI &amp; LLMs</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: High-visibility distinct Form */}
            <div className="contact-form-container">
              <div className="contact-form-heading">
                <h3>Send a message</h3>
                <p>Fill in the details below and I&apos;ll get back to you promptly.</p>
              </div>

              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-field-group">
                  <label htmlFor="contact-name" className="contact-field-label">
                    <span>Your name</span>
                    <span className="required-badge">* Required</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    className="contact-input"
                    type="text"
                    placeholder="e.g. Alex Johnson"
                    required
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-email" className="contact-field-label">
                    <span>Your email</span>
                    <span className="required-badge">Optional but recommended</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    className="contact-input"
                    type="email"
                    placeholder="alex@company.com"
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-agenda" className="contact-field-label">
                    <span>Agenda / Subject</span>
                    <span className="required-badge">* Required</span>
                  </label>
                  <input
                    id="contact-agenda"
                    name="agenda"
                    className="contact-input"
                    type="text"
                    placeholder="e.g. Distributed Kafka pipeline / AI consulting"
                    required
                  />
                </div>

                <div className="contact-field-group">
                  <label htmlFor="contact-description" className="contact-field-label">
                    <span>Project description / Context</span>
                    <span className="required-badge">* Required</span>
                  </label>
                  <textarea
                    id="contact-description"
                    name="description"
                    className="contact-textarea"
                    placeholder="Tell me a little about your timeline, tech stack, and goals..."
                    rows={5}
                    required
                  />
                </div>

                {errorMsg && (
                  <div className="contact-error-alert" role="alert">
                    {errorMsg}
                  </div>
                )}

                <div className="contact-form-footer">
                  <p>
                    Or skip the form and{' '}
                    <a href={CAL_URL} target="_blank" rel="noreferrer">
                      book a time directly ↗
                    </a>
                  </p>
                  <button className="button button-dark" type="submit" disabled={loading}>
                    {loading ? 'Sending note...' : <>Send message <span aria-hidden="true">↗</span></>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      <footer className="site-footer">
        <span>© 2026 Sumit Rai</span>
        <span>Open to meaningful conversations</span>
        <a href="/">Back home ↑</a>
      </footer>
    </main>
  )
}
