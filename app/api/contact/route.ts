import { NextResponse } from 'next/server'
import { Resend } from 'resend'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, agenda, description, email } = body

    if (!name || !agenda || !description) {
      return NextResponse.json(
        { error: 'Please provide all required fields (name, agenda, description).' },
        { status: 400 }
      )
    }

    const apiKey = process.env.RESEND_API_KEY
    const toEmail = process.env.CONTACT_RECEIVER_EMAIL || 'your-email@example.com'
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'

    if (!apiKey) {
      console.warn('RESEND_API_KEY is not set in environment variables. Message received in development mode:', body)
      return NextResponse.json({
        success: true,
        mock: true,
        message: 'Message logged in development mode. Set RESEND_API_KEY to send real emails.',
      })
    }

    const resend = new Resend(apiKey)

    const response = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email || undefined,
      subject: `Portfolio Contact: ${agenda} (${name})`,
      text: `New contact request from portfolio:\n\nName: ${name}\nEmail: ${email || 'Not provided'}\nAgenda: ${agenda}\n\nDescription:\n${description}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #111827; background-color: #f9fafb; border-radius: 8px;">
          <h2 style="color: #0d9488; margin-bottom: 16px;">New Message from Portfolio Website</h2>
          <div style="background: white; padding: 20px; border-radius: 6px; border: 1px solid #e5e7eb;">
            <p style="margin: 0 0 10px 0;"><strong>Name:</strong> ${name}</p>
            ${email ? `<p style="margin: 0 0 10px 0;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>` : ''}
            <p style="margin: 0 0 10px 0;"><strong>Agenda:</strong> ${agenda}</p>
            <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid #f3f4f6;">
              <strong>Message Context:</strong>
              <p style="white-space: pre-wrap; margin-top: 8px; color: #374151; line-height: 1.6;">${description}</p>
            </div>
          </div>
          <p style="font-size: 12px; color: #6b7280; margin-top: 20px; text-align: center;">Sent from your portfolio contact form</p>
        </div>
      `,
    })

    if (response.error) {
      console.error('Resend delivery error:', response.error)
      return NextResponse.json({ error: response.error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: response.data })
  } catch (err: unknown) {
    console.error('Contact API error:', err)
    const message = err instanceof Error ? err.message : 'Internal Server Error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
