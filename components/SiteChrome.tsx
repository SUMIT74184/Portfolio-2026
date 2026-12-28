import Link from 'next/link'
import { calUrl, links } from '@/lib/site'

/** Opens the booking page, or falls back to the contact form when none is set. */
export function BookCall({ className = 'button' }: { className?: string }) {
  return calUrl ? (
    <a className={className} href={calUrl} target="_blank" rel="noreferrer">
      Book a call
    </a>
  ) : (
    <Link className={className} href="/contact">
      Get in touch
    </Link>
  )
}

export function SiteHeader() {
  return (
    <header className="site-header band">
      <Link className="site-name" href="/">
        Sumit Rai
      </Link>
      <nav aria-label="Main">
        <Link href="/#work">Systems</Link>
        <Link href="/#experience">Experience</Link>
        <Link href="/#toolkit">Toolkit</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <BookCall className="button button-small" />
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer band">
      <p>© Sumit Rai, Mumbai</p>
      <ul>
        <li>
          <a href={links.github} target="_blank" rel="me noreferrer">GitHub</a>
        </li>
        <li>
          <a href={links.linkedin} target="_blank" rel="me noreferrer">LinkedIn</a>
        </li>
        <li>
          <a href={links.huggingface} target="_blank" rel="me noreferrer">Hugging Face</a>
        </li>
      </ul>
    </footer>
  )
}
