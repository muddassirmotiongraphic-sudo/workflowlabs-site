'use client';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type Img = { src: string; alt: string };

/** 16:9 carousel with arrows, dots, keyboard and swipe; click opens a lightbox. */
export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState(false);
  const startX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback((d: number) => setI((v) => (v + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!box) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBox(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box, go]);

  if (!images.length) return null;
  return (
    <div role="region" aria-roledescription="carousel" aria-label={`${name} screenshots`} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div
        className="card relative overflow-hidden rounded-[24px] p-0"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => { if (startX.current != null && Math.abs(e.clientX - startX.current) > 40) go(e.clientX < startX.current ? 1 : -1); startX.current = null; }}
      >
        <div className="gallery-track" style={{ transform: `translateX(-${i * 100}%)` }}>
          {images.map((img, n) => (
            <button key={img.src} className="block aspect-video w-full cursor-zoom-in" onClick={() => setBox(true)} aria-label={`Open image ${n + 1} of ${images.length}: ${img.alt}`} tabIndex={n === i ? 0 : -1} aria-hidden={n !== i}>
              <Image sizes="(min-width: 1280px) 1200px, 100vw" src={img.src} alt={img.alt} width={1920} height={1080} priority={n === 0} className="h-full w-full object-cover" draggable={false} />
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button className="glass absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-ink hover:text-purple" onClick={() => go(-1)} aria-label="Previous image"><ChevronLeft aria-hidden="true" /></button>
            <button className="glass absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full text-ink hover:text-purple" onClick={() => go(1)} aria-label="Next image"><ChevronRight aria-hidden="true" /></button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {images.map((img, n) => (
            <button key={img.src} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i} className="grid h-11 w-8 place-items-center">
              <span className={`block h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-purple' : 'w-2.5 bg-[#d9d1f2]'}`} />
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">Image {i + 1} of {images.length}: {images[i].alt}</p>
      {box && (
        <div role="dialog" aria-modal="true" aria-label={images[i].alt} className="fixed inset-0 z-[60] grid place-items-center bg-[rgba(15,13,23,.85)] p-4 backdrop-blur-sm" onClick={() => setBox(false)}>
          <Image sizes="100vw" width={1920} height={1080} src={images[i].src} alt={images[i].alt} className="max-h-[88vh] w-auto max-w-full rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <button ref={closeRef} className="btn btn-white btn-sm absolute right-4 top-4" onClick={() => setBox(false)}><X className="h-4 w-4" aria-hidden="true" />Close</button>
          {images.length > 1 && (
            <>
              <button className="glass absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous image"><ChevronLeft aria-hidden="true" /></button>
              <button className="glass absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next image"><ChevronRight aria-hidden="true" /></button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
