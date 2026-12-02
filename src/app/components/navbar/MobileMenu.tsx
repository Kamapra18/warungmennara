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
    { dependencies: [open, focusOnOpen], scope: menuRef },
  );

  return (
    <div
      ref={menuRef}
      id={id}
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-paper md:hidden"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(217,164,65,0.14),transparent_34%)]"
      />

      <div className="relative mx-auto max-w-[520px] px-5 pb-10 pt-6">
        <div
          data-menu-item
          className="flex items-center justify-between border-b border-dashed border-line-strong pb-4"
        >
          <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-ink-soft">
            Navigasi
          </span>
          <span className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-brown">
            <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
            Frozen food
          </span>
        </div>

        <nav aria-label="Navigasi mobile">
          <ul className="mt-2 divide-y divide-dashed divide-line">
            {NAV_LINKS.map((link, index) => {
              const isActive = activeHref === link.href;

              return (
                <li key={link.href} data-menu-item>
                  <a
                    href={link.href}
                    onClick={onClose}
                    aria-current={isActive ? 'location' : undefined}
                    className={`group flex min-h-[76px] items-center justify-between gap-4 border-l-2 pl-4 pr-2 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-espresso ${
                      isActive
                        ? 'border-gold bg-cream/80 text-espresso'
                        : 'border-transparent text-espresso hover:border-gold/60 hover:bg-cream/60'
                    }`}
                  >
                    <span className="flex items-baseline gap-4">
                      <span
                        aria-hidden="true"
                        className={`font-body text-[10px] font-semibold tracking-[0.18em] ${
                          isActive ? 'text-brown' : 'text-ink-soft/60'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="font-heading text-4xl uppercase leading-none tracking-[1px]">
                        {link.label}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rotate-45 transition-colors motion-reduce:transition-none ${
                        isActive ? 'bg-gold' : 'bg-line-strong group-hover:bg-gold/60'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          data-menu-item
          className="mt-8 flex items-end justify-between border-t border-dashed border-line-strong pt-5"
        >
          <div>
            <p className="font-heading text-xl tracking-[0.8px] text-espresso">
              WARUNG MENNARA
            </p>
            <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.24em] text-ink-soft">
              Frozen food &middot; Siap masak
            </p>
          </div>
          <span
            aria-hidden="true"
            className="mb-0.5 inline-flex h-9 w-9 rotate-3 items-center justify-center rounded-full border border-line-strong bg-cream font-heading text-sm tracking-[0.5px] text-brown"
          >
            WM
          </span>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
