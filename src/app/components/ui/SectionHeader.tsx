import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  subtitleClassName?: string;
  as?: 'h2' | 'h3';
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  subtitleClassName = 'text-ink-soft',
  as: Heading = 'h2',
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={className}>
      {subtitle ? (
        <p className={`mb-2 text-sm ${subtitleClassName}`}>{subtitle}</p>
      ) : null}
      <div className="flex items-center gap-3">
        <Heading className="min-w-0 font-heading text-[28px] leading-none tracking-[0.5px] text-espresso md:text-[40px]">
          {title}
        </Heading>
        <span
          aria-hidden="true"
          className="mt-1 min-w-6 flex-1 border-b-[1.5px] border-dotted border-brown"
        />
      </div>
    </div>
  );
}

export default SectionHeader;
