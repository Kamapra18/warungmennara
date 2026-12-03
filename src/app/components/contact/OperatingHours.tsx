import { BUSINESS_HOURS } from '@/lib/business';

import { PriceRow } from '../ui/PriceRow';

export const OperatingHours = () => {
  return (
    <div className="space-y-2.5">
      {BUSINESS_HOURS.map(({ day, hours }) => (
        <PriceRow
          key={day}
          label={day}
          value={hours}
          labelClassName="text-sm"
          valueClassName="text-sm"
        />
      ))}
    </div>
  );
};

export default OperatingHours;
