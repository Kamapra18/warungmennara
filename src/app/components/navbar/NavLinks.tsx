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
  <ul className="flex items-center gap-7 lg:gap-8">
    {NAV_LINKS.map((link) => {
      const isActive = activeHref === link.href;

      return (
        <li key={link.href}>
          <a
            href={link.href}
            aria-current={isActive ? 'location' : undefined}
            className={`group relative flex min-h-11 items-center font-heading text-[17px] uppercase leading-none tracking-[1.35px] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso ${
              isActive ? 'text-espresso' : 'text-ink-soft hover:text-espresso'
            }`}
          >
            {link.label}
            <span
              aria-hidden="true"
              className={`absolute -left-2.5 top-1/2 h-1 w-1 -translate-y-1/2 rotate-45 bg-gold transition-opacity duration-200 motion-reduce:transition-none ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute inset-x-[-2px] -bottom-1 h-[2px] origin-left bg-gold transition-transform duration-300 motion-reduce:transition-none ${
                isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </a>
        </li>
      );
    })}
  </ul>
);

export default NavLinks;
