'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { careerObjective, site, social } from '@/data/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { Button } from '@/components/ui/Button';
import { Reveal, Stagger, StaggerItem } from '@/components/ui/Motion';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'name' | 'email' | 'message';
type FormState = Record<FieldName, string>;
const EMPTY: FormState = { name: '', email: '', message: '' };

const LINKS = [
  { href: social.github, label: 'GitHub' },
  { href: social.linkedin, label: 'LinkedIn' },
  { href: social.instagram, label: 'Instagram' },
  { href: social.discord, label: 'Discord' },
  ...(site.resumeUrl ? [{ href: site.resumeUrl, label: 'Résumé (PDF)' }] : []),
];

const fieldClass = (invalid: boolean) =>
  `mt-2 w-full rounded-lg border bg-black/60 px-4 py-3 text-body text-lunar backdrop-blur-sm transition-colors placeholder:text-dust focus:outline-none focus-visible:outline-none ${
    invalid ? 'border-red-400/70 focus:border-red-300' : 'border-line focus:border-accent'
  } disabled:opacity-50`;

function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-meta text-red-300">
      {message}
    </p>
  );
}

export default function Contact() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  // Bot traps: a field people never see, and when the form first appeared
  const [honeypot, setHoneypot] = useState('');
  const startedAt = useRef(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const update = (field: FieldName) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (status === 'error') {
      setStatus('idle');
      setServerError('');
    }
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: FormState = {
      name: form.name.trim() ? '' : 'Enter your name.',
      email: EMAIL_RE.test(form.email.trim()) ? '' : 'Enter an email address I can reply to.',
      message: form.message.trim() ? '' : 'Write a message.',
    };
    if (next.name || next.email || next.message) {
      setErrors(next);
      const first = (['name', 'email', 'message'] as FieldName[]).find((f) => next[f]);
      if (first) document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setErrors(EMPTY);
    setServerError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, company: honeypot, elapsedMs: Date.now() - startedAt.current }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof payload?.error === 'string' ? payload.error : 'The message could not be sent.');
      setStatus('sent');
      setForm(EMPTY);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setStatus('idle'), 6000);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'The message could not be sent.');
      setStatus('error');
    }
  };

  const busy = status === 'sending';

  return (
    <Section id="contact" labelledBy="contact-heading" className="min-h-[100svh]">
      <div className="max-w-[36rem]">
        <SectionHeading id="contact-heading">Get in touch</SectionHeading>
        <Reveal as="p" className="prose-lunar mt-6" delay={0.2}>
          {careerObjective}
        </Reveal>

        <Reveal delay={0.35} className="mt-8">
          <a
            href={`mailto:${social.email}`}
            className="group relative inline-block break-all font-display text-[clamp(1.4rem,2.6vw,2rem)] font-light text-lunar"
          >
            {social.email}
            {/* underline that draws itself on hover */}
            <span aria-hidden="true" className="absolute -bottom-1 left-0 h-px w-full bg-line" />
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-lunar transition-transform duration-700 ease-orbit group-hover:scale-x-100"
            />
          </a>
        </Reveal>

        <Stagger as="ul" className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-small" stagger={0.06}>
          {LINKS.map((l) => (
            <StaggerItem as="li" key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                {l.label}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="float-y">
        <form onSubmit={handleSubmit} noValidate aria-label="Contact form" className="relative mt-14 space-y-6">
          {/* Honeypot: invisible to people and assistive tech; bots fill it in */}
          <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="contact-company">Company</label>
            <input
              id="contact-company"
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="text-small text-regolith">
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                disabled={busy}
                value={form.name}
                onChange={update('name')}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                className={fieldClass(!!errors.name)}
              />
              <FieldError id="contact-name-error" message={errors.name} />
            </div>
            <div>
              <label htmlFor="contact-email" className="text-small text-regolith">
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={busy}
                value={form.email}
                onChange={update('email')}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                className={fieldClass(!!errors.email)}
              />
              <FieldError id="contact-email-error" message={errors.email} />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="text-small text-regolith">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              required
              disabled={busy}
              value={form.message}
              onChange={update('message')}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              className={`${fieldClass(!!errors.message)} min-h-[9rem] resize-y`}
            />
            <FieldError id="contact-message-error" message={errors.message} />
          </div>

          {status === 'error' && (
            <p role="alert" className="text-small text-red-300">
              {serverError || 'The message could not be sent.'} You can also email me directly at {social.email}.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-5">
            <Button type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send message'}
            </Button>
            <p role="status" aria-live="polite" className="text-small text-earthshine">
              {status === 'sent' ? 'Message sent. Thank you, I’ll reply soon.' : ''}
            </p>
          </div>
        </form>
        </Reveal>
      </div>
    </Section>
  );
}
