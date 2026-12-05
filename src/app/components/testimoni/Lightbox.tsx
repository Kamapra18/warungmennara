"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type SyntheticEvent,
} from "react";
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
    if (!isOpen || !dialog) return;

    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    pageScrollYRef.current = window.scrollY;

    const track = document.querySelector<HTMLElement>(
      '[role="region"][aria-label="Galeri testimoni pelanggan"]',
    );
    if (track) {
      galleryScrollLeftRef.current = track.scrollLeft;
    }

    scrollbarWidthRef.current =
      window.innerWidth - document.documentElement.clientWidth;

    const previousBodyStyle = {
      overflow: document.body.style.overflow,
      paddingRight: document.body.style.paddingRight,
      scrollbarGutter: document.body.style.scrollbarGutter,
    };

    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidthRef.current}px`;
    document.body.style.scrollbarGutter = "stable";

    if (!dialog.open) {
      dialog.showModal();
    }

    const closeButton = dialog.querySelector<HTMLElement>(
      '[aria-label="Tutup lightbox"]',
    );
    closeButton?.focus();

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousBodyStyle.overflow;
      document.body.style.paddingRight = previousBodyStyle.paddingRight;
      document.body.style.scrollbarGutter = previousBodyStyle.scrollbarGutter;

      window.scrollTo(0, pageScrollYRef.current);

      if (track) {
        track.scrollLeft = galleryScrollLeftRef.current;
      }

      triggerRef.current?.focus();
      triggerRef.current = null;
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

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      onKeyDown={handleKeyDown}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-label="Tampilan penuh testimoni"
      aria-modal="true"
      className="fixed inset-0 z-50 m-0 max-h-none max-w-none border-none bg-transparent p-0"
      style={{ width: "100vw", height: "100vh" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-espresso/90 backdrop-blur-sm"
      />

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup lightbox"
        className="fixed right-4 top-4 z-30 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-paper text-espresso shadow-lg transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="pointer-events-none relative z-10 flex h-full w-full items-center justify-center p-4 pt-20 md:pt-4">
        {showNavigation && (
          <button
            type="button"
            onClick={() => onNavigate("prev")}
            aria-label="Testimoni sebelumnya"
            className="pointer-events-auto absolute left-2 top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-espresso/80 text-paper transition-colors hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:left-4 md:h-16 md:w-16"
          >
            <ChevronLeft className="h-8 w-8" aria-hidden="true" />
          </button>
        )}

        <div className="pointer-events-auto relative flex h-[78svh] max-h-[78svh] w-full max-w-4xl items-center justify-center md:h-[85svh] md:max-h-[85svh]">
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

        {showNavigation && (
          <button
            type="button"
            onClick={() => onNavigate("next")}
            aria-label="Testimoni selanjutnya"
            className="pointer-events-auto absolute right-2 top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-espresso/80 text-paper transition-colors hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:right-4 md:h-16 md:w-16"
          >
            <ChevronRight className="h-8 w-8" aria-hidden="true" />
          </button>
        )}

        <div className="pointer-events-none absolute bottom-4 left-1/2 w-full max-w-4xl -translate-x-1/2 px-4 text-center md:bottom-6">
          <p className="mb-1 font-heading text-base text-paper/80">
            {String(currentIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </p>
          {current.caption && (
            <p className="mx-auto max-w-2xl text-sm text-paper/60">
              {current.caption}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
