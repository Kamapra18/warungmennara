import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

import { NAV_LINKS } from './NavLinks';

interface MobileMenuProps {
  id: string;
  menuRef: RefObject<HTMLDivElement | null>;
  activeHref: string | null;
  open: boolean;
  onClose: () => void;
  onExited: () => void;
}

const MobileMenu = ({
  id,
  menuRef,
  activeHref,
  open,
  onClose,
  onExited,
}: MobileMenuProps) => {
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!menu) return;

      const items = Array.from(menu.querySelectorAll<HTMLElement>('[data-menu-item]'));
      const focusFirstLink = () => {
        menu.querySelector<HTMLElement>('a, button')?.focus();
      };
      gsap.killTweensOf([menu, ...items]);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set(menu, { autoAlpha: open ? 1 : 0, y: 0 });
        gsap.set(items, { autoAlpha: open ? 1 : 0, y: 0 });
        if (open) focusFirstLink();
        if (!open) onExited();
        return;
      }

      if (open) {
        gsap.set(menu, { autoAlpha: 0, y: -12 });
        gsap.set(items, { autoAlpha: 0, y: 10 });

        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .to(menu, {
            autoAlpha: 1,
            y: 0,
            duration: 0.24,
            onComplete: focusFirstLink,
          })
          .to(items, { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.04 }, '-=0.1');
        return;
      }

      gsap.to(menu, {
        autoAlpha: 0,
        y: -10,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: onExited,
      });
    },
    { dependencies: [open], scope: menuRef },
  );

  return (
    <div
      ref={menuRef}
      id={id}
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-espresso px-4 py-8 md:hidden"
    >
      <nav aria-label="Navigasi mobile">
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;

            return (
              <li key={link.href} data-menu-item>
                <a
                  href={link.href}
                  onClick={onClose}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex min-h-14 items-center gap-3 rounded-md px-3 font-heading text-3xl tracking-[0.5px] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    isActive
                      ? 'bg-white/5 text-gold'
                      : 'text-cream hover:bg-white/5 hover:text-gold'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      isActive ? 'bg-gold' : 'bg-transparent'
                    }`}
                  />
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <p
        data-menu-item
        className="mt-10 border-t border-dashed border-gold/25 pt-5 text-[10px] uppercase tracking-[0.2em] text-cream/50"
      >
        Warung Mennara
      </p>
    </div>
  );
};

export default MobileMenu;
