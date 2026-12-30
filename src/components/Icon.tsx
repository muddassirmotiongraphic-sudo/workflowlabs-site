import * as Lucide from 'lucide-react';
import type { LucideProps } from 'lucide-react';

/** Render a Lucide icon by name (names come from the product data file). */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = (Lucide as unknown as Record<string, React.ComponentType<LucideProps>>)[name] || Lucide.Sparkles;
  return <Cmp aria-hidden="true" {...props} />;
}
