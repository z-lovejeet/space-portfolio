import type { ReactNode } from 'react';

type Variant = 'primary' | 'quiet';

const base =
  'sheen inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-small font-medium transition-[color,background-color,border-color,transform,box-shadow] duration-500 ease-orbit hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50';
const variants: Record<Variant, string> = {
  // Moon-white pill: the one bright thing in the UI chrome
  primary: 'bg-lunar text-void hover:bg-white hover:shadow-[0_10px_40px_-10px_rgba(255,244,224,0.55)]',
  quiet: 'border border-line text-lunar hover:border-regolith hover:text-white',
};

type LinkProps = { href: string; children: ReactNode; variant?: Variant; className?: string; external?: boolean };

/** Calm link-button. Internal anchors scroll smoothly via CSS. */
export function ButtonLink({ href, children, variant = 'primary', className = '', external }: LinkProps) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </a>
  );
}

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
};

export function Button({ children, variant = 'primary', className = '', type = 'button', disabled, onClick }: ButtonProps) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}
