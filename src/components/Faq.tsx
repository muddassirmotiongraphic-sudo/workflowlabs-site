'use client';
import { useId, useState } from 'react';
import { Plus } from 'lucide-react';

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="grid gap-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className={`card overflow-hidden transition-colors ${isOpen ? 'border-[rgba(109,40,255,.3)]' : ''}`}>
            <h3>
              <button
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-head text-lg font-bold tracking-tight hover:text-purple"
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {item.q}
                <Plus className={`h-5 w-5 flex-none text-purple transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true" />
              </button>
            </h3>
            <div id={`${base}-${i}`} role="region" hidden={!isOpen} className="px-6 pb-6 text-muted">{item.a}</div>
          </div>
        );
      })}
    </div>
  );
}
