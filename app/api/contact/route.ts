import { NextResponse } from 'next/server'
import { Resend } from 'resend'

const limits = { name: 120, email: 200, agenda: 160, description: 5000 }

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 })
  }

  const read = (key: keyof typeof limits) => {
    const value = body?.[key]
    return typeof value === 'string' ? value.trim().slice(0, limits[key]) : ''
  }
  const name = read('name').replace(/\s+/g, ' ')
  const agenda = read('agenda').replace(/\s+/g, ' ')
  const email = read('email')
  const description = read('description')

  if (!name || !agenda || !description || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: 'Please provide your name, a valid email, a subject and a message.' },
      { status: 400 },
    )
  }

  const apiKey = process.env.RESEND_API_KEY
  const toEmail = process.env.CONTACT_RECEIVER_EMAIL
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'

  if (!apiKey || !toEmail) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('RESEND_API_KEY or CONTACT_RECEIVER_EMAIL is not set. Message not sent.')
      return NextResponse.json({ success: true, mock: true })
    }
    // Never report success for a message nobody will receive.
    console.error('Contact form is not configured: set RESEND_API_KEY and CONTACT_RECEIVER_EMAIL.')
    return NextResponse.json({ error: 'The contact form is unavailable right now.' }, { status: 503 })
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      subject: `Portfolio contact: ${agenda} (${name})`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${agenda}\n\n${description}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; color: #15161a;">
          <h2>New message from your portfolio</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(agenda)}</p>
          <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(description)}</p>
        </div>
      `,
    })
    if (error) throw new Error(error.message)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact email failed:', error)
    return NextResponse.json({ error: 'The message could not be sent.' }, { status: 502 })
  }
}
