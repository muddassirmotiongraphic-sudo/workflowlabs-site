import Link from 'next/link';
import type { Product } from '@/content/products';
import { accessAction } from '@/lib/access';
import { getSessionUser, toViewer } from '@/lib/viewer';
import { BuyButton, DownloadButton, ResendButton, NotifyForm } from './AccessClient';

/** The right call to action for this visitor and product (rules in lib/access.ts). */
export async function AccessButton({ product, size = 'btn-lg', autoBuy = false }: { product: Product; size?: string; autoBuy?: boolean }) {
  const user = await getSessionUser();
  const action = accessAction(product, toViewer(user));
  const cls = `btn btn-primary ${size}`;
  switch (action.kind) {
    case 'signup':
      return <Link href={action.href} className={cls}>{action.label}</Link>;
    case 'verify':
      return <ResendButton label={action.label} className={cls} />;
    case 'download':
      return <DownloadButton href={action.href} label={action.label} name={product.name} className={cls} steps={product.install} />;
    case 'buy':
      return <BuyButton slug={action.slug} label={action.label} className={cls} autoOpen={autoBuy} />;
    case 'notify':
      return <NotifyForm slug={action.slug} signedIn={Boolean(user)} />;
  }
}
