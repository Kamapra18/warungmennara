'use client';

import { useId, useRef, useState } from 'react';

import { ScrollTrigger, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';
import type { Faq } from '@/lib/types';

interface FaqItemProps {
  faq: Faq;
  isOpen: boolean;
  onToggle: (id: string) => void;
}

export default function FaqItem({ faq, isOpen, onToggle }: FaqItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const verticalBarRef = useRef<HTMLSpanElement>(null);
  const [isVisible, setIsVisible] = useState(isOpen);

  const id = useId().replace(/:/g, '');
  const questionId = `${id}-question`;
  const answerId = `${id}-answer`;

  useGSAP(
    () => {
      const answer = answerRef.current;
      if (!answer) return;

      if (isOpen && !isVisible) {
        setIsVisible(true);
        return;
      }

      const reducedMotion = prefersReducedMotion();

      if (isOpen) {
        if (reducedMotion) {
          gsap.set(answer, { height: 'auto', autoAlpha: 1 });
          ScrollTrigger.refresh();
        } else {
          gsap.set(answer, { height: 0, autoAlpha: 0 });
          gsap.to(answer, {
            height: 'auto',
            autoAlpha: 1,
            duration: 0.3,
            ease: 'power2.out',
            onComplete: () => ScrollTrigger.refresh(),
          });
        }
      } else if (isVisible) {
        if (reducedMotion) {
          gsap.set(answer, { height: 0, autoAlpha: 0 });
          setIsVisible(false);
          ScrollTrigger.refresh();
        } else {
          gsap.to(answer, {
            height: 0,
            autoAlpha: 0,
            duration: 0.3,
            ease: 'power2.inOut',
            onComplete: () => {
              setIsVisible(false);
              ScrollTrigger.refresh();
            },
          });
        }
      }
    },
    { dependencies: [isOpen, isVisible], scope: itemRef },
  );

  useGSAP(
    () => {
      const icon = verticalBarRef.current;
      if (!icon) return;

      if (prefersReducedMotion()) {
        gsap.set(icon, { scaleY: isOpen ? 0 : 1 });
        return;
      }

      gsap.to(icon, {
        scaleY: isOpen ? 0 : 1,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    { dependencies: [isOpen], scope: itemRef },
  );

  return (
    <div
      ref={itemRef}
      data-faq-row
      className="border-b border-dotted border-brown/50 transition-colors duration-200 motion-reduce:transition-none [@media(hover:hover)]:hover:border-solid [@media(hover:hover)]:hover:border-brown"
    >
      <h3>
        <button
          id={questionId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={() => onToggle(faq.id)}
          className="group flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span className="min-w-0 break-words text-base font-medium leading-snug text-espresso transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)]:group-hover:translate-x-1">
            {faq.question}
          </span>

          <span aria-hidden="true" className="relative h-5 w-5 shrink-0">
            <span className="absolute left-[2px] top-[9px] h-[2px] w-4 rounded-full bg-brown" />
            <span
              ref={verticalBarRef}
              className="absolute left-[9px] top-[2px] h-4 w-[2px] origin-center rounded-full bg-brown"
            />
          </span>
        </button>
      </h3>

      <div
        id={answerId}
        ref={answerRef}
        role="region"
        aria-labelledby={questionId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        hidden={!isVisible}
        className="overflow-hidden"
      >
        <p className="max-w-[65ch] break-words pb-4 pr-8 text-base leading-relaxed text-ink-soft whitespace-pre-line">
          {faq.answer}
        </p>
      </div>
    </div>
  );
}
