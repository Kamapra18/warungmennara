export const STAMP_TEXT = 'Frozen siap masak';

export type StampSize = 'md' | 'sm';

export interface StampProps {
  text?: string;
  size?: StampSize;
  className?: string;
}

const sizeClasses: Record<StampSize, string> = {
  md: 'h-16 w-16 text-[15px]',
  sm: 'h-[52px] w-[52px] text-[13px]',
};

export function Stamp({ text = STAMP_TEXT, size = 'md', className = '' }: StampProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 rotate-12 select-none items-center justify-center rounded-full border-2 border-brown bg-cream px-1 text-center font-heading leading-tight text-brown ${sizeClasses[size]} ${className}`}
    >
      {text}
    </div>
  );
}

export default Stamp;
