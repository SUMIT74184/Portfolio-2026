import Link from 'next/link'
import MotionToggle from '@/components/MotionToggle'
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

/** `motion` adds the pause button, for pages with moving drawings. */
export function SiteHeader({ motion = false }: { motion?: boolean }) {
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
      <div className="header-end">
        {motion && <MotionToggle />}
        <BookCall className="button button-small" />
      </div>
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
