import Image from 'next/image';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { type Product, priceLabel, platformLabel } from '@/content/products';
import { plain } from './Accent';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const free = product.price.type === 'free';
  return (
    <Link href={`/products/${product.slug}`} className="reveal block rounded-[28px] focus-visible:outline-offset-4" style={{ ['--i' as string]: index }}>
      <article className="card product-card flex h-full flex-col p-7">
        <div className="flex items-start justify-between gap-4">
          <span className="icon-box pc-icon h-16 w-16 overflow-hidden rounded-2xl p-0">
            <Image sizes="64px" src={product.media.icon} alt="" width={64} height={64} className="h-16 w-16 object-cover" />
          </span>
          <div className="flex flex-wrap justify-end gap-2">
            <span className="badge badge-line">{platformLabel[product.platform]}</span>
            <span className={`badge ${free ? 'badge-green' : 'badge-tint'}`}>{priceLabel(product)}</span>
          </div>
        </div>
        <h3 className="pc-title t-3 mt-6 text-[26px]">{product.name}</h3>
        <p className="pc-muted mt-2 text-muted">{plain(product.summary)}</p>
        <ul className="mt-5 grid gap-2 text-[15px]">
          {product.features.slice(0, 3).map((f) => (
            <li key={f.title} className="flex items-start gap-2.5">
              <Check className="check mt-0.5 h-5 w-5 flex-none text-purple" aria-hidden="true" />
              {f.title}
            </li>
          ))}
        </ul>
        <span className="pc-link link mt-auto inline-flex items-center gap-1.5 pt-7">
          View plugin <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </article>
    </Link>
  );
}
