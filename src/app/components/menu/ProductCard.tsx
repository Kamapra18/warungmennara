'use client';

import Image from 'next/image';

import { isSupabaseStorageUrl } from '@/lib/images';
import type { ProductWithRelations } from '@/lib/types';

import { LabelFrame } from '../ui/LabelFrame';
import { PriceRow } from '../ui/PriceRow';
import { getInitials, getProductNumericPriceLabel } from './product-utils';

interface ProductCardProps {
  product: ProductWithRelations;
  onOpen: (product: ProductWithRelations, trigger: HTMLButtonElement) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const numericPrice = getProductNumericPriceLabel(product);
  const note = numericPrice ? null : product.card_note?.trim() ?? null;
  const variantCount = product.product_variants.length;

  return (
    <article className="group relative h-full min-w-0 transition-transform duration-200 hover:-translate-y-1 has-[button:active]:translate-y-px motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:has-[button:active]:translate-y-0">
      <LabelFrame
        surface="paper"
        className="h-full border-brown transition-colors duration-200 group-hover:border-espresso group-focus-within:border-espresso motion-reduce:transition-none"
        innerClassName="flex h-full flex-col border-brown p-3 transition-colors duration-200 group-hover:border-espresso group-focus-within:border-espresso motion-reduce:transition-none sm:p-4"
      >
        <div className="relative aspect-square overflow-hidden rounded-md bg-cream">
          {product.thumbnail_url ? (
            <Image
              src={product.thumbnail_url}
              alt={product.name}
              fill
              sizes="(max-width: 639px) 50vw, (max-width: 1279px) 33vw, 25vw"
              unoptimized={isSupabaseStorageUrl(product.thumbnail_url)}
              className="object-contain"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full items-center justify-center bg-sand font-heading text-3xl tracking-[0.5px] text-line-strong"
            >
              {getInitials(product.name)}
            </div>
          )}

          {product.size_label ? (
            <span className="pointer-events-none absolute left-2 top-2 z-20 rounded border-[1.5px] border-brown bg-cream px-2 py-1 text-xs font-medium leading-none text-espresso">
              {product.size_label}
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex flex-1 flex-col">
          <h3 className="font-heading text-xl leading-[1.05] tracking-[0.4px] text-espresso md:text-[22px]">
            {product.name}
          </h3>

          {product.description ? (
            <p className="mt-2 line-clamp-2 text-sm leading-snug text-ink-soft">
              {product.description}
            </p>
          ) : null}

          {variantCount > 0 ? (
            <p className="mt-3 text-sm leading-snug text-ink-soft">
              {variantCount} pilihan varian
            </p>
          ) : null}

          {numericPrice ? (
            <PriceRow
              className="mt-4"
              label={<span className="hidden sm:inline">Harga</span>}
              value={numericPrice}
              labelClassName="text-sm"
              valueClassName="text-sm"
            />
          ) : note ? (
            <p className="mt-4 text-sm leading-snug text-ink-soft">{note}</p>
          ) : null}

          <div className="mt-auto pt-4">
            <span
              aria-hidden="true"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-brown px-4 py-2.5 text-sm font-medium text-paper transition-colors duration-200 group-hover:bg-espresso motion-reduce:transition-none"
            >
              Order now
            </span>
          </div>
        </div>
      </LabelFrame>

      <button
        type="button"
        aria-label={`Lihat detail ${product.name}`}
        onClick={(event) => onOpen(product, event.currentTarget)}
        className="absolute inset-0 z-10 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
      />
    </article>
  );
}
