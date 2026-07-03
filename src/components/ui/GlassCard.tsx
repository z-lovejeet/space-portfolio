'use client';

import { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  as?: keyof JSX.IntrinsicElements;
};

/** Reusable glassmorphic card with optional hover lift. */
export default function GlassCard({ children, className = '', hover = false, as = 'div' }: Props) {
  const Tag = as as any;
  return (
    <Tag className={`glass ${hover ? 'glass-hover' : ''} rounded-2xl ${className}`}>
      {children}
    </Tag>
  );
}
