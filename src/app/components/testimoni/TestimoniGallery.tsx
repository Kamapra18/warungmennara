"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  GSAP_MEDIA,
  ScrollTrigger,
  gsap,
  useGSAP,
} from "@/lib/gsap";
import Lightbox from "./Lightbox";
import type { Testimonial } from "@/lib/types";

interface TestimoniGalleryProps {
  title: string;
  testimonials: Testimonial[];
}

export default function TestimoniGallery({
  title,
  testimonials,
}: TestimoniGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showArrows, setShowArrows] = useState(false);
  const [totalPagesCalc, setTotalPagesCalc] = useState(1);
  const firstImageLoaded = useRef(false);
  const refreshScheduled = useRef(false);

  // Lightbox state
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const isDesktopCarousel = !isMobile && testimonials.length > 3;

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

  const navigateLightbox = useCallback((direction: "prev" | "next") => {
    setLightboxIndex((current) => {
      if (direction === "prev") {
        return (current - 1 + testimonials.length) % testimonials.length;
      }
      return (current + 1) % testimonials.length;
    });
  }, [testimonials.length]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const updateViewport = () => {
      const mobile = media.matches;
      setIsMobile(mobile);
      setCurrentIndex(0);

      if (trackRef.current) {
        trackRef.current.scrollTo({ left: 0, behavior: "auto" });
      }
    };

    updateViewport();
    media.addEventListener("change", updateViewport);

    return () => media.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;

    const updateIndex = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (isMobile) {
          const firstCard = track.firstElementChild as HTMLElement | null;
          if (!firstCard) return;

          const gap = 16;
          const step = firstCard.offsetWidth + gap;
          const index = Math.round(track.scrollLeft / step);

          setCurrentIndex(
            Math.max(0, Math.min(index, testimonials.length - 1)),
          );
        } else {
          const page = Math.round(track.scrollLeft / track.clientWidth);

          setCurrentIndex(Math.max(0, Math.min(page, totalPagesCalc - 1)));
        }
      });
    };

    track.addEventListener("scroll", updateIndex, { passive: true });
    updateIndex();

    return () => {
      track.removeEventListener("scroll", updateIndex);
      cancelAnimationFrame(frame);
    };
  }, [isMobile, testimonials.length, totalPagesCalc]);

  useEffect(() => {
    if (!trackRef.current) return;

    const cards = Array.from(trackRef.current.children) as HTMLElement[];
    if (cards.length === 0) return;

    if (isMobile) {
      setShowArrows(false);
    } else {
      const total = Math.ceil(testimonials.length / 3);
      setTotalPagesCalc(total);
      setShowArrows(testimonials.length > 3);
    }
  }, [isMobile, testimonials.length]);

  const scrollTo = useCallback(
    (direction: "prev" | "next") => {
      const track = trackRef.current;
      if (!track) return;

      const nextIndex = currentIndex + (direction === "next" ? 1 : -1);

      if (isMobile) {
        if (nextIndex < 0 || nextIndex >= testimonials.length) return;

        const firstCard = track.firstElementChild as HTMLElement | null;
        if (!firstCard) return;

        track.scrollTo({
          left: nextIndex * (firstCard.offsetWidth + 16),
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      } else {
        if (nextIndex < 0 || nextIndex >= totalPagesCalc) return;

        track.scrollTo({
          left: nextIndex * track.clientWidth,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
      }
    },
    [currentIndex, isMobile, testimonials.length, totalPagesCalc],
  );

  const scrollToPage = (page: number) => {
    const track = trackRef.current;
    if (!track) return;

    track.scrollTo({
      left: page * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  // GSAP Reveal Animation
  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add(GSAP_MEDIA.motionSafe, () => {
        const container = containerRef.current;
        if (!container) return;

        const cards = cardRefs.current
          .filter((c): c is HTMLElement => c !== null)
          .slice(0, 4); // Only animate first 4 cards

        if (cards.length === 0) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top 85%",
            once: true,
          },
        });

        timeline.from(
          cards,
          {
            autoAlpha: 0,
            y: 16,
            duration: 0.5,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0,
        );

        return () => timeline.kill();
      });

      return () => media.revert();
    },
    { scope: containerRef },
  );

  // ScrollTrigger refresh after first image loads
  useEffect(() => {
    if (firstImageLoaded.current || refreshScheduled.current) return;

    const checkFirstImage = () => {
      const firstCard = cardRefs.current[0];
      if (!firstCard) return;

      const img = firstCard.querySelector("img");
      if (!img) return;

      if (img.complete) {
        firstImageLoaded.current = true;
        refreshScheduled.current = true;
        gsap.delayedCall(0.1, () => ScrollTrigger.refresh());
      } else {
        img.addEventListener("load", () => {
          if (!firstImageLoaded.current) {
            firstImageLoaded.current = true;
            refreshScheduled.current = true;
            gsap.delayedCall(0.1, () => ScrollTrigger.refresh());
          }
        });
      }
    };

    checkFirstImage();
  }, [testimonials.length]);

  if (testimonials.length === 0) return null;

  return (
    <div ref={containerRef} className="w-full">
      {/* Heading */}
      <div className="mb-7 flex items-end gap-5 md:mb-9">
        <h2 className="shrink-0 font-heading text-[28px] leading-none tracking-[0.5px] text-espresso md:text-[40px]">
          {title}
        </h2>

        <span
          aria-hidden="true"
          className="mb-[3px] h-0 flex-1 border-b border-dotted border-brown/60"
        />
      </div>

      {/* Gallery */}
      <div className="relative">
        <div
          ref={trackRef}
          role="region"
          aria-label="Galeri testimoni pelanggan"
          className={`
            flex gap-4 overflow-x-auto overscroll-x-contain
            pb-2
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden
            snap-x snap-mandatory
            md:gap-6
            ${
              !isMobile && testimonials.length <= 3
                ? "md:grid md:grid-cols-3 md:overflow-visible"
                : ""
            }
          `}>
          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.id}
              type="button"
              onClick={() => openLightbox(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox(index);
                }
              }}
              aria-haspopup="dialog"
              aria-label={`Perbesar testimoni ${index + 1} dari ${testimonials.length}`}
              ref={(el) => {
                cardRefs.current[index] = el as HTMLElement | null;
              }}
              className={`
                relative min-w-0 shrink-0 snap-start
                transition-transform duration-200 motion-reduce:transition-none
                [@media(hover:hover)]:hover:-translate-y-[3px]
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold
                text-left w-full
                ${
                  isMobile
                    ? "w-[75%] md:w-[70%]"
                    : testimonials.length > 3
                    ? "w-full md:w-auto"
                    : "w-[82%] md:w-auto"
                }
              `}
              style={
                !isMobile && testimonials.length > 3
                  ? { flex: "0 0 calc((100% - 3rem) / 3)" }
                  : !isMobile
                  ? { flex: "0 0 calc((100% - 3rem) / 3)" }
                  : undefined
              }>
              <article className="w-full h-full">
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-line-strong bg-placeholder transition-colors duration-200 motion-reduce:transition-none [@media(hover:hover)]:hover:border-espresso">
                  <Image
                    src={testimonial.image_url}
                    alt={
                      testimonial.caption || "Testimoni pelanggan Warung Mennara"
                    }
                    fill
                    sizes={
                      isMobile
                        ? "75vw"
                        : testimonials.length > 3
                        ? "calc(33.333% - 16px)"
                        : "calc(33.333% - 16px)"
                    }
                    className="object-cover transition-transform duration-300 motion-reduce:transition-none [@media(hover:hover)]:hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>
              </article>
            </button>
          ))}
        </div>

        {/* Desktop navigation */}
        {isDesktopCarousel && showArrows && (
          <>
            <button
              type="button"
              onClick={() => scrollTo("prev")}
              disabled={currentIndex === 0}
              aria-label="Testimoni sebelumnya"
              className="
                absolute -left-4 top-1/2 z-10
                flex h-10 w-10 -translate-y-1/2 items-center justify-center
                border border-line-strong bg-paper text-brown
                transition-colors hover:bg-sand
                disabled:pointer-events-none disabled:opacity-30
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-gold
                md:-left-5
              ">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("next")}
              disabled={currentIndex >= totalPagesCalc - 1}
              aria-label="Testimoni selanjutnya"
              className="
                absolute -right-4 top-1/2 z-10
                flex h-10 w-10 -translate-y-1/2 items-center justify-center
                border border-line-strong bg-paper text-brown
                transition-colors hover:bg-sand
                disabled:pointer-events-none disabled:opacity-30
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-gold
                md:-right-5
              ">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Pagination */}
      {isDesktopCarousel && (
        <div
          className="mt-6 flex items-center justify-center gap-3"
          role="group"
          aria-label="Navigasi halaman testimoni">
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPagesCalc }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => scrollToPage(index)}
                aria-label={`Halaman ${index + 1} dari ${totalPagesCalc}`}
                aria-current={index === currentIndex ? "page" : undefined}
                className={`
                  h-[7px] transition-all duration-200
                  motion-reduce:transition-none
                  focus-visible:outline-2 focus-visible:outline-offset-4
                  focus-visible:outline-gold
                  ${
                    index === currentIndex
                      ? "w-6 bg-gold"
                      : "w-[7px] bg-line-strong hover:bg-brown/60"
                  }
                `}
              />
            ))}
          </div>

          <span className="font-heading text-sm tracking-wide text-espresso">
            {String(currentIndex + 1).padStart(2, "0")}
            {" / "}
            {String(totalPagesCalc).padStart(2, "0")}
          </span>
        </div>
      )}

      {/* Mobile pagination */}
      {isMobile && testimonials.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {testimonials.map((testimonial, index) => (
            <span
              key={testimonial.id}
              className={`
                h-[6px] transition-all duration-200
                ${
                  index === currentIndex
                    ? "w-5 bg-gold"
                    : "w-[6px] bg-line-strong"
                }
              `}
            />
          ))}
        </div>
      )}
      <Lightbox
        isOpen={isLightboxOpen}
        testimonials={testimonials}
        initialIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </div>
  );
}