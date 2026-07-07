'use client';

import { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  /** Adds a soft always-on zero-g float (use sparingly; desync with `floatDelay`). */
  float?: boolean;
  floatDelay?: number;
  as?: keyof JSX.IntrinsicElements;
};

/** Reusable glassmorphic card with optional hover lift + zero-g float. */
export default function GlassCard({
  children,
  className = '',
  hover = false,
  float = false,
  floatDelay = 0,
  as = 'div',
}: Props) {
  const Tag = as as any;
  return (
    <Tag
      className={`glass ${hover ? 'glass-hover' : ''} ${float ? 'animate-float-up' : ''} rounded-2xl ${className}`}
      style={float ? { animationDuration: '7s', animationDelay: `${floatDelay}s`, willChange: 'transform' } : undefined}
    >
      {children}
    </Tag>
  );
}
