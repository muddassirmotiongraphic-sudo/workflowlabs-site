'use client';
import { useEffect, useRef } from 'react';

/** Thick purple curve that draws itself when it scrolls into view. */
export function Ribbon({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('drawn'); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className={`ribbon pointer-events-none absolute ${className}`} viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ribbon-gradient" x1="0" x2="1">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#6d28ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f0abfc" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path pathLength={1} d="M-60 470 C 260 300, 470 560, 760 400 S 1200 120, 1520 260" />
    </svg>
  );
}
