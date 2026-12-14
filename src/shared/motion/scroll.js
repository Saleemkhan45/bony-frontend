import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) {
      return undefined;
    }
    const handleChange = () => setReduced(query.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}

// One shared rAF loop for every scroll-driven element on the page.
const subscribers = new Set();
let frameId = 0;
let listening = false;

function runFrame() {
  frameId = 0;
  subscribers.forEach((callback) => callback());
}

function requestFrame() {
  if (!frameId) {
    frameId = window.requestAnimationFrame(runFrame);
  }
}

function subscribe(callback) {
  subscribers.add(callback);
  if (!listening) {
    window.addEventListener('scroll', requestFrame, { passive: true });
    window.addEventListener('resize', requestFrame);
    listening = true;
  }
  requestFrame();
  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0 && listening) {
      window.removeEventListener('scroll', requestFrame);
      window.removeEventListener('resize', requestFrame);
      listening = false;
    }
  };
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * Writes scroll progress (0 → 1) into the CSS variable `--p` on the element, without re-rendering.
 *  mode "pin":     0 when the element's top reaches the viewport top, 1 when its bottom reaches the viewport bottom
 *                  (use on a tall wrapper holding a `position: sticky` child).
 *  mode "through": 0 when the element enters at the bottom, 1 when it leaves at the top.
 *  mode "enter":   0 when the element enters at the bottom, 1 when its top reaches the viewport's middle.
 *  mode "exit":    0 while the element's top is at or below the viewport top, 1 once it has fully scrolled away.
 * Reduced motion pins the value to `reducedValue` so layouts settle in their finished state.
 */
export function useScrollProgress({ mode = 'through', reducedValue = 1, onProgress } = {}) {
  const ref = useRef(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }

    if (prefersReducedMotion()) {
      element.style.setProperty('--p', String(reducedValue));
      onProgressRef.current?.(reducedValue);
      return undefined;
    }

    let last = -1;
    return subscribe(() => {
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      let progress;

      if (mode === 'pin') {
        progress = clamp01(-rect.top / Math.max(1, rect.height - viewport));
      } else if (mode === 'exit') {
        progress = clamp01(-rect.top / Math.max(1, rect.height));
      } else if (mode === 'enter') {
        progress = clamp01((viewport - rect.top) / (viewport * 0.5));
      } else {
        progress = clamp01((viewport - rect.top) / (viewport + rect.height));
      }

      if (Math.abs(progress - last) > 0.0005) {
        last = progress;
        element.style.setProperty('--p', progress.toFixed(4));
        onProgressRef.current?.(progress);
      }
    });
  }, [mode, reducedValue]);

  return ref;
}

/** Page-level scroll progress written to `--page-p` on <html>, for the top progress bar. */
export function usePageScrollProgress() {
  useEffect(() => {
    const root = document.documentElement;
    const unsubscribe = subscribe(() => {
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty('--page-p', clamp01(window.scrollY / max).toFixed(4));
    });
    return () => {
      unsubscribe();
      root.style.removeProperty('--page-p');
    };
  }, []);
}
