'use client';
import Link from 'next/link';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="flex min-h-[80svh] items-center pt-32 pb-20">
      <div className="container-x text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="t-1 mt-5">That didn&apos;t <span className="accent">work</span>.</h1>
        <p className="lede mx-auto mt-5 max-w-lg">Please try again. If it keeps happening, email hello@workflowlabs.store.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3"><button onClick={reset} className="btn btn-primary btn-lg">Try again</button><Link href="/" className="btn btn-outline btn-lg">Back home</Link></div>
      </div>
    </section>
  );
}
