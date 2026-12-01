'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { FaWhatsapp } from 'react-icons/fa';

import { buildWaLink } from '@/lib/buildWaLink';
import { Button } from '../ui/Button';
import Logo from './Logo';
import MobileMenu from './MobileMenu';
import NavLinks from './NavLinks';

interface NavbarProps {
  logoUrl?: string;
  waNumber: string;
}

const MOBILE_MENU_ID = 'mobile-menu';

export default function Navbar({ logoUrl, waNumber }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const waLink = buildWaLink(waNumber);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const firstLink = menuRef.current?.querySelector<HTMLElement>('a, button');
    firstLink?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useGSAP(
    () => {
      if (!open || !menuRef.current) {
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      gsap.from(menuRef.current, {
        opacity: 0,
        y: -8,
        duration: 0.2,
        ease: 'power2.out',
      });
    },
    { dependencies: [open] },
  );

  return (
    <header
      className={`sticky top-0 z-50 h-16 border-b bg-espresso transition-[box-shadow,border-color] duration-200 ${
        scrolled ? 'border-gold/40 shadow-lg' : 'border-transparent shadow-none'
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-3 px-4 md:px-6"
      >
        <Logo src={logoUrl} />

        <div className="hidden md:block">
          <NavLinks />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="whatsapp"
            href={waLink}
            target="_blank"
            aria-label="Order via WhatsApp"
          >
            <FaWhatsapp aria-hidden="true" className="h-4 w-4" />
            <span className="md:hidden">Order</span>
            <span className="hidden md:inline">Order via WhatsApp</span>
          </Button>

          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-cream transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:hidden"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls={MOBILE_MENU_ID}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          </button>
        </div>
      </nav>

      {open ? (
        <MobileMenu
          id={MOBILE_MENU_ID}
          menuRef={menuRef}
          waNumber={waNumber}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </header>
  );
}
