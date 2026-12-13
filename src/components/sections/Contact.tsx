'use client';

import { motion } from 'framer-motion';
import { social, site } from '@/data/content';
import { useRef, useState, useEffect } from 'react';
import { Github, Linkedin, Instagram, Mail, Send } from 'lucide-react';
import MagneticButton from '@/components/ui/MagneticButton';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';
import DiscordIcon from '@/components/ui/DiscordIcon';
import { gsap } from '@/lib/gsap-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !formRef.current) return;

    const fields = formRef.current.querySelectorAll('[data-form-field]');
    if (!fields.length) return;

    const ctx = gsap.context(() => {
      gsap.set(fields, { opacity: 0, y: 25 });
      gsap.to(fields, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power4.out',
        stagger: 0.12,
        scrollTrigger: {
          trigger: formRef.current,
          start: 'top 82%',
          toggleActions: 'play none none none',
        },
      });
    }, formRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let hasError = false;
    const newErrors = { name: '', email: '', message: '' };

    if (!formState.name.trim()) {
      newErrors.name = 'Required';
      hasError = true;
    }
    if (!EMAIL_RE.test(formState.email.trim())) {
      newErrors.email = 'Valid email required';
      hasError = true;
    }
    if (!formState.message.trim()) {
      newErrors.message = 'Required';
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    setErrors({ name: '', email: '', message: '' });
    setServerError('');
    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof payload?.error === 'string' ? payload.error : 'Failed to send message.');
      }

      setStatus('success');
      setFormState({ name: '', email: '', message: '' });
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Failed to send message. Please try again.');
      setStatus('error');
    }
  };

  const resetErrorIfAny = () => {
    if (status === 'error') {
      setStatus('idle');
      setServerError('');
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="perf-section relative w-full min-h-screen py-32 overflow-hidden flex items-center justify-center"
    >
      <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left Side: Header & Info */}
          <Reveal delay={0.2} className="flex flex-col items-start text-left">
            <SectionEyebrow index="007" label="Uplink" align="left" />
            <h2 className="font-serif text-4xl md:text-5xl text-text font-light tracking-wide mb-8">
              Let&apos;s <br />
              <span className="text-text/50 italic">Connect</span>
            </h2>

            <p className="font-inter text-text/65 text-base md:text-lg mb-12 max-w-md leading-relaxed">
              Whether it&apos;s a deep technical challenge or a new venture, I&apos;m always open to a conversation. Let&apos;s build something remarkable.
            </p>

            <div className="flex flex-col space-y-10 mt-4 w-full">
              <div className="flex items-center space-x-4">
                <a
                  href={`mailto:${social.email}`}
                  aria-label="Send email"
                  className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <Mail className="w-4 h-4 text-text/65 group-hover:text-rim transition-colors" />
                </a>
                <a
                  href={social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <Github className="w-4 h-4 text-text/65 group-hover:text-rim transition-colors" />
                </a>
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <Linkedin className="w-4 h-4 text-text/65 group-hover:text-rim transition-colors" />
                </a>
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram profile"
                  className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <Instagram className="w-4 h-4 text-text/65 group-hover:text-rim transition-colors" />
                </a>
                <a
                  href={social.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Discord profile"
                  className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rim"
                >
                  <DiscordIcon className="w-4 h-4 text-text/65 group-hover:text-rim transition-colors" />
                </a>
              </div>

              {site.resumeUrl && (
                <div className="pt-8 w-full border-t border-text/10 flex items-center justify-start">
                  <a
                    href={site.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-20 inline-flex items-center justify-center font-mono text-xs tracking-[0.2em] uppercase text-text/70 hover:text-rim transition-all duration-300 py-3 px-6 border border-white/10 hover:border-rim/35 hover:bg-rim/5 rounded-lg cursor-pointer"
                  >
                    [ View Resume ]
                  </a>
                </div>
              )}
            </div>
          </Reveal>

          {/* Right Side: Contact Form */}
          <Reveal delay={0.4} className="w-full flex flex-col">
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col space-y-6 w-full">
              {/* Name Field */}
              <div className="relative group" data-form-field>
                <input
                  type="text"
                  id="name"
                  disabled={status === 'submitting'}
                  value={formState.name}
                  onChange={(e) => {
                    resetErrorIfAny();
                    setFormState({ ...formState, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  className={`w-full bg-white/5 border ${
                    errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-white/15 focus:border-rim'
                  } rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent disabled:opacity-50`}
                  placeholder=" "
                />
                <label
                  htmlFor="name"
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none ${
                    errors.name
                      ? 'text-red-400 peer-focus:text-red-400'
                      : 'text-text/55 peer-focus:text-rim-hi peer-[:not(:placeholder-shown)]:text-text/55'
                  }`}
                >
                  Your Name
                </label>
                {errors.name && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none"
                  >
                    {errors.name}
                  </motion.div>
                )}
              </div>

              {/* Email Field */}
              <div className="relative group" data-form-field>
                <input
                  type="email"
                  id="email"
                  disabled={status === 'submitting'}
                  value={formState.email}
                  onChange={(e) => {
                    resetErrorIfAny();
                    setFormState({ ...formState, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  className={`w-full bg-white/5 border ${
                    errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/15 focus:border-rim'
                  } rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent disabled:opacity-50`}
                  placeholder=" "
                />
                <label
                  htmlFor="email"
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none ${
                    errors.email
                      ? 'text-red-400 peer-focus:text-red-400'
                      : 'text-text/55 peer-focus:text-rim-hi peer-[:not(:placeholder-shown)]:text-text/55'
                  }`}
                >
                  Your Email
                </label>
                {errors.email && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none"
                  >
                    {errors.email}
                  </motion.div>
                )}
              </div>

              {/* Message Field */}
              <div className="relative group flex flex-col" data-form-field>
                <textarea
                  id="message"
                  disabled={status === 'submitting'}
                  value={formState.message}
                  onChange={(e) => {
                    resetErrorIfAny();
                    setFormState({ ...formState, message: e.target.value });
                    if (errors.message) setErrors({ ...errors, message: '' });
                    e.target.style.height = 'auto';
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  className={`w-full bg-white/5 border ${
                    errors.message ? 'border-red-500/50 focus:border-red-500' : 'border-white/15 focus:border-rim'
                  } rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent resize-none min-h-[140px] overflow-hidden disabled:opacity-50`}
                  placeholder=" "
                />
                <label
                  htmlFor="message"
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[10px] pointer-events-none ${
                    errors.message
                      ? 'text-red-400 peer-focus:text-red-400'
                      : 'text-text/55 peer-focus:text-rim-hi peer-[:not(:placeholder-shown)]:text-text/55'
                  }`}
                >
                  Your Message
                </label>
                {errors.message && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-4 top-6 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none"
                  >
                    {errors.message}
                  </motion.div>
                )}
              </div>

              {status === 'error' && (
                <div className="font-mono text-xs text-red-400 tracking-wider px-2" role="alert">
                  {serverError || 'Failed to send message. Please try again.'}
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <MagneticButton
                  type="submit"
                  variant="ghost"
                  disabled={status === 'submitting' || status === 'success'}
                  className={status === 'success' ? 'border-rim bg-rim/10' : ''}
                >
                  {status === 'submitting' ? (
                    <span className="animate-pulse tracking-[0.3em] uppercase">Sending...</span>
                  ) : status === 'success' ? (
                    <>
                      <Send className="w-4 h-4 text-rim" />
                      <span className="text-rim tracking-[0.2em] uppercase">Delivered</span>
                    </>
                  ) : (
                    <span className="tracking-[0.2em] uppercase">Send Message</span>
                  )}
                </MagneticButton>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
