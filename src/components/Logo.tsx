import Link from 'next/link';

/** Placeholder wordmark until the real Workflow Labs logo is supplied (see TODO-OWNER.md). */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 font-head text-[21px] font-bold tracking-[-0.03em] text-ink ${className}`} aria-label="Workflow Labs home">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny SVG mark */}
      <img src="/brand/mark.svg" alt="" width={32} height={32} className="h-8 w-8" />
      <span>
        Workflow <span className="accent">Labs</span>
      </span>
    </Link>
  );
}
