import type { Metadata } from 'next'
import ContactForm from '@/components/ContactForm'
import { SiteFooter, SiteHeader } from '@/components/SiteChrome'
import { calUrl } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send Sumit Rai a message or book a 30-minute call about backend, AI or web work.',
}

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="contact-page">
        <section className="contact-head blue band">
          <h1>Contact</h1>
          <p>Tell me what you&apos;re working on. I&apos;m open to full-time roles, consulting and freelance projects.</p>
        </section>
        <div className="contact-grid band">
          <ContactForm />
          <aside>
            {calUrl && (
              <section>
                <h2>Rather talk?</h2>
                <p>Pick a time for a 30-minute intro call on Google Meet.</p>
                <a className="button button-outline" href={calUrl} target="_blank" rel="noreferrer">
                  Book a call
                </a>
              </section>
            )}
            <section>
              <h2>Good to know</h2>
              <ul>
                <li>I usually reply within 24 hours.</li>
                <li>I work remotely with teams anywhere, on India time (UTC+5:30).</li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
