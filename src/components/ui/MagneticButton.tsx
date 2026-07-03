'use client';

import { motion } from 'framer-motion';
import { ReactNode, useRef, useState } from 'react';

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'ghost';
  className?: string;
  newTab?: boolean;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
};

/** Button/link with a subtle magnetic hover pull. */
export default function MagneticButton({
  children, href, onClick, variant = 'primary', className = '', newTab, type = 'button', disabled = false
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent) => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const middleX = e.clientX - (r.left + r.width / 2);
    const middleY = e.clientY - (r.top + r.height / 2);
    setPos({ x: middleX * 0.2, y: middleY * 0.2 });
  };
  const reset = () => {
    setPos({ x: 0, y: 0 });
  };

  const base =
    'relative inline-flex items-center justify-center gap-2 rounded-full px-7 h-[46px] text-sm font-medium transition-colors duration-300 overflow-hidden backdrop-blur-md group';
  
  const styles = disabled
    ? 'border border-white/5 bg-white/5 text-white/40 cursor-not-allowed'
    : variant === 'primary'
      ? 'bg-gold/90 text-plum-deep hover:bg-gold hover:shadow-[0_0_30px_rgba(232,178,92,0.4)] border border-gold/50 cursor-pointer'
      : 'border border-gold/20 bg-white/5 text-cream hover:border-gold/60 hover:bg-white/10 hover:shadow-[0_0_20px_rgba(232,178,92,0.1)] cursor-pointer';

  const inner = (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
      className={`${base} ${styles} ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2 group-hover:scale-105 transition-transform duration-300">{children}</span>
    </motion.div>
  );

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        onClick={disabled ? undefined : onClick}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="inline-block"
      >
        {inner}
      </a>
    );
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} className="inline-block">
      {inner}
    </button>
  );
}
