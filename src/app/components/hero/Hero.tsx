'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { FaWhatsapp } from 'react-icons/fa';

import { buildWaLink } from '@/lib/buildWaLink';
import { GSAP_MEDIA, gsap, scheduleScrollTriggerRefresh, useGSAP } from '@/lib/gsap';
import { isSupabaseStorageUrl } from '@/lib/images';
import { Button } from '../ui/Button';
import { LabelFrame } from '../ui/LabelFrame';
import { Stamp } from '../ui/Stamp';

export interface HeroProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  logoUrl: string;
  waNumber: string;
}

export default function Hero({ title, subtitle, imageUrl, logoUrl, waNumber }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const waLink = buildWaLink(waNumber);
  const heroImage = imageUrl || '/menu/hero3.png';
  const heroLogo = logoUrl || '/Logo_Mennara_Fiks.png';

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mediaQuery = gsap.matchMedia();

      mediaQuery.add(GSAP_MEDIA.motionSafe, () => {
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

        intro
          .from(
            '[data-hero="label-intro"]',
            { y: 18, autoAlpha: 0, duration: 0.55 },
            0,
          )
          .from(
            '[data-hero="image-intro"]',
            { y: 26, scale: 0.97, duration: 0.7 },
            0.04,
          )
          .from(
            '[data-hero="stamp-intro"]',
            {
              scale: 0.82,
              rotation: -8,
              autoAlpha: 0,
              duration: 0.42,
              ease: 'back.out(1.4)',
            },
            0.16,
          );

        const stamp = section.querySelector<HTMLElement>('[data-hero="stamp"]');
        if (!stamp) return;

        const onStampEnter = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          gsap.to(stamp, {
            scale: 1.07,
            rotation: 5,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        };

        const onStampLeave = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse') return;
          gsap.to(stamp, {
            scale: 1,
            rotation: 0,
            duration: 0.35,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        };

        const onStampPress = () => {
          gsap.fromTo(
            stamp,
            { scale: 0.94 },
            {
              scale: 1.1,
              duration: 0.2,
              yoyo: true,
              repeat: 1,
              ease: 'power2.out',
              overwrite: 'auto',
            },
          );
        };

        stamp.addEventListener('pointerenter', onStampEnter);
        stamp.addEventListener('pointerleave', onStampLeave);
        stamp.addEventListener('pointerdown', onStampPress);

        return () => {
          stamp.removeEventListener('pointerenter', onStampEnter);
          stamp.removeEventListener('pointerleave', onStampLeave);
          stamp.removeEventListener('pointerdown', onStampPress);
        };
      });

      mediaQuery.add(
        `${GSAP_MEDIA.motionSafe} and ${GSAP_MEDIA.desktop}`,
        () => {
          const scrollTrigger = {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          };

          gsap.to('[data-hero="image-scroll"]', {
            yPercent: -9,
            scale: 0.94,
            rotate: -1.5,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="label-scroll"]', {
            yPercent: -4,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="halo-scroll"]', {
            yPercent: 10,
            scale: 1.06,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="stamp-scroll"]', {
            y: 32,
            rotate: -4,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="word-scroll"]', {
            yPercent: 14,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="ticket-scroll"]', {
            y: -24,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="note-scroll"]', {
            y: -16,
            ease: 'none',
            scrollTrigger,
          });
        },
      );

      mediaQuery.add(
        `${GSAP_MEDIA.motionSafe} and ${GSAP_MEDIA.mobile}`,
        () => {
          const scrollTrigger = {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          };

          gsap.to('[data-hero="image-scroll"]', {
            yPercent: -4,
            scale: 0.98,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="halo-scroll"]', {
            yPercent: 6,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="stamp-scroll"]', {
            y: 14,
            ease: 'none',
            scrollTrigger,
          });

          gsap.to('[data-hero="word-scroll"]', {
            yPercent: 8,
            ease: 'none',
            scrollTrigger,
          });
        },
      );

      mediaQuery.add(
        `${GSAP_MEDIA.motionSafe} and ${GSAP_MEDIA.finePointer}`,
        () => {
          const layerConfig = [
            { selector: '[data-hero="image-depth"]', x: 16, y: 14 },
            { selector: '[data-hero="label-depth"]', x: 6, y: 5 },
            { selector: '[data-hero="halo-depth"]', x: 20, y: 16 },
            { selector: '[data-hero="stamp-depth"]', x: -9, y: -7 },
            { selector: '[data-hero="ticket-depth"]', x: 11, y: 8 },
            { selector: '[data-hero="note-depth"]', x: 7, y: 5 },
            { selector: '[data-hero="logo-depth"]', x: -12, y: 9 },
          ];

          const layers = layerConfig.flatMap(({ selector, x, y }) => {
            const element = section.querySelector<HTMLElement>(selector);
            if (!element) return [];

            return [
              {
                x,
                y,
                moveX: gsap.quickTo(element, 'x', {
                  duration: 0.55,
                  ease: 'power3',
                }),
                moveY: gsap.quickTo(element, 'y', {
                  duration: 0.55,
                  ease: 'power3',
                }),
              },
            ];
          });

          const tiltElement = section.querySelector<HTMLElement>('[data-hero="image-tilt"]');
          const rotateX = tiltElement
            ? gsap.quickTo(tiltElement, 'rotationX', {
                duration: 0.6,
                ease: 'power3',
              })
            : null;
          const rotateY = tiltElement
            ? gsap.quickTo(tiltElement, 'rotationY', {
                duration: 0.6,
                ease: 'power3',
              })
            : null;

          const onPointerMove = (event: PointerEvent) => {
            const rect = section.getBoundingClientRect();
            const normalizedX = gsap.utils.clamp(
              -0.5,
              0.5,
              (event.clientX - rect.left) / rect.width - 0.5,
            );
            const normalizedY = gsap.utils.clamp(
              -0.5,
              0.5,
              (event.clientY - rect.top) / rect.height - 0.5,
            );

            for (const layer of layers) {
              layer.moveX(normalizedX * layer.x * 2);
              layer.moveY(normalizedY * layer.y * 2);
            }

            rotateX?.(normalizedY * -6);
            rotateY?.(normalizedX * 8);
          };

          const resetPointer = () => {
            for (const layer of layers) {
              layer.moveX(0);
              layer.moveY(0);
            }
            rotateX?.(0);
            rotateY?.(0);
          };

          section.addEventListener('pointermove', onPointerMove, { passive: true });
          section.addEventListener('pointerleave', resetPointer);
          section.addEventListener('pointercancel', resetPointer);

          return () => {
            section.removeEventListener('pointermove', onPointerMove);
            section.removeEventListener('pointerleave', resetPointer);
            section.removeEventListener('pointercancel', resetPointer);
          };
        },
      );

      const cancelRefresh = scheduleScrollTriggerRefresh();

      return () => {
        cancelRefresh();
        mediaQuery.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative isolate overflow-hidden bg-sand px-4 pb-20 pt-8 md:px-6 md:pb-28 md:pt-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 78% 28%, rgba(217, 164, 65, 0.18), transparent 28%), radial-gradient(circle at 18% 80%, rgba(139, 90, 43, 0.10), transparent 30%)',
        }}
      />

      <div
        data-hero="word-scroll"
        aria-hidden="true"
        className="pointer-events-none absolute -left-6 bottom-[-2rem] z-0 select-none font-heading text-[30vw] leading-none tracking-[-0.02em] text-brown/5 md:bottom-[-4rem] md:text-[20vw]"
      >
        SIAP MASAK
      </div>

      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-8rem)] max-w-[1120px] items-center gap-8 lg:grid-cols-[0.94fr_1.06fr] lg:gap-0">
        <div className="relative z-20 lg:pr-8">
          <div data-hero="label-scroll">
            <div data-hero="label-depth">
              <div data-hero="label-intro" className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -top-3 left-8 z-20 h-6 w-24 -rotate-6 border border-brown/20 bg-gold/25 shadow-sm md:left-12"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 right-10 z-20 h-5 w-20 rotate-3 border border-brown/20 bg-gold/20 shadow-sm"
                />

                <LabelFrame
                  surface="cream"
                  className="-rotate-[1.2deg] shadow-[10px_10px_0_rgba(59,36,24,0.08)]"
                  innerClassName="relative p-5 md:p-8"
                >
                  <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-brown">
                    <span className="h-px w-8 bg-brown" />
                    Frozen food · Siap masak
                  </div>

                  <h1
                    data-hero="headline"
                    className="mt-4 font-heading text-[44px] leading-[0.9] tracking-[0.5px] text-espresso sm:text-[52px] lg:text-[64px]"
                  >
                    {title}
                  </h1>

                  <p
                    data-hero="subtitle"
                    className="mt-4 max-w-md text-base leading-relaxed text-ink-soft"
                  >
                    {subtitle}
                  </p>

                  <div data-hero="actions" className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <Button variant="whatsapp" href={waLink} target="_blank">
                      <FaWhatsapp aria-hidden="true" className="h-4 w-4" />
                      Order now
                    </Button>
                    <Button variant="secondary" href="#menu">
                      Lihat menu
                    </Button>
                  </div>

                  <div className="mt-7 flex items-center gap-2 border-t border-dashed border-brown/40 pt-4 text-[10px] uppercase tracking-[0.2em] text-ink-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                    Warung Mennara
                  </div>
                </LabelFrame>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 -mt-7 sm:-mt-10 lg:-ml-16 lg:mt-0">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[430px] [perspective:1200px] sm:max-w-[500px] lg:max-w-[560px]">
            <div
              data-hero="halo-scroll"
              className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
            >
              <div data-hero="halo-depth" className="relative h-[76%] w-[76%]">
                <div className="absolute inset-0 rounded-full border-[1.5px] border-brown/35" />
                <div className="absolute inset-[7%] rounded-full border border-dashed border-brown/30" />
                <div className="absolute inset-[14%] rounded-full bg-cream/60" />
                <div className="absolute -right-[8%] top-[8%] h-20 w-20 rotate-12 rounded-full border border-brown/20 bg-gold/10" />
              </div>
            </div>

            <div
              data-hero="ticket-scroll"
              className="absolute left-0 top-[10%] z-10 -rotate-6"
            >
              <div
                data-hero="ticket-depth"
                className="w-[112px] rounded-md border-2 border-brown bg-cream p-2 shadow-[6px_6px_0_rgba(59,36,24,0.10)] sm:w-[132px]"
              >
                <div className="border border-dashed border-brown/70 p-2 text-center">
                  <p className="font-heading text-[22px] leading-none text-brown">
                    WARUNG
                    <br />
                    MENNARA
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-ink-soft">
                    Frozen food
                  </p>
                </div>
              </div>
            </div>

            <div
              data-hero="logo-depth"
              className="absolute bottom-[8%] left-[2%] z-30"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-brown bg-cream shadow-md sm:h-20 sm:w-20">
                <Image
                  src={heroLogo}
                  alt=""
                  width={56}
                  height={56}
                  unoptimized={isSupabaseStorageUrl(heroLogo)}
                  className="h-12 w-12 object-contain sm:h-16 sm:w-16"
                />
              </div>
            </div>

            <div
              data-hero="image-scroll"
              className="absolute inset-x-0 bottom-0 top-[4%] z-20 will-change-transform"
            >
              <div data-hero="image-depth" className="h-full w-full">
                <div data-hero="image-intro" className="h-full w-full">
                  <div
                    data-hero="image-tilt"
                    className="relative h-full w-full [transform-style:preserve-3d]"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-[12%] translate-x-3 translate-y-4 rounded-[45%] bg-espresso/10 blur-2xl"
                    />
                    <Image
                      src={heroImage}
                      alt="Produk Warung Mennara"
                      fill
                      priority
                      draggable={false}
                      sizes="(min-width: 1024px) 48vw, (min-width: 768px) 52vw, 90vw"
                      unoptimized={isSupabaseStorageUrl(heroImage)}
                      className="scale-[1.04] object-contain drop-shadow-[0_30px_30px_rgba(59,36,24,0.22)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              data-hero="stamp-scroll"
              className="absolute right-[2%] top-[1%] z-40"
            >
              <div data-hero="stamp-depth">
                <div data-hero="stamp-intro">
                  <div data-hero="stamp">
                    <Stamp className="shadow-[4px_4px_0_rgba(59,36,24,0.16)] sm:h-20 sm:w-20 sm:text-[17px]" />
                  </div>
                </div>
              </div>
            </div>

            <div
              data-hero="note-scroll"
              className="absolute bottom-[2%] right-[4%] z-30 rotate-3"
            >
              <div
                data-hero="note-depth"
                className="rounded-md border border-brown/60 bg-paper px-3 py-2 shadow-[4px_4px_0_rgba(59,36,24,0.08)]"
              >
                <p className="font-heading text-lg leading-none text-espresso">Siap masak</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-ink-soft">
                  Frozen food
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto mt-8 flex max-w-[1120px] items-center justify-between border-t border-dashed border-brown/30 pt-4 text-[10px] uppercase tracking-[0.2em] text-ink-soft md:mt-2">
        <span>Warung Mennara</span>
        <a
          href="#menu"
          className="group -mr-2 flex min-h-11 items-center gap-2 rounded-md px-2 text-ink-soft transition-colors hover:text-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Menu
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
          >
            ↓
          </span>
        </a>
      </div>
    </section>
  );
}
