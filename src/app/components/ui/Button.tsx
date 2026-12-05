import type { MouseEventHandler, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'whatsapp' | 'onDark';

export interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: MouseEventHandler<HTMLElement>;
  disabled?: boolean;
  className?: string;
  target?: string;
  rel?: string;
  title?: string;
  'aria-label'?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brown text-paper hover:bg-espresso',
  secondary: 'border-[1.5px] border-brown bg-transparent text-brown hover:bg-sand',
  whatsapp: 'bg-wa text-paper hover:brightness-95',
  onDark: 'border-[1.5px] border-gold bg-transparent text-gold hover:bg-gold/10',
};

export function Button({
  children,
  variant = 'primary',
  href,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  target,
  rel,
  title,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const classes = [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-[18px] py-2.5 text-sm font-medium transition-all duration-200',
    'hover:-translate-y-0.5 active:translate-y-px',
    'motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
    'disabled:pointer-events-none disabled:opacity-50',
    variantClasses[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    const safeRel = target === '_blank' ? (rel ?? 'noopener noreferrer') : rel;

    return (
      <a
        href={href}
        className={classes}
        target={target}
        rel={safeRel}
        title={title}
        aria-label={ariaLabel}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement>}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      onClick={onClick as MouseEventHandler<HTMLButtonElement>}
    >
      {children}
    </button>
  );
}

export default Button;
