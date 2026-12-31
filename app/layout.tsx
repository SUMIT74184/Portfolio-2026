import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Sofia_Sans_Semi_Condensed } from 'next/font/google'
import { shutVault } from '@/lib/gate'
import './globals.css'

const sofia = Sofia_Sans_Semi_Condensed({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sofia',
})

const title = 'Sumit Rai, backend and AI developer'
const description =
  'Sumit Rai is a software developer in Mumbai who builds event-driven backends in Java and Spring Boot, and the AI services that plug into them.'

export const metadata: Metadata = {
  title: { default: title, template: '%s | Sumit Rai' },
  description,
  icons: { icon: '/brand/favicon.svg', apple: '/brand/apple-touch-icon.png' },
  openGraph: { type: 'website', title, description, siteName: 'Sumit Rai' },
  twitter: { card: 'summary_large_image', title, description },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#113f94',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The vault script marks <html> before React loads, which React would otherwise warn about.
    <html lang="en" className={sofia.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `(${shutVault})()` }} />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
