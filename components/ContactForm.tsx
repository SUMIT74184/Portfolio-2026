'use client'

import { type FormEvent, useState } from 'react'

const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY

type Message = { name: string; email: string; agenda: string; description: string }

async function send({ name, email, agenda, description }: Message) {
  if (serviceId && templateId && publicKey) {
    // Loaded on submit so visitors who never write don't download it.
    const { default: emailjs } = await import('@emailjs/browser')
    await emailjs.send(
      serviceId,
      templateId,
      { name, from_name: name, email, reply_to: email, agenda, subject: agenda, message: description, description },
      publicKey,
    )
    return
  }

  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, agenda, description }),
  })
  if (!res.ok) throw new Error(`Contact API responded ${res.status}`)
}

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (key: keyof Message) => String(data.get(key) ?? '').trim()

    setStatus('sending')
    try {
      await send({
        name: field('name'),
        email: field('email'),
        agenda: field('agenda'),
        description: field('description'),
      })
      setStatus('sent')
    } catch (error) {
      console.error('Contact form failed:', error)
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-sent" role="status">
        <h2>Message sent</h2>
        <p>Thanks for writing. I&apos;ll reply to the email address you gave.</p>
        <button className="button button-outline" type="button" onClick={() => setStatus('idle')}>
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="contact-name">Your name</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" maxLength={120} required />
      </div>
      <div className="field">
        <label htmlFor="contact-email">Your email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={200} required />
      </div>
      <div className="field field-wide">
        <label htmlFor="contact-agenda">Subject</label>
        <input id="contact-agenda" name="agenda" type="text" maxLength={160} required />
      </div>
      <div className="field field-wide">
        <label htmlFor="contact-description">What are you working on?</label>
        <textarea
          id="contact-description"
          name="description"
          rows={6}
          maxLength={5000}
          aria-describedby="contact-hint"
          required
        />
        <p id="contact-hint" className="hint">The stack, the timeline and what&apos;s going wrong are all useful.</p>
      </div>
      <div className="field-wide form-end">
        <button className="button" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        {status === 'failed' && (
          <p className="form-error" role="alert">
            Your message didn&apos;t send. What you wrote is still here, so please try again.
          </p>
        )}
      </div>
    </form>
  )
}
