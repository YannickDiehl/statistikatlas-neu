// Breite des Platzes für ein Bild: Das SVG wird für jede Breite neu gezeichnet (viewBox = Pixel), so bleibt die Schrift überall gleich groß.
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

/**
 * Misst die Breite eines Elements und folgt Größenänderungen (Handy, geteiltes Journal, Vollbild).
 * @returns `[ref, breite]`: `ref` an das umgebende `div`, `breite` in CSS-Pixeln (0 bis zur ersten Messung).
 * @example const [ref, W] = useBreite(); return <div ref={ref}>{W ? <svg width={W} viewBox={`0 0 ${W} 200`}>…</svg> : null}</div>;
 */
export function useBreite(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    setW(Math.round(el.getBoundingClientRect().width));
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}
