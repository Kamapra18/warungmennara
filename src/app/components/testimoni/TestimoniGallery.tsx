'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '../ui/Button';
import type { Testimonial } from '@/lib/types';

interface TestimoniGalleryProps {
  title: string;
  testimonials: Testimonial[];
}

export default function TestimoniGallery({ title, testimonials }: TestimoniGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showArrows, setShowArrows] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const rafRef = useRef<number | null>(null);

  const prefersReducedMotion = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!trackRef.current || !containerRef.current) return;

    const updateFromScroll = () => {
      const track = trackRef.current!;
      const container = containerRef.current!;

      if (isMobile) {
        const cardWidth = track.firstElementChild?.clientWidth ?? 0;
        const gap = 16;
        const scrollLeft = container.scrollLeft;
        const index = Math.round(scrollLeft / (cardWidth + gap));
        setCurrentIndex(Math.max(0, Math.min(index, testimonials.length - 1)));
      } else {
        const visibleCount = 3;
        const cardWidth = track.firstElementChild?.clientWidth ?? 0;
        const gap = 24;
        const pageWidth = cardWidth * visibleCount + gap * (visibleCount - 1);
        const scrollLeft = container.scrollLeft;
        const page = Math.round(scrollLeft / pageWidth);
        const total = Math.ceil(testimonials.length / visibleCount);
        setCurrentIndex(Math.max(0, Math.min(page, total - 1)));
        setTotalPages(total);
      }
    };

    const onScroll = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateFromScroll);
    };

    const container = containerRef.current;
    container.addEventListener('scroll', onScroll, { passive: true });
    updateFromScroll();

    return () => {
      container.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isMobile, testimonials.length]);

  useEffect(() => {
    if (!trackRef.current) return;

    const cards = Array.from(trackRef.current.children) as HTMLElement[];
    if (cards.length === 0) return;

    if (isMobile) {
      setShowArrows(false);
    } else {
      const total = Math.ceil(testimonials.length / 3);
      setTotalPages(total);
      setShowArrows(testimonials.length > 3);
    }
  }, [isMobile, testimonials.length]);

  const scrollToPage = (direction: 'prev' | 'next') => {
    const container = containerRef.current;
    if (!container || !trackRef.current) return;

    const cards = Array.from(trackRef.current.children) as HTMLElement[];
    if (cards.length === 0) return;

    const cardWidth = cards[0].offsetWidth;
    const gap = isMobile ? 16 : 24;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

    if (isMobile) {
      const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
      if (newIndex >= 0 && newIndex < testimonials.length) {
        container.scrollTo({
          left: newIndex * (cardWidth + gap),
          behavior,
        });
      }
    } else {
      const visibleCount = 3;
      const pageWidth = cardWidth * visibleCount + gap * (visibleCount - 1);
      const newPage = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
      if (newPage >= 0 && newPage < totalPages) {
        container.scrollTo({
          left: newPage * pageWidth,
          behavior,
        });
      }
    }
  };

  const scrollToIndex = (index: number) => {
    const container = containerRef.current;
    if (!container || !trackRef.current) return;

    const cards = Array.from(trackRef.current.children) as HTMLElement[];
    if (cards.length === 0) return;

    const cardWidth = cards[0].offsetWidth;
    const gap = isMobile ? 16 : 24;
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

    if (isMobile) {
      container.scrollTo({
        left: index * (cardWidth + gap),
        behavior,
      });
    } else {
      const visibleCount = 3;
      const page = Math.floor(index / visibleCount);
      const pageWidth = cardWidth * visibleCount + gap * (visibleCount - 1);
      container.scrollTo({
        left: page * pageWidth,
        behavior,
      });
    }
  };

  if (testimonials.length === 0) return null;

  const isDesktopMulti = !isMobile && testimonials.length > 3;

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h2 className="font-heading text-[28px] leading-none tracking-[0.5px] text-espresso md:text-[40px]">
          {title}
        </h2>
        <span aria-hidden="true" className="mt-1 min-w-6 flex-1 border-b-[1.5px] border-dotted border-brown" />
      </div>

      <div
        ref={containerRef}
        className="relative overflow-hidden"
        role="region"
        aria-label="Testimoni pelanggan"
      >
        <div
          ref={trackRef}
          className={`
            flex gap-4 md:gap-6
            ${isMobile ? 'snap-x snap-mandatory overflow-x-auto pb-4 -mx-4 px-4' : isDesktopMulti ? 'snap-x snap-mandatory overflow-x-auto pb-4' : 'grid grid-cols-1 md:grid-cols-3'}
          `}
          style={isMobile ? { scrollSnapType: 'x mandatory' } : isDesktopMulti ? { scrollSnapType: 'x mandatory' } : undefined}
        >
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.id}
              className={`
                relative flex-shrink-0 snap-center
                ${isMobile ? 'w-[75%] md:w-[70%] snap-center' : isDesktopMulti ? 'w-[calc((100%/3)-16px)] snap-center' : ''}
              `}
              style={{
                aspectRatio: '4 / 5',
              }}
            >
              <div className="relative w-full h-full overflow-hidden rounded-lg border border-line-strong bg-placeholder">
                <Image
                  src={testimonial.image_url}
                  alt={testimonial.caption || 'Testimoni pelanggan Warung Mennara'}
                  fill
                  sizes={isMobile ? '75vw' : isDesktopMulti ? 'calc(33.333% - 16px)' : 'calc(33.333% - 16px)'}
                  className="object-cover transition-transform duration-300 motion-reduce:transition-none hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
            </article>
          ))}
        </div>

        {showArrows && (
          <>
            <Button
              variant="secondary"
              type="button"
              onClick={() => scrollToPage('prev')}
              disabled={currentIndex === 0}
              aria-disabled={currentIndex === 0}
              aria-label="Testimoni sebelumnya"
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 md:-translate-x-4 z-10 min-h-[44px] min-w-[44px] p-2 bg-paper/95 backdrop-blur shadow-md"
              title="Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => scrollToPage('next')}
              disabled={currentIndex >= totalPages - 1}
              aria-disabled={currentIndex >= totalPages - 1}
              aria-label="Testimoni selanjutnya"
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 md:translate-x-4 z-10 min-h-[44px] min-w-[44px] p-2 bg-paper/95 backdrop-blur shadow-md"
              title="Selanjutnya"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </>
        )}

        {isDesktopMulti && testimonials.length > 3 && (
          <div
            className="flex justify-center gap-1.5 mt-4"
            role="tablist"
            aria-label="Navigasi testimoni"
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === currentIndex}
                aria-label={`Halaman ${i + 1} dari ${totalPages}`}
                onClick={() => scrollToIndex(i * 3)}
                className={`
                  w-2 h-2 rounded-full transition-all duration-200 motion-reduce:transition-none
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold
                  ${i === currentIndex ? 'bg-gold scale-125' : 'bg-line-strong hover:bg-brown/50'}
                `}
              />
            ))}
            <span className="self-center font-heading text-espresso text-sm" aria-hidden="true">
              {String(currentIndex + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}