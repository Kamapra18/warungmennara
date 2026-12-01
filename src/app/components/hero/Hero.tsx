'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { FaWhatsapp } from 'react-icons/fa';

import { buildWaLink } from '@/lib/buildWaLink';
import { Button } from '../ui/Button';
import { LabelFrame } from '../ui/LabelFrame';
import { Stamp } from '../ui/Stamp';

export interface HeroProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  waNumber: string;
}

export default function Hero({ title, subtitle, imageUrl, waNumber }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const waLink = buildWaLink(waNumber);
  const heroImage = imageUrl || '/menu/hero3.png';

  useGSAP(
    () => {
      const mediaQuery = gsap.matchMedia();

      mediaQuery.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });

        timeline
          .from('[data-hero="headline"]', {
            y: 24,
            autoAlpha: 0,
            duration: 0.55,
          })
          .from(
            '[data-hero="subtitle"]',
            {
              y: 16,
              autoAlpha: 0,
              duration: 0.45,
            },
            '-=0.3',
          )
          .from(
            '[data-hero="actions"]',
            {
              y: 12,
              autoAlpha: 0,
              duration: 0.4,
            },
            '-=0.25',
          )
          .from(
            '[data-hero="image"]',
            {
              y: 20,
              scale: 0.98,
              autoAlpha: 0,
              duration: 0.65,
            },
            '-=0.3',
          )
          .from(
            '[data-hero="stamp"]',
            {
              scale: 0.8,
              rotation: -10,
              autoAlpha: 0,
              duration: 0.4,
              ease: 'back.out(1.5)',
            },
            '-=0.35',
          );
      });

      return () => mediaQuery.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative bg-sand px-4 py-12 md:px-6 md:py-20"
    >
      <div className="mx-auto flex min-h-[calc(100svh-8rem)] max-w-[1120px] items-center">
        <div className="relative w-full">
          <div data-hero="stamp" className="absolute -top-6 right-3 z-20 md:hidden">
            <Stamp size="sm" />
          </div>
          <div data-hero="stamp" className="absolute -right-3 -top-4 z-20 hidden md:block">
            <Stamp />
          </div>

          <LabelFrame surface="cream" innerClassName="p-4 md:p-8">
            <div className="grid items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
              <div className="text-center md:text-left">
                <h1
                  data-hero="headline"
                  className="font-heading text-[36px] leading-[0.95] tracking-[0.5px] text-espresso md:text-[56px]"
                >
                  {title}
                </h1>
                <p
                  data-hero="subtitle"
                  className="mx-auto mt-4 max-w-xl text-base text-ink-soft md:mx-0 md:mt-5"
                >
                  {subtitle}
                </p>
                <div
                  data-hero="actions"
                  className="mt-6 flex flex-col justify-center gap-3 sm:flex-row md:justify-start"
                >
                  <Button variant="whatsapp" href={waLink} target="_blank">
                    <FaWhatsapp aria-hidden="true" className="h-4 w-4" />
                    Order now
                  </Button>
                  <Button variant="secondary" href="#menu">
                    Lihat menu
                  </Button>
                </div>
              </div>

              <div
                data-hero="image"
                className="relative mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-md bg-sand md:max-w-none"
              >
                <Image
                  src={heroImage}
                  alt="Produk Warung Mennara"
                  fill
                  priority
                  sizes="(min-width: 768px) 40vw, 85vw"
                  className="object-contain"
                />
              </div>
            </div>
          </LabelFrame>
        </div>
      </div>
    </section>
  );
}
