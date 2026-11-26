import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.CONTACT_EMAIL;
    if (!apiKey || !recipient) {
      return NextResponse.json(
        { error: 'Contact service is not configured.' },
        { status: 500 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { name, email, message } = body as Record<string, unknown>;
    if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid required fields.' }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return NextResponse.json({ error: 'Please fill out all fields.' }, { status: 400 });
    }
    if (cleanName.length > 120 || cleanEmail.length > 254 || cleanMessage.length > 5000) {
      return NextResponse.json({ error: 'Input exceeds allowed length.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const safeSubjectName = cleanName.replace(/[\r\n]+/g, ' ');
    const safeHtmlName = escapeHtml(cleanName);
    const safeHtmlEmail = escapeHtml(cleanEmail);
    const safeHtmlMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, '<br/>');

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: recipient,
      replyTo: cleanEmail,
      subject: `Portfolio Inquiry from ${safeSubjectName}`,
      text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\nMessage:\n${cleanMessage}`,
      html: `
        <h3>New Portfolio Message</h3>
        <p><strong>Name:</strong> ${safeHtmlName}</p>
        <p><strong>Email:</strong> ${safeHtmlEmail}</p>
        <br/>
        <p><strong>Message:</strong></p>
        <p>${safeHtmlMessage}</p>
      `,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json(
      { error: 'Unable to send message right now. Please try again later.' },
      { status: 500 }
    );
  }
}
