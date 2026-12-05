"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { isSupabaseStorageUrl } from "@/lib/images";
import type { Testimonial } from "@/lib/types";

interface LightboxProps {
  isOpen: boolean;
  testimonials: Testimonial[];
  initialIndex: number;
  onClose: () => void;
  onNavigate: (direction: "prev" | "next") => void;
}

export default function Lightbox({
  isOpen,
  testimonials,
  initialIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const scrollbarWidthRef = useRef(0);
  const pageScrollYRef = useRef(0);
  const galleryScrollLeftRef = useRef(0);

  const total = testimonials.length;
  const current = testimonials[currentIndex];
  const showNavigation = total > 1;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && dialog) {
      // Store trigger element for focus return
      triggerRef.current = document.activeElement as HTMLElement;

      // Store page scroll position
      pageScrollYRef.current = window.scrollY;

      // Store gallery scroll position
      const track = document.querySelector('[role="region"][aria-label="Galeri testimoni pelanggan"]');
      if (track) {
        galleryScrollLeftRef.current = track.scrollLeft;
      }

      // Calculate scrollbar width to prevent layout shift
      scrollbarWidthRef.current = window.innerWidth - document.documentElement.clientWidth;

      // Lock body scroll
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidthRef.current}px`;
      document.body.style.scrollbarGutter = "stable";

      // Show modal
      dialog.showModal();

      // Focus management - focus close button initially
      const closeBtn = dialog.querySelector('[aria-label="Tutup lightbox"]') as HTMLElement;
      closeBtn?.focus();
    } else if (!isOpen && dialog) {
      // Hide modal
      dialog.close();

      // Restore body scroll
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      document.body.style.scrollbarGutter = "";

      // Restore page scroll position
      window.scrollTo(0, pageScrollYRef.current);

      // Restore gallery scroll position
      const track = document.querySelector('[role="region"][aria-label="Galeri testimoni pelanggan"]');
      if (track) {
        track.scrollLeft = galleryScrollLeftRef.current;
      }

      // Return focus to trigger card
      triggerRef.current?.focus();
      triggerRef.current = null;
    }

    return () => {
      if (dialog?.open) {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
        document.body.style.scrollbarGutter = "";
        window.scrollTo(0, pageScrollYRef.current);
        const track = document.querySelector('[role="region"][aria-label="Galeri testimoni pelanggan"]');
        if (track) track.scrollLeft = galleryScrollLeftRef.current;
        triggerRef.current?.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onNavigate("prev");
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      onNavigate("next");
      return;
    }

    // Trap focus inside dialog
    if (e.key === "Tab") {
      const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements || focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    // Only close if clicking directly on the dialog (backdrop), not on content
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      onKeyDown={handleKeyDown}
      onClick={handleBackdropClick}
      aria-label="Tampilan penuh testimoni"
      className="fixed inset-0 z-50 m-0 border-none bg-transparent p-0 max-w-none max-h-none"
      style={{ width: "100vw", height: "100vh" }}
    >
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-espresso/90 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* Lightbox content */}
      <div className="relative flex h-full w-full items-center justify-center p-4">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup lightbox"
          className="absolute -top-12 right-0 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-espresso/80 text-paper transition-colors hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:-top-14 md:right-4"
        >
          <X className="h-6 w-6" aria-hidden="true" />
        </button>

        {/* Navigation prev */}
        {showNavigation && (
          <button
            type="button"
            onClick={() => onNavigate("prev")}
            aria-label="Testimoni sebelumnya"
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-espresso/80 text-paper transition-colors hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:left-4 md:h-16 md:w-16"
          >
            <ChevronLeft className="h-8 w-8" aria-hidden="true" />
          </button>
        )}

        {/* Image container */}
        <div className="relative flex-1 w-full max-w-4xl flex items-center justify-center">
          <div className="relative w-full h-[85svh] max-h-[85svh] overflow-hidden">
            <Image
              src={current.image_url}
              alt={current.caption || "Testimoni pelanggan Warung Mennara"}
              fill
              sizes="100vw"
              unoptimized={isSupabaseStorageUrl(current.image_url)}
              className="object-contain"
              priority
            />
          </div>
        </div>

        {/* Navigation next */}
        {showNavigation && (
          <button
            type="button"
            onClick={() => onNavigate("next")}
            aria-label="Testimoni selanjutnya"
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-espresso/80 text-paper transition-colors hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:right-4 md:h-16 md:w-16"
          >
            <ChevronRight className="h-8 w-8" aria-hidden="true" />
          </button>
        )}

        {/* Counter and caption */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 text-center md:bottom-6">
          <p className="font-heading text-base text-paper/80 mb-1">
            {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          {current.caption && (
            <p className="text-sm text-paper/60 max-w-2xl mx-auto">
              {current.caption}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}