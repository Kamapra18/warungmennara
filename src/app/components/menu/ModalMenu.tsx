'use client';

import Image from 'next/image';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { FaChevronLeft, FaChevronRight, FaTimes, FaWhatsapp } from 'react-icons/fa';

import { formatRupiah } from '@/lib/formatRupiah';
import { isSupabaseStorageUrl } from '@/lib/images';
import type { ProductWithRelations } from '@/lib/types';

import { Button } from '../ui/Button';
import { LabelFrame } from '../ui/LabelFrame';
import { PriceRow } from '../ui/PriceRow';
import {
  buildProductWaHref,
  getInitials,
  getProductGallery,
  getProductNumericPriceLabel,
  type ProductGalleryImage,
} from './product-utils';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalMenuProps {
  product: ProductWithRelations;
  waMessageTemplate: string;
  waNumber: string;
  returnFocusTo: HTMLButtonElement | null;
  onClosed: () => void;
}

export default function ModalMenu({
  product,
  waMessageTemplate,
  waNumber,
  returnFocusTo,
  onClosed,
}: ModalMenuProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousOverflowRef = useRef<string | null>(null);
  const closingRef = useRef(false);
  const returnFocusRef = useRef(returnFocusTo);
  const onClosedRef = useRef(onClosed);

  const [closing, setClosing] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.product_variants[0]?.id ?? null,
  );

  returnFocusRef.current = returnFocusTo;
  onClosedRef.current = onClosed;

  const titleId = useId();
  const variantGroupName = useId().replace(/:/g, '');
  const selectedVariant =
    product.product_variants.find((variant) => variant.id === selectedVariantId) ?? null;
  const numericPrice =
    selectedVariant?.price != null
      ? formatRupiah(selectedVariant.price)
      : getProductNumericPriceLabel(product);
  const priceNote = numericPrice ? null : product.card_note?.trim() ?? null;
  const gallery = getProductGallery(product);
  const hasVariants = product.product_variants.length > 0;
  const waHref = buildProductWaHref({
    product,
    template: waMessageTemplate,
    variant: selectedVariant,
    waNumber,
  });

  const unlockScroll = useCallback(() => {
    if (previousOverflowRef.current === null) {
      return;
    }

    document.body.style.overflow = previousOverflowRef.current;
    previousOverflowRef.current = null;
  }, []);

  useEffect(() => {
    if (previousOverflowRef.current === null) {
      previousOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }

    return unlockScroll;
  }, [unlockScroll]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  const requestClose = useCallback(() => {
    if (closingRef.current) {
      return;
    }

    closingRef.current = true;
    setClosing(true);
    unlockScroll();
    returnFocusRef.current?.focus({ preventScroll: true });
  }, [unlockScroll]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (closingRef.current) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const panel = panelRef.current;
      if (!panel) {
        return;
      }

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.tabIndex !== -1 && element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const activeIsPanel = active === panel;

      if (event.shiftKey) {
        if (active === first || activeIsPanel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || activeIsPanel || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [requestClose]);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const panel = panelRef.current;
      if (!overlay || !panel) {
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.set([overlay, panel], { autoAlpha: 1, y: 0, scale: 1 });
        return;
      }

      const isMobile = window.matchMedia('(max-width: 639px)').matches;
      gsap.fromTo(
        overlay,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2, ease: 'power2.out' },
      );
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: isMobile ? 32 : 12, scale: isMobile ? 1 : 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: 'power2.out' },
      );
    },
    { scope: overlayRef },
  );

  useGSAP(
    () => {
      if (!closing) {
        return;
      }

      const overlay = overlayRef.current;
      const panel = panelRef.current;
      if (!overlay || !panel) {
        onClosedRef.current();
        return;
      }

      gsap.killTweensOf([overlay, panel]);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onClosedRef.current();
        return;
      }

      gsap
        .timeline({ onComplete: () => onClosedRef.current() })
        .to(
          panel,
          { autoAlpha: 0, y: 16, scale: 0.98, duration: 0.18, ease: 'power2.in' },
          0,
        )
        .to(overlay, { autoAlpha: 0, duration: 0.18, ease: 'power2.in' }, 0);
    },
    { dependencies: [closing], scope: overlayRef },
  );

  return (
    <div
      ref={overlayRef}
      role="presentation"
      aria-hidden={closing || undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-espresso/60 p-0 sm:items-center sm:p-4"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        inert={closing}
        onClick={(event) => event.stopPropagation()}
        className={`relative w-full sm:max-w-[520px] ${closing ? 'pointer-events-none' : ''}`}
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label="Tutup detail produk"
          onClick={requestClose}
          className="absolute right-2 top-2 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-line bg-paper text-espresso transition-colors duration-200 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso motion-reduce:transition-none"
        >
          <FaTimes aria-hidden="true" className="h-4 w-4" />
        </button>

        <LabelFrame
          surface="paper"
          className="max-h-[90dvh] w-full overflow-y-auto shadow-[0_24px_80px_-40px_rgba(59,36,24,0.55)]"
          innerClassName="p-4 pt-14 sm:p-5 sm:pt-14"
        >
          <ProductGallery images={gallery} productName={product.name} />

          <p className="mt-4 text-xs font-medium uppercase tracking-[0.12em] text-brown">
            Detail produk
          </p>
          <h2
            id={titleId}
            className="mt-1 font-heading text-3xl leading-[1.05] tracking-[0.5px] text-espresso sm:text-4xl"
          >
            {product.name}
          </h2>

          {numericPrice ? (
            <PriceRow
              className="mt-3"
              label="Harga"
              value={numericPrice}
              labelClassName="text-sm"
              valueClassName="text-sm"
            />
          ) : null}

          {priceNote ? (
            <p className="mt-3 text-sm leading-snug text-ink-soft">{priceNote}</p>
          ) : null}

          {product.description ? (
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              {product.description}
            </p>
          ) : null}

          {hasVariants ? (
            <fieldset className="mt-5">
              <legend className="text-sm font-medium text-espresso">Pilih varian</legend>
              <div className="mt-2 border-y border-line/70">
                {product.product_variants.map((variant) => {
                  const selected = selectedVariantId === variant.id;

                  return (
                    <label
                      key={variant.id}
                      className="flex min-h-11 cursor-pointer items-center gap-3 border-b border-line/70 px-1 py-1.5 transition-colors duration-200 last:border-b-0 hover:bg-cream/60 has-[:checked]:bg-cream/70 motion-reduce:transition-none"
                    >
                      <input
                        type="radio"
                        name={variantGroupName}
                        value={variant.id}
                        checked={selected}
                        onChange={() => setSelectedVariantId(variant.id)}
                        className="h-4 w-4 shrink-0 cursor-pointer accent-brown focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                      />
                      {variant.price != null ? (
                        <PriceRow
                          className="flex-1"
                          label={variant.name}
                          value={formatRupiah(variant.price)}
                          labelClassName="text-sm"
                          valueClassName="text-sm"
                        />
                      ) : (
                        <span className="flex-1 text-sm text-espresso">{variant.name}</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          {waHref ? (
            <Button
              variant="whatsapp"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 w-full cursor-pointer"
            >
              <FaWhatsapp aria-hidden="true" className="h-4 w-4" />
              Pesan via WhatsApp
            </Button>
          ) : (
            <p className="mt-5 text-sm leading-snug text-ink-soft">
              Nomor WhatsApp belum tersedia.
            </p>
          )}
        </LabelFrame>
      </div>
    </div>
  );
}

function ProductGallery({
  images,
  productName,
}: {
  images: ProductGalleryImage[];
  productName: string;
}) {
  const [index, setIndex] = useState(0);
  const imageLayerRef = useRef<HTMLDivElement>(null);
  const image = images[index] ?? images[0];

  useGSAP(
    () => {
      if (!imageLayerRef.current) {
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      gsap.fromTo(
        imageLayerRef.current,
        { opacity: 0.65 },
        { opacity: 1, duration: 0.2, ease: 'power1.out' },
      );
    },
    { dependencies: [index], scope: imageLayerRef },
  );

  if (!image) {
    return (
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-sand">
        <span
          aria-hidden="true"
          className="font-heading text-5xl tracking-[0.5px] text-line-strong"
        >
          {getInitials(productName)}
        </span>
      </div>
    );
  }

  const previous = () =>
    setIndex((current) => (current - 1 + images.length) % images.length);
  const next = () => setIndex((current) => (current + 1) % images.length);

  return (
    <div className="relative" role="group" aria-label="Galeri produk">
      <div className="relative aspect-square overflow-hidden rounded-md bg-cream">
        <div ref={imageLayerRef} className="absolute inset-0">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 639px) 100vw, 520px"
            unoptimized={isSupabaseStorageUrl(image.src)}
            className="object-contain"
          />
        </div>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Gambar sebelumnya"
              onClick={previous}
              className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-line bg-paper text-espresso transition-colors duration-200 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso motion-reduce:transition-none"
            >
              <FaChevronLeft aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Gambar berikutnya"
              onClick={next}
              className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-line bg-paper text-espresso transition-colors duration-200 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso motion-reduce:transition-none"
            >
              <FaChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="mt-2 flex items-center justify-center">
          {images.map((item, itemIndex) => (
            <button
              key={`${item.src}-${itemIndex}`}
              type="button"
              aria-label={`Lihat gambar ${itemIndex + 1}`}
              aria-current={itemIndex === index ? 'true' : undefined}
              onClick={() => setIndex(itemIndex)}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
                  itemIndex === index ? 'bg-espresso' : 'bg-line-strong'
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
