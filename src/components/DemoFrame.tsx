'use client';
import { useEffect, useRef, useState } from 'react';
import { Maximize2, Play } from 'lucide-react';

/** Embeds a product's self-contained interactive demo page. Loads only when scrolled near, to keep pages fast. */
export function DemoFrame({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLoad(true); io.disconnect(); } }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box}>
      <div className="card overflow-hidden rounded-[28px] p-0 shadow-[var(--shadow-purple)]">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-soft px-5 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold"><span className="flex gap-1.5" aria-hidden="true"><i className="h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="h-3 w-3 rounded-full bg-[#febc2e]" /><i className="h-3 w-3 rounded-full bg-[#28c840]" /></span><span className="ml-2">{title}</span></span>
          <a href={src} target="_blank" rel="noopener" className="link inline-flex items-center gap-1.5 text-sm"><Maximize2 className="h-4 w-4" aria-hidden="true" />Open full screen</a>
        </div>
        <div className="relative h-[min(82vh,900px)] min-h-[560px] w-full bg-white">
          {load ? (
            <iframe src={src} title={title} className="absolute inset-0 h-full w-full border-0" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" />
          ) : (
            <button onClick={() => setLoad(true)} className="absolute inset-0 grid place-items-center text-purple" aria-label={`Load ${title}`}>
              <span className="grid h-20 w-20 place-items-center rounded-full gradient-fill text-white shadow-[var(--shadow-purple)]"><Play className="h-8 w-8" aria-hidden="true" /></span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
