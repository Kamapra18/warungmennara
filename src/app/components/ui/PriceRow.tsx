import type { ReactNode } from 'react';

export interface PriceRowProps {
  label: ReactNode;
  value: ReactNode;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}

export function PriceRow({
  label,
  value,
  className = '',
  labelClassName = '',
  valueClassName = '',
}: PriceRowProps) {
  return (
    <div className={`flex items-baseline gap-1.5 ${className}`}>
      <span className={`min-w-0 break-words text-espresso ${labelClassName}`}>{label}</span>
      <span
        aria-hidden="true"
        className="mb-1 min-w-3 flex-1 border-b-[1.5px] border-dotted border-brown"
      />
      <span className={`min-w-0 break-words text-right font-medium text-brown ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}

export default PriceRow;
