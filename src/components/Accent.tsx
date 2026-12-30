/** Render "Text with **purple phrase**" with the phrase in the accent colour. */
export function Accent({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((part, i) => (i % 2 ? <span key={i} className="accent">{part}</span> : part))}</>;
}
export const plain = (text: string) => text.replace(/\*\*/g, '');
