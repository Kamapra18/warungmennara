const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number): string {
  if (!Number.isFinite(value)) {
    return 'Rp0';
  }

  return rupiahFormatter.format(value).replace(/\s/g, '');
}

export default formatRupiah;
