import type { ReactNode } from 'react';

export type LabelFrameVariant = 'full' | 'single';
export type LabelFrameSurface = 'cream' | 'paper';

export interface LabelFrameProps {
  children: ReactNode;
  variant?: LabelFrameVariant;
  surface?: LabelFrameSurface;
  className?: string;
  innerClassName?: string;
}

export function LabelFrame({
  children,
  variant = 'full',
  surface = 'paper',
  className = '',
  innerClassName = '',
}: LabelFrameProps) {
  const surfaceClass = surface === 'cream' ? 'bg-cream' : 'bg-paper';

  if (variant === 'single') {
    return (
      <div className={`rounded-lg border-[1.5px] border-brown p-4 ${surfaceClass} ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`rounded-lg border-2 border-brown p-1 ${surfaceClass} ${className}`}>
      <div className={`rounded border border-dashed border-brown p-2 ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}

export default LabelFrame;
