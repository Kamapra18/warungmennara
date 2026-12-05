export const BUSINESS_INFO = {
  name: 'Warung Mennara',
  address:
    'Jl. Batur Sari II No.61, Padangsambian Kaja, Kec. Denpasar Barat, Kota Denpasar, Bali 80118',
  phoneDisplay: '0812-3773-5005',
  phoneTel: '+6281237735005',
  website: 'https://warungmennara.vercel.app',
  timeZone: 'Asia/Makassar',
} as const;

export const BUSINESS_HOURS = [
  {
    day: 'Senin',
    dayOfWeek: 'Monday',
    hours: '08.00–18.00',
    opens: '08:00',
    closes: '18:00',
  },
  {
    day: 'Selasa',
    dayOfWeek: 'Tuesday',
    hours: '08.00–18.00',
    opens: '08:00',
    closes: '18:00',
  },
  {
    day: 'Rabu',
    dayOfWeek: 'Wednesday',
    hours: '08.00–18.00',
    opens: '08:00',
    closes: '18:00',
  },
  {
    day: 'Kamis',
    dayOfWeek: 'Thursday',
    hours: '08.00–18.00',
    opens: '08:00',
    closes: '18:00',
  },
  {
    day: 'Jumat',
    dayOfWeek: 'Friday',
    hours: '08.00–18.00',
    opens: '08:00',
    closes: '18:00',
  },
  {
    day: 'Sabtu',
    dayOfWeek: 'Saturday',
    hours: '08.00–15.30',
    opens: '08:00',
    closes: '15:30',
  },
  {
    day: 'Minggu',
    dayOfWeek: 'Sunday',
    hours: 'Tutup',
    opens: null,
    closes: null,
  },
] as const;
