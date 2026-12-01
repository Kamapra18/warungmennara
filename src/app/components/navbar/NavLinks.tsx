export const NAV_LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Testimoni', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Kontak', href: '#contact' },
] as const;

const NavLinks = () => (
  <ul className="flex items-center gap-6">
    {NAV_LINKS.map((link) => (
      <li key={link.href}>
        <a
          href={link.href}
          className="flex min-h-11 items-center text-sm font-medium text-cream transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {link.label}
        </a>
      </li>
    ))}
  </ul>
);

export default NavLinks;
