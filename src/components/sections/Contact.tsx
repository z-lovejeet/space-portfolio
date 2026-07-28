'use client';

import { motion } from 'framer-motion';
import { social, site } from '@/data/content';
import { useRef, useState, useEffect } from 'react';
import { globalState } from '@/lib/store';
import { Github, Linkedin, Instagram, Mail, Send } from 'lucide-react';
import MagneticButton from '@/components/ui/MagneticButton';
import Reveal from '@/components/ui/Reveal';
import SectionEyebrow from '@/components/ui/SectionEyebrow';
import { gsap, ScrollTrigger } from '@/lib/gsap-config';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Custom Discord SVG Icon
const DiscordIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 127.14 96.36" 
    fill="currentColor"
    className={className}
  >
    <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1,105.25,105.25,0,0,0,32.19-16.14h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.31,60,73.31,53s5-12.74,11.43-12.74S96.2,46,96.12,53,91.08,65.69,84.69,65.69Z"/>
  </svg>
);

export default function Contact() {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState({ name: '', email: '', message: '' });
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Track section viewport for nav state (was missing)
  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          globalState.currentSection = 'contact';
        }
      },
      { threshold: 0.2, rootMargin: '-80px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // GSAP sequential form field reveal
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
    
    // Custom Validation
    let hasError = false;
    const newErrors = { name: '', email: '', message: '' };
    
    if (!formState.name.trim()) {
      newErrors.name = 'Required';
      hasError = true;
    }
    if (!formState.email.trim() || !formState.email.includes('@')) {
      newErrors.email = 'Valid Email Required';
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
    setStatus('submitting');
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });

      if (!response.ok) throw new Error('Failed to send');
      setStatus('success');
      setFormState({ name: '', email: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <section ref={sectionRef} id="contact" className="perf-section relative w-full min-h-screen py-32 overflow-hidden flex items-center justify-center">
      {/* Dynamic Background */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <div className="nebula-orb absolute top-10 -right-1/4 w-[600px] h-[600px] bg-rim/5 rounded-full blur-[120px] mix-blend-screen animate-pulse-slow" />
        <div className="nebula-orb absolute bottom-1/3 -left-1/4 w-[500px] h-[500px] bg-rim-hi/5 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto px-6 w-full relative z-10">
        <div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center"
        >
          
          {/* Left Side: Header & Info */}
          <Reveal delay={0.2} className="flex flex-col items-start text-left">
            <SectionEyebrow index="007" label="Uplink" align="left" />
            <h2 className="font-serif text-4xl md:text-5xl text-text font-light tracking-wide mb-8">
              Let's <br/><span className="text-text/50 italic">Connect</span>
            </h2>
            
            <p className="font-inter text-text/60 text-base md:text-lg mb-12 max-w-md leading-relaxed">
              Whether it's a deep technical challenge or a new venture, I'm always open to a conversation. Let's build something remarkable.
            </p>

            <div className="flex flex-col space-y-10 mt-4 w-full">
              
              {/* All Socials (Logos Only) */}
              <div className="flex items-center space-x-4">
                <a href={`mailto:${social.email}`} className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300">
                  <Mail className="w-4 h-4 text-text/60 group-hover:text-rim transition-colors" />
                </a>
                <a href={social.github} target="_blank" rel="noopener noreferrer" className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300">
                  <Github className="w-4 h-4 text-text/60 group-hover:text-rim transition-colors" />
                </a>
                <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300">
                  <Linkedin className="w-4 h-4 text-text/60 group-hover:text-rim transition-colors" />
                </a>
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300">
                  <Instagram className="w-4 h-4 text-text/60 group-hover:text-rim transition-colors" />
                </a>
                <a href={social.discord} target="_blank" rel="noopener noreferrer" className="group w-10 h-10 rounded-full border border-text/20 flex items-center justify-center hover:border-rim hover:bg-rim/10 hover:scale-110 transition-all duration-300">
                  <DiscordIcon className="w-4 h-4 text-text/60 group-hover:text-rim transition-colors" />
                </a>
              </div>

              <div className="pt-8 w-full border-t border-text/10 flex items-center justify-start">
                <a 
                  href={site.resumeUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="relative z-50 inline-flex items-center justify-center font-mono text-xs tracking-[0.2em] uppercase text-text/60 hover:text-rim transition-all duration-500 py-3 px-6 border border-transparent hover:border-rim/30 hover:bg-rim/5 rounded-lg cursor-pointer"
                >
                  [ View Resume ]
                </a>
              </div>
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
                  value={formState.name}
                  onChange={(e) => {
                    setFormState({...formState, name: e.target.value});
                    if (errors.name) setErrors({...errors, name: ''});
                  }}
                  className={`w-full bg-white/5 border ${errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-rim'} rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent`}
                  placeholder="Your Name"
                />
                <label 
                  htmlFor="name" 
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-valid:top-3 peer-valid:text-[10px] pointer-events-none ${errors.name ? 'text-red-400 peer-focus:text-red-400 peer-valid:text-red-400' : 'text-text/40 peer-focus:text-rim peer-valid:text-text/40'}`}
                >
                  Your Name
                </label>
                {/* Liquid Glass Error Tooltip */}
                {errors.name && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute right-4 top-1/2 -translate-y-1/2 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none">
                    {errors.name}
                  </motion.div>
                )}
              </div>

              {/* Email Field */}
              <div className="relative group" data-form-field>
                <input 
                  type="email"
                  id="email"
                  value={formState.email}
                  onChange={(e) => {
                    setFormState({...formState, email: e.target.value});
                    if (errors.email) setErrors({...errors, email: ''});
                  }}
                  className={`w-full bg-white/5 border ${errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-rim'} rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent`}
                  placeholder="Your Email"
                />
                <label 
                  htmlFor="email" 
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-valid:top-3 peer-valid:text-[10px] pointer-events-none ${errors.email ? 'text-red-400 peer-focus:text-red-400 peer-valid:text-red-400' : 'text-text/40 peer-focus:text-rim peer-valid:text-text/40'}`}
                >
                  Your Email
                </label>
                {/* Liquid Glass Error Tooltip */}
                {errors.email && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute right-4 top-1/2 -translate-y-1/2 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none">
                    {errors.email}
                  </motion.div>
                )}
              </div>

              {/* Message Field */}
              <div className="relative group flex flex-col" data-form-field>
                <textarea 
                  id="message"
                  value={formState.message}
                  onChange={(e) => {
                    setFormState({...formState, message: e.target.value});
                    if (errors.message) setErrors({...errors, message: ''});
                    // Dynamic resize
                    e.target.style.height = 'auto';
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  className={`w-full bg-white/5 border ${errors.message ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-rim'} rounded-2xl px-6 pt-8 pb-4 font-inter text-text focus:outline-none focus:bg-white/10 transition-all peer placeholder-transparent resize-none min-h-[140px] overflow-hidden`}
                  placeholder="Your Message"
                />
                <label 
                  htmlFor="message" 
                  className={`absolute left-6 top-6 font-mono text-xs tracking-widest uppercase transition-all duration-300 peer-focus:top-3 peer-focus:text-[10px] peer-valid:top-3 peer-valid:text-[10px] pointer-events-none ${errors.message ? 'text-red-400 peer-focus:text-red-400 peer-valid:text-red-400' : 'text-text/40 peer-focus:text-rim peer-valid:text-text/40'}`}
                >
                  Your Message
                </label>
                {/* Liquid Glass Error Tooltip */}
                {errors.message && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="absolute right-4 top-6 backdrop-blur-md bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-full shadow-lg pointer-events-none">
                    {errors.message}
                  </motion.div>
                )}
              </div>

              {status === 'error' && (
                <div className="font-mono text-xs text-red-500 tracking-widest uppercase px-2">
                  Failed to send message. Please try again.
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
                    <>
                      <span className="tracking-[0.2em] uppercase">Send Message</span>
                    </>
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
