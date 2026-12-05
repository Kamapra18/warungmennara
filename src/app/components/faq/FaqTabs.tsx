'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';

import {
  GSAP_MEDIA,
  ScrollTrigger,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/gsap';
import type { Faq, FaqCategory } from '@/lib/types';

import { SectionHeader } from '../ui/SectionHeader';
import FaqItem from './FaqItem';

export interface FaqGroup {
  category: FaqCategory;
  items: Faq[];
}

interface FaqTabsProps {
  title: string;
  groups: FaqGroup[];
}

const INDICATOR_BASE_WIDTH = 100;
const ALLOW_MULTIPLE_OPEN = false;

export default function FaqTabs({ title, groups }: FaqTabsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const panelViewportRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const transitioningRef = useRef(false);
  const firstIndicatorRunRef = useRef(true);

  const initialCategory = groups[0].category;
  const categories = groups.map((group) => group.category);
  const [activeCategory, setActiveCategory] = useState<FaqCategory>(initialCategory);
  const [previousCategory, setPreviousCategory] = useState<FaqCategory | null>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const activeCategoryRef = useRef(activeCategory);
  activeCategoryRef.current = activeCategory;

  const idPrefix = useId().replace(/:/g, '');
  const tabId = (category: FaqCategory) => `${idPrefix}-tab-${category.toLowerCase()}`;
  const panelId = (category: FaqCategory) => `${idPrefix}-panel-${category.toLowerCase()}`;

  const { contextSafe } = useGSAP({ scope: rootRef });

  const toggleFaq = useCallback((id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!ALLOW_MULTIPLE_OPEN) {
          next.clear();
        }
        next.add(id);
      }

      return next;
    });
  }, []);

  const updateIndicator = useMemo(
    () =>
      contextSafe((immediate = false) => {
        const list = tabListRef.current;
        const indicator = indicatorRef.current;
        const tab = tabRefs.current[activeCategoryRef.current];

        if (!list || !indicator || !tab) return;

        const x = tab.offsetLeft;
        const scaleX = tab.offsetWidth / INDICATOR_BASE_WIDTH;
        const duration = immediate || prefersReducedMotion() ? 0 : 0.3;

        if (duration === 0) {
          gsap.set(indicator, { x, scaleX, autoAlpha: 1 });
          return;
        }

        gsap.to(indicator, {
          x,
          scaleX,
          autoAlpha: 1,
          duration,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }),
    [contextSafe],
  );

  useEffect(() => {
    let cancelled = false;

    const onResize = () => updateIndicator(true);

    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => {
      if (!cancelled) updateIndicator(true);
    });

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
  }, [updateIndicator]);

  const activateCategory = (nextCategory: FaqCategory) => {
    const currentCategory = activeCategoryRef.current;

    if (nextCategory === currentCategory || transitioningRef.current) {
      return false;
    }

    setOpenIds(new Set());

    if (prefersReducedMotion()) {
      setActiveCategory(nextCategory);
      return true;
    }

    const viewport = panelViewportRef.current;
    if (viewport) {
      viewport.style.height = `${viewport.offsetHeight}px`;
      viewport.style.overflow = 'hidden';
    }

    transitioningRef.current = true;
    setPreviousCategory(currentCategory);
    setActiveCategory(nextCategory);

    return true;
  };

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    category: FaqCategory,
  ) => {
    const currentIndex = categories.indexOf(category);
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % categories.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + categories.length) % categories.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = categories.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    const nextCategory = categories[nextIndex];

    if (activateCategory(nextCategory)) {
      tabRefs.current[nextCategory]?.focus();
    }
  };

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add(GSAP_MEDIA.motionSafe, () => {
        const root = rootRef.current;
        if (!root) return;

        const rows = root.querySelectorAll<HTMLElement>(
          `[data-faq-panel="${initialCategory}"] [data-faq-row]`,
        );

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            once: true,
          },
        });

        timeline
          .from('[data-faq-reveal="title"]', {
            autoAlpha: 0,
            y: 12,
            duration: 0.4,
            ease: 'power2.out',
          })
          .from(
            '[data-faq-reveal="tabs"]',
            { autoAlpha: 0, y: 12, duration: 0.4, ease: 'power2.out' },
            0.15,
          )
          .from(
            rows,
            {
              autoAlpha: 0,
              y: 12,
              duration: 0.35,
              stagger: 0.06,
              ease: 'power2.out',
            },
            0.3,
          );

        return () => timeline.kill();
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      updateIndicator(firstIndicatorRunRef.current);
      firstIndicatorRunRef.current = false;
    },
    { dependencies: [activeCategory], scope: rootRef },
  );

  useGSAP(
    () => {
      if (!previousCategory) return;

      const root = rootRef.current;
      const viewport = panelViewportRef.current;
      const activePanel = root?.querySelector<HTMLElement>(
        `[data-faq-panel="${activeCategory}"]`,
      );
      const previousPanel = root?.querySelector<HTMLElement>(
        `[data-faq-panel="${previousCategory}"]`,
      );

      if (!viewport || !activePanel || !previousPanel) {
        transitioningRef.current = false;
        setPreviousCategory(null);
        if (viewport) {
          gsap.set(viewport, { clearProps: 'height,overflow' });
        }
        return;
      }

      const targetHeight = activePanel.offsetHeight;
      const rows = activePanel.querySelectorAll<HTMLElement>('[data-faq-row]');

      const timeline = gsap.timeline({
        onComplete: () => {
          gsap.set(viewport, { clearProps: 'height,overflow' });
          transitioningRef.current = false;
          setPreviousCategory(null);
          ScrollTrigger.refresh();
        },
      });

      timeline
        .to(previousPanel, {
          autoAlpha: 0,
          y: -4,
          duration: 0.15,
          ease: 'power2.in',
        }, 0)
        .to(viewport, {
          height: targetHeight,
          duration: 0.3,
          ease: 'power2.out',
        }, 0)
        .fromTo(
          rows,
          { autoAlpha: 0, y: 6 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.25,
            stagger: 0.04,
            ease: 'power2.out',
          },
          0.05,
        );

      return () => {
        timeline.kill();
        gsap.set(viewport, { clearProps: 'height,overflow' });
      };
    },
    { dependencies: [activeCategory, previousCategory], scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <div data-faq-reveal="title">
        <SectionHeader title={title} className="mb-6 md:mb-8" />
      </div>

      <div data-faq-reveal="tabs" className="relative">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Kategori FAQ"
          aria-orientation="horizontal"
          className="relative flex w-full border-b border-line-strong"
        >
          {groups.map(({ category }) => {
            const isActive = category === activeCategory;

            return (
              <button
                key={category}
                ref={(node) => {
                  tabRefs.current[category] = node;
                }}
                id={tabId(category)}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={panelId(category)}
                tabIndex={isActive ? 0 : -1}
                onClick={() => activateCategory(category)}
                onKeyDown={(event) => handleTabKeyDown(event, category)}
                className={`min-h-11 flex-1 whitespace-nowrap rounded-t-md px-2 py-3 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  isActive
                    ? 'text-brown'
                    : 'text-ink-soft hover:bg-cream/60 hover:text-espresso'
                }`}
              >
                {category}
              </button>
            );
          })}

          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-[100px] origin-left scale-x-0 bg-gold"
          />
        </div>
      </div>

      <div ref={panelViewportRef} className="relative mt-6">
        {groups.map(({ category, items }) => {
          const isActive = category === activeCategory;
          const isPrevious = category === previousCategory;

          return (
            <div
              key={category}
              id={panelId(category)}
              role="tabpanel"
              aria-labelledby={tabId(category)}
              aria-hidden={!isActive}
              inert={!isActive}
              tabIndex={isActive ? 0 : -1}
              hidden={!isActive && !isPrevious}
              data-faq-panel={category}
              className={isPrevious ? 'pointer-events-none absolute inset-x-0 top-0' : undefined}
            >
              {items.map((faq) => (
                <FaqItem
                  key={faq.id}
                  faq={faq}
                  isOpen={openIds.has(faq.id)}
                  onToggle={toggleFaq}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
