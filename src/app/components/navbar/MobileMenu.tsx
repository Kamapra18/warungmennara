import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

import { NAV_LINKS } from './NavLinks';

interface MobileMenuProps {
  id: string;
  menuRef: RefObject<HTMLDivElement | null>;
  activeHref: string | null;
  focusOnOpen: boolean;
  open: boolean;
  onClose: () => void;
  onExited: () => void;
}

const MobileMenu = ({
  id,
  menuRef,
  activeHref,
  focusOnOpen,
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
        if (!focusOnOpen) return;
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
        gsap.set(menu, { autoAlpha: 0, y: -6 });
        gsap.set(items, { autoAlpha: 0, y: 4 });

        gsap
          .timeline({ defaults: { ease: 'power2.out' } })
          .to(menu, {
            autoAlpha: 1,
            y: 0,
            duration: 0.2,
            onComplete: focusFirstLink,
          })
          .to(items, { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.03 }, '-=0.1');
        return;
      }

      gsap.to(menu, {
        autoAlpha: 0,
        y: -5,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: onExited,
      });
    },
    { dependencies: [open, focusOnOpen], scope: menuRef },
  );

  return (
    <div
      ref={menuRef}
      id={id}
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-paper shadow-[0_18px_40px_-30px_rgba(59,36,24,0.4)] md:hidden"
    >
      <nav aria-label="Navigasi mobile" className="mx-auto max-w-[520px] px-5 py-4">
        <ul className="flex flex-col">
          {NAV_LINKS.map((link) => {
            const isActive = activeHref === link.href;

            return (
              <li
                key={link.href}
                data-menu-item
                className="border-b border-line/70 last:border-b-0"
              >
                <a
                  href={link.href}
                  onClick={onClose}
                  aria-current={isActive ? 'location' : undefined}
                  className={`-mx-1 flex min-h-14 items-center px-1 py-3 text-[22px] font-medium transition-colors motion-reduce:transition-none hover:bg-cream/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-espresso ${
                    isActive ? 'text-espresso' : 'text-ink-soft hover:text-espresso'
                  }`}
                >
                  <span className="relative inline-block">
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-1 h-[2px] origin-left bg-gold transition-transform duration-300 motion-reduce:transition-none ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default MobileMenu;
