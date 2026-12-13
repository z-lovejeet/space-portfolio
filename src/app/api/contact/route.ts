import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A real person needs at least this long to read and fill the form. */
const MIN_FILL_MS = 2500;

/**
 * Best-effort per-IP limit. Serverless instances don't share memory, so this slows
 * a single script down rather than guaranteeing a global cap — enough for a portfolio.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    // Keep memory bounded on long-lived instances
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Reject cross-site posts: browsers always send Origin on fetch POSTs. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const GENERIC_FAILURE = 'Unable to send your message right now. Please try again in a few minutes.';

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
    }

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many messages in a short time. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const recipient = process.env.CONTACT_EMAIL;
    if (!apiKey || !recipient) {
      console.error('[contact] RESEND_API_KEY or CONTACT_EMAIL is not set');
      return NextResponse.json({ error: GENERIC_FAILURE }, { status: 500 });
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

    const { name, email, message, company, elapsedMs } = body as Record<string, unknown>;

    // Bot traps: pretend success so automated senders don't learn to adapt.
    const honeypotFilled = typeof company === 'string' && company.trim() !== '';
    const tooFast = typeof elapsedMs !== 'number' || elapsedMs < MIN_FILL_MS;
    if (honeypotFilled || tooFast) {
      return NextResponse.json({ success: true });
    }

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
    const { error } = await resend.emails.send({
      // Resend's shared sender only delivers to the Resend account's own address.
      // To send from your domain, verify it in Resend and set CONTACT_FROM.
      from: process.env.CONTACT_FROM || 'Portfolio Contact <onboarding@resend.dev>',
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
      // Provider details stay in the server log, never in the visitor's browser.
      console.error('[contact] Resend error:', error);
      return NextResponse.json({ error: GENERIC_FAILURE }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[contact] Unexpected error:', err);
    return NextResponse.json({ error: GENERIC_FAILURE }, { status: 500 });
  }
}
