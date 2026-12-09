import { useEffect } from 'react';

/**
 * Coordinates delegated 1px pointer-tracked border light on .spotlight-surface cards
 * across sections without attaching per-card listeners.
 */
export function useInteractiveChrome(routeKey: string) {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsHover = window.matchMedia('(hover: hover)').matches;
    if (!supportsHover || reducedMotion) return;

    let rafId = 0;
    let activeCard: HTMLElement | null = null;
    let lastX = 0;
    let lastY = 0;

    const flushPointer = () => {
      rafId = 0;
      if (!activeCard) return;
      const rect = activeCard.getBoundingClientRect();
      activeCard.style.setProperty('--mx', `${lastX - rect.left}px`);
      activeCard.style.setProperty('--my', `${lastY - rect.top}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('.spotlight-surface');
      if (activeCard && activeCard !== target) {
        activeCard.removeAttribute('data-spotlight-active');
      }
      activeCard = target ?? null;
      if (!activeCard) return;

      activeCard.setAttribute('data-spotlight-active', 'true');
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flushPointer);
      }
    };

    const handlePointerLeave = () => {
      if (activeCard) {
        activeCard.removeAttribute('data-spotlight-active');
        activeCard = null;
      }
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [routeKey]);
}
