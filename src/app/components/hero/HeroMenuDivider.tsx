'use client';

import { Fragment, useRef } from 'react';

import {
  GSAP_MEDIA,
  ScrollTrigger,
  gsap,
  scheduleScrollTriggerRefresh,
  useGSAP,
} from '@/lib/gsap';

const PHRASES = ['Frozen food', 'Siap masak', 'Warung Mennara', 'Denpasar, Bali'];

function DividerGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      className={
        duplicate
          ? 'flex min-w-[100vw] shrink-0 items-center justify-around gap-6 md:gap-8 motion-reduce:hidden'
          : 'flex min-w-[100vw] shrink-0 items-center justify-around gap-6 md:gap-8 motion-reduce:min-w-0 motion-reduce:justify-center'
      }
    >
      {PHRASES.map((phrase, index) => (
        <Fragment key={phrase}>
          <span className="whitespace-nowrap font-heading text-[20px] uppercase leading-none tracking-[0.12em] text-cream">
            {phrase}
          </span>
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rotate-45 bg-gold${
              index === PHRASES.length - 1 ? ' motion-reduce:hidden' : ''
            }`}
          />
        </Fragment>
      ))}
    </div>
  );
}

export default function HeroMenuDivider() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const track = trackRef.current;
      if (!wrapper || !track) return;

      const mediaQuery = gsap.matchMedia();

      mediaQuery.add(GSAP_MEDIA.motionSafe, () => {
        const tween = gsap.to(track, {
          xPercent: -50,
          duration: 35,
          ease: 'none',
          repeat: -1,
        });

        const trigger = ScrollTrigger.create({
          trigger: wrapper,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (self.isActive) {
              tween.play();
            } else {
              tween.pause();
            }
          },
        });

        if (!trigger.isActive) {
          tween.pause();
        }

        return () => {
          trigger.kill();
          tween.kill();
        };
      });

      mediaQuery.add(GSAP_MEDIA.reducedMotion, () => {
        gsap.set(track, { clearProps: 'transform' });
      });

      const cancelRefresh = scheduleScrollTriggerRefresh();

      return () => {
        cancelRefresh();
        mediaQuery.revert();
      };
    },
    { scope: wrapperRef },
  );

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mb-[22px] -mt-[22px] h-[44px] overflow-x-clip md:-mb-[26px] md:-mt-[26px] md:h-[52px]"
    >
      <div className="absolute inset-0 -rotate-1 overflow-hidden bg-espresso md:-rotate-[1.5deg]">
        <div
          ref={trackRef}
          className="flex h-full w-max items-center will-change-transform motion-reduce:w-full motion-reduce:justify-center"
        >
          <DividerGroup />
          <DividerGroup duplicate />
        </div>
        <span className="pointer-events-none absolute inset-[5px] rounded-[2px] border border-dotted border-gold/40 md:inset-[7px]" />
      </div>
    </div>
  );
}
