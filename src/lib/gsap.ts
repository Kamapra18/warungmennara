'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export const GSAP_MEDIA = {
  motionSafe: '(prefers-reduced-motion: no-preference)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  mobile: '(max-width: 767px)',
  desktop: '(min-width: 768px)',
  finePointer: '(pointer: fine)',
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(GSAP_MEDIA.reducedMotion).matches;
}

export function scheduleScrollTriggerRefresh(): () => void {
  if (typeof window === 'undefined') return () => {};
  const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => window.cancelAnimationFrame(frame);
}

export { gsap, ScrollTrigger, useGSAP };
