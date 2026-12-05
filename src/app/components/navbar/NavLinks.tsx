export const NAV_LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Testimoni', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Kontak', href: '#contact' },
] as const;

interface NavLinksProps {
  activeHref: string | null;
}

const NavLinks = ({ activeHref }: NavLinksProps) => (
  <ul className="flex items-center gap-8">
    {NAV_LINKS.map((link) => {
      const isActive = activeHref === link.href;

      return (
        <li key={link.href}>
          <a
            href={link.href}
            aria-current={isActive ? 'location' : undefined}
            className={`group relative flex min-h-11 items-center text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso ${
              isActive ? 'text-espresso' : 'text-ink-soft hover:text-espresso'
            }`}
          >
            {link.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left transition-transform duration-300 motion-reduce:transition-none ${
                isActive
                  ? 'scale-x-100 bg-gold'
                  : 'scale-x-0 bg-espresso/20 group-hover:scale-x-100'
              }`}
            />
          </a>
        </li>
      );
    })}
  </ul>
);

export default NavLinks;
