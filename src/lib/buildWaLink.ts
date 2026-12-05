export function buildWaLink(number: string, text?: string): string {
  const digits = number.replace(/\D/g, '');
  const withoutLeadingZeros = digits.replace(/^0+/, '');
  const normalized = withoutLeadingZeros.startsWith('62')
    ? withoutLeadingZeros
    : withoutLeadingZeros
      ? `62${withoutLeadingZeros}`
      : '';

  const url = `https://wa.me/${normalized}`;
  const message = text?.trim();

  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}

export default buildWaLink;
