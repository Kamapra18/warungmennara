'use client';

import { useRef, useState } from 'react';

import type { ProductWithRelations } from '@/lib/types';

import ModalMenu from './ModalMenu';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: ProductWithRelations[];
  waMessageTemplate: string;
  waNumber: string;
}

export default function ProductGrid({
  products,
  waMessageTemplate,
  waNumber,
}: ProductGridProps) {
  const [activeProduct, setActiveProduct] = useState<ProductWithRelations | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const openProduct = (product: ProductWithRelations, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setActiveProduct(product);
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onOpen={openProduct} />
        ))}
      </div>

      {activeProduct ? (
        <ModalMenu
          key={activeProduct.id}
          product={activeProduct}
          waMessageTemplate={waMessageTemplate}
          waNumber={waNumber}
          returnFocusTo={triggerRef.current}
          onClosed={() => setActiveProduct(null)}
        />
      ) : null}
    </>
  );
}
