import { BUSINESS_HOURS } from '@/lib/business';

const CLOSED_LABEL = 'Tutup';

export const OperatingHours = () => {
  return (
    <ul className="divide-y divide-dashed divide-line-strong/70 overflow-hidden rounded-md border border-line-strong bg-cream/50">
      {BUSINESS_HOURS.map(({ day, hours }) => {
        const isClosed = hours === CLOSED_LABEL;

        return (
          <li
            key={day}
            className={`flex min-h-11 items-center justify-between gap-3 px-3 py-2.5 text-sm sm:px-4 ${
              isClosed ? 'bg-sand/80' : ''
            }`}
          >
            <span
              className={`shrink-0 ${
                isClosed ? 'font-medium text-espresso' : 'text-ink-soft'
              }`}
            >
              {day}
            </span>

            <span
              aria-hidden="true"
              className="min-w-4 flex-1 border-b border-dotted border-brown/40"
            />

            {isClosed ? (
              <span className="inline-flex shrink-0 items-center rounded border border-brown/40 bg-paper px-2 py-0.5 text-xs font-medium text-brown">
                Tutup
              </span>
            ) : (
              <span className="shrink-0 font-medium tabular-nums text-brown">
                {hours}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default OperatingHours;
