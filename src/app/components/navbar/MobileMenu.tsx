import type { RefObject } from 'react';
import { FaWhatsapp } from 'react-icons/fa';

import { buildWaLink } from '@/lib/buildWaLink';
import { Button } from '../ui/Button';
import { NAV_LINKS } from './NavLinks';

interface MobileMenuProps {
  id: string;
  menuRef: RefObject<HTMLDivElement | null>;
  waNumber: string;
  onClose: () => void;
}

const MobileMenu = ({ id, menuRef, waNumber, onClose }: MobileMenuProps) => {
  const waLink = buildWaLink(waNumber);

  return (
    <div
      ref={menuRef}
      id={id}
      className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-espresso px-4 py-8 md:hidden"
    >
      <nav aria-label="Navigasi mobile">
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={onClose}
                className="flex min-h-14 items-center rounded-md px-3 font-heading text-3xl tracking-[0.5px] text-cream transition-colors hover:bg-white/5 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8">
        <Button
          variant="whatsapp"
          href={waLink}
          target="_blank"
          className="w-full"
          onClick={onClose}
        >
          <FaWhatsapp aria-hidden="true" className="h-4 w-4" />
          Order via WhatsApp
        </Button>
      </div>
    </div>
  );
};

export default MobileMenu;
