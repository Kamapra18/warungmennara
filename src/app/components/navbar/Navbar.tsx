'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Menu, X } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Logo from './Logo';
import MobileMenu from './MobileMenu';
import NavLinks, { NAV_LINKS } from './NavLinks';

interface NavbarProps {
  logoUrl?: string;
}

const MOBILE_MENU_ID = 'mobile-menu';

export default function Navbar({ logoUrl }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [focusMenuOnOpen, setFocusMenuOnOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    if (NAV_LINKS.some((link) => link.href === hash)) {
      setActiveHref(hash);
    }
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

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root.style.overflow = previousOverflow;
    };
  }, [open]);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);

      const sections = [
        { id: 'home', href: null },
        ...NAV_LINKS.map((link) => ({ id: link.href.slice(1), href: link.href })),
      ];

      const triggers = sections.map(({ id, href }) => {
        const element = document.getElementById(id);
        if (!element) return null;

        return ScrollTrigger.create({
          trigger: element,
          start: id === 'home' ? 'top top' : 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => {
            if (self.isActive) {
              setActiveHref(href);
            }
          },
          onRefresh: (self) => {
            if (self.isActive) {
              setActiveHref(href);
            }
          },
        });
      });

      const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        cancelAnimationFrame(refreshFrame);
        triggers.forEach((trigger) => trigger?.kill());
      };
    },
    { dependencies: [] },
  );

  const openMenu = (focusOnOpen: boolean) => {
    setFocusMenuOnOpen(focusOnOpen);
    setMenuMounted(true);
    setOpen(true);
  };

  const closeMenu = () => {
    setOpen(false);
  };

  const toggleMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (open) {
      closeMenu();
    } else {
      openMenu(event.detail === 0);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 h-16 border-b bg-paper/95 backdrop-blur-md transition-[box-shadow,border-color,background-color] duration-300 motion-reduce:transition-none md:h-20 ${
        scrolled
          ? 'border-line shadow-[0_14px_40px_-28px_rgba(59,36,24,0.35)]'
          : 'border-line/70 shadow-none'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <nav
        aria-label="Navigasi utama"
        className="relative mx-auto flex h-full max-w-[1120px] items-center justify-between gap-4 px-4 md:px-6"
      >
        <Logo src={logoUrl} />

        <div className="hidden md:block lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2">
          <NavLinks activeHref={activeHref} />
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-cream px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-ink-soft">
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
            Frozen food
          </span>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso md:hidden ${
            open
              ? 'border-espresso bg-espresso text-cream'
              : 'border-line-strong bg-cream text-espresso hover:border-gold hover:bg-sand/60'
          }`}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          aria-controls={MOBILE_MENU_ID}
          onClick={toggleMenu}
        >
          {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        </button>
      </nav>

      {menuMounted ? (
        <MobileMenu
          id={MOBILE_MENU_ID}
          menuRef={menuRef}
          activeHref={activeHref}
          focusOnOpen={focusMenuOnOpen}
          open={open}
          onClose={closeMenu}
          onExited={() => setMenuMounted(false)}
        />
      ) : null}
    </header>
  );
}
