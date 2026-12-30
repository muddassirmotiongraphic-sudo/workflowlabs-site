import { Accent } from './Accent';

export function SectionHeading({ eyebrow, title, lede, center = false, as: Tag = 'h2' }: { eyebrow?: string; title: string; lede?: string; center?: boolean; as?: 'h1' | 'h2' }) {
  return (
    <div className={`reveal max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <Tag className={`${Tag === 'h1' ? 't-1' : 't-2'} mt-5`}><Accent text={title} /></Tag>
      {lede && <p className="lede mt-5">{lede}</p>}
    </div>
  );
}
