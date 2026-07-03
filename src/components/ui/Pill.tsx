'use client';

type Props = {
  children: React.ReactNode;
  learning?: boolean;
  className?: string;
};

/** Small skill / tag chip. `learning` adds a subtle badge. */
export default function Pill({ children, learning, className = '' }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-white/5 px-3.5 py-1.5 text-sm text-cream/85 backdrop-blur transition-colors duration-300 hover:border-gold/50 hover:bg-white/10 hover:text-cream ${className}`}
    >
      {children}
      {learning && (
        <span className="rounded-full bg-violet-glow/20 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-violet-glow">
          learning
        </span>
      )}
    </span>
  );
}
